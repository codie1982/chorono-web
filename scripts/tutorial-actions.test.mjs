import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'

function compile(path, jsx = false) {
  return ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, ...(jsx ? { jsx: ts.JsxEmit.ReactJSX } : {}) },
  }).outputText
}
const analyticsCode = compile('../lib/analytics.ts')
const actionCode = compile('../components/tutorial/TutorialAction.tsx', true)
const windowsInstall = '/download?start=windows'

function setup(gtag) {
  const analyticsContext = { exports: {}, require: () => ({ WINDOWS_INSTALL_PATH: windowsInstall }), window: { gtag, location: { pathname: '/docs/editor/keyframes' } } }
  vm.runInNewContext(analyticsCode, analyticsContext)
  const jsx = (type, props) => ({ type, props })
  const actionContext = { exports: {}, window: analyticsContext.window, require: name => {
    if (name === 'react/jsx-runtime') return { jsx, jsxs: jsx }
    if (name === 'next/link') return { default: 'a' }
    if (name === '@/lib/analytics') return analyticsContext.exports
    if (name === '@/lib/site') return { WINDOWS_INSTALL_PATH: windowsInstall }
    if (name === '@/components/community/Community') return { useInstallInvitation: () => () => false }
    throw Error(`Unexpected dependency: ${name}`)
  } }
  vm.runInNewContext(actionCode, actionContext)
  return { action: actionContext.exports.TutorialAction, analytics: analyticsContext.exports }
}

test('blog and docs install buttons emit the homepage event with distinct placement', () => {
  const calls = []
  const { action, analytics } = setup((...args) => calls.push(args))
  analytics.trackInstallClick('hero', windowsInstall)
  for (const placement of ['blog-index', 'blog-make-animations-with-codex', 'docs-index', 'docs-editor/keyframes']) {
    const link = action({ href: windowsInstall, children: 'Install the free editor', placement, primary: true })
    assert.equal(link.props.href, windowsInstall)
    link.props.onClick()
    assert.deepEqual(JSON.parse(JSON.stringify(calls.at(-1))), ['event', 'editor_download_click', {
      download_stage: 'install_click', cta_location: placement, page_path: '/docs/editor/keyframes', content_type: 'documentation', content_id: 'editor/keyframes',
      destination_path: '/download', download_method: 'automatic', download_target: 'windows-x64',
    }])
  }
  assert.equal(calls.length, 5)
  assert.equal(calls.every(call => call[1] === calls[0][1]), true)
})

test('an install click does not send a second navigation event and suppresses rapid repeats', () => {
  const calls = []
  const { action } = setup((...args) => calls.push(args))
  const link = action({ href: windowsInstall, children: 'Install', placement: 'docs-test' })
  link.props.onClick(); link.props.onClick()
  assert.equal(calls.length, 1)
  assert.equal(calls[0][1], 'editor_download_click')
})

test('reading a banner emits nothing and an unavailable analytics tag never blocks the link', () => {
  const calls = []
  setup((...args) => calls.push(args)).action({ href: windowsInstall, children: 'Install', placement: 'docs-idle' })
  assert.equal(calls.length, 0)
  for (const tag of [undefined, () => { throw Error('blocked') }]) {
    const link = setup(tag).action({ href: windowsInstall, children: 'Install', placement: 'docs-failure' })
    assert.doesNotThrow(() => link.props.onClick())
    assert.equal(link.props.href, windowsInstall)
  }
})
