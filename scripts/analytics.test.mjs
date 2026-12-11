import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'

const source = readFileSync(new URL('../lib/analytics.ts', import.meta.url), 'utf8')
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText
const windowsInstall = '/download?start=windows'

function load(window, clock = () => 0) {
  const context = { exports: {}, require: () => ({ WINDOWS_INSTALL_PATH: windowsInstall }), Date: { now: clock }, ...(window === undefined ? {} : { window }) }
  vm.runInNewContext(compiled, context)
  return context.exports
}

test('initializing analytics sends no interaction or count-load event', () => {
  const calls = []
  load({ gtag: (...args) => calls.push(args) })
  assert.equal(calls.length, 0)
})

test('each explicit activation emits one event with placement and no completion claim', () => {
  const calls = []
  const analytics = load({ gtag: (...args) => calls.push(args) })
  for (const [action, event] of Object.entries({ githubStar: 'github_star_click', agentSkills: 'agent_skills_click', androidSdk: 'android_sdk_click' })) {
    calls.length = 0
    analytics.trackAction(action, 'hero')
    assert.equal(calls.length, 1)
    assert.equal(JSON.stringify(calls[0]), JSON.stringify(['event', event, { cta_location: 'hero' }]))
  }
})

test('copy event contains only the snippet label', () => {
  const calls = []
  load({ gtag: (...args) => calls.push(args) }).trackCodeCopy('player.js')
  assert.equal(JSON.stringify(calls), JSON.stringify([['event', 'code_copy', { snippet_name: 'player.js' }]]))
})

test('SSR, missing tag and failed transport cannot break user actions', () => {
  for (const window of [undefined, {}, { gtag: null }, { gtag: () => { throw Error('blocked') } }]) {
    const analytics = load(window)
    assert.doesNotThrow(() => analytics.trackAction('githubStar', 'header'))
    assert.doesNotThrow(() => analytics.trackCodeCopy('terminal'))
    assert.doesNotThrow(() => analytics.trackAnimationEvent({name:'animation_engagement_10s',params:{engagement_seconds:10}}))
  }
})

test('animation metrics keep numeric durations on the existing Google tag', () => {
  const calls=[]
  load({gtag:(...args)=>calls.push(args)}).trackAnimationEvent({name:'animation_engagement_10s',params:{engagement_seconds:10,interaction_ms:10000,placement:'hero'}})
  assert.equal(JSON.stringify(calls),JSON.stringify([['event','animation_engagement_10s',{engagement_seconds:10,interaction_ms:10000,placement:'hero'}]]))
})


test('rapid duplicate CTA events are suppressed while placements and actions stay independent', () => {
  let now = 0
  const calls = []
  const analytics = load({ gtag: (...args) => calls.push(args) }, () => now)
  for (let index = 0; index < 100; index++) analytics.trackInstallClick('hero', windowsInstall)
  assert.equal(calls.length, 1)
  analytics.trackInstallClick('header', windowsInstall)
  analytics.trackAction('agentSkills', 'hero')
  assert.equal(calls.length, 3)
  now = 1999; analytics.trackInstallClick('hero', windowsInstall)
  assert.equal(calls.length, 3)
  now = 2000; analytics.trackInstallClick('hero', windowsInstall)
  assert.equal(calls.length, 4)
})

test('homepage content opens identify the selection and do not send URL queries', () => {
  const calls = []
  const analytics = load({ location: { pathname: '/' }, gtag: (...args) => calls.push(args) })
  analytics.trackAction('contentOpen', 'hero', { type: 'release', id: '0.6.1', path: '/releases/0.6.1?private=tag' })
  analytics.trackAction('contentOpen', 'blog', { type: 'blog', id: 'first', path: '/blog/first' })
  analytics.trackAction('contentOpen', 'blog', { type: 'blog', id: 'second', path: '/blog/second' })
  assert.equal(calls.length, 3)
  assert.deepEqual(JSON.parse(JSON.stringify(calls[0])), ['event', 'content_open', {
    cta_location: 'hero', page_path: '/', content_type: 'release', content_id: '0.6.1', destination_path: '/releases/0.6.1',
  }])
})

test('automatic download attribution survives navigation and is consumed once', () => {
  const calls = [], storage = new Map()
  const window = {
    location: { hostname: 'www.chorono.com', pathname: '/blog/tutorial', search: '?email=private@example.com' },
    gtag: (...args) => calls.push(args),
    sessionStorage: {
      setItem: (key, value) => storage.set(key, value),
      getItem: key => storage.get(key),
      removeItem: key => storage.delete(key),
    },
  }
  const file = { id: 'windows-x64', version: '0.6.1', url: 'https://cdn.chorono.com/releases/0.6.1/file.zip?private=tag' }
  load(window).trackInstallClick('article_cta', windowsInstall, '0.6.1')
  assert.deepEqual(JSON.parse(JSON.stringify(calls[0])), ['event', 'editor_download_click', {
    download_stage: 'install_click', cta_location: 'article_cta', page_path: '/blog/tutorial', content_type: 'blog', content_id: 'tutorial',
    destination_path: '/download', download_method: 'automatic', download_target: 'windows-x64', editor_version: '0.6.1',
  }])
  window.location.pathname = '/download'
  const downloads = load(window, () => 100)
  downloads.trackEditorDownload(file, 'install_cta')
  downloads.trackEditorDownload(file, 'install_cta')
  assert.equal(calls.length, 2)
  assert.deepEqual(JSON.parse(JSON.stringify(calls[1])), ['event', 'editor_download_click', {
    download_stage: 'package_request', download_target: 'windows-x64', editor_version: '0.6.1', link_url: 'https://cdn.chorono.com/releases/0.6.1/file.zip',
    cta_location: 'install_cta', download_method: 'automatic', page_path: '/download',
    source_page_path: '/blog/tutorial', source_cta_location: 'article_cta', source_content_type: 'blog', source_content_id: 'tutorial',
  }])
  assert.equal(storage.size, 0)
  load(window).trackEditorDownload(file, 'package_list')
  assert.equal(calls[2][2].download_method, 'manual')
  assert.ok(!('source_page_path' in calls[2][2]))
  assert.ok(!JSON.stringify(calls).includes('private'))
})

test('successful copy telemetry is limited per snippet, without exposing contents', () => {
  let now = 0
  const calls = []
  const analytics = load({ gtag: (...args) => calls.push(args) }, () => now)
  analytics.trackCodeCopy('install'); analytics.trackCodeCopy('install'); analytics.trackCodeCopy('player')
  assert.equal(calls.length, 2)
  now = 2000; analytics.trackCodeCopy('install')
  assert.equal(calls.length, 3)
  assert.deepEqual(JSON.parse(JSON.stringify(calls[0])), ['event', 'code_copy', {snippet_name: 'install'}])
})

test('example play, replay and download have distinct fixed payloads without URL queries', () => {
  const calls = []
  const analytics = load({ location: { hostname: 'www.chorono.com', pathname: '/blog/make-animations-with-codex', search: '?email=private@example.com' }, gtag: (...args) => calls.push(args) })
  for (const action of ['play', 'replay', 'download', 'like']) analytics.trackExampleAction('codex-loading-loop', action)
  assert.deepEqual(calls.map(call => call[1]), ['example_play', 'example_play', 'example_download_click', 'example_interaction'])
  assert.equal(calls[2][2].asset_path, '/examples/codex-loading-loop.chorono.json')
  assert.equal(calls[0][2].example_action, 'play')
  assert.equal(calls[0][2].page_path, '/blog/make-animations-with-codex')
  assert.equal(JSON.stringify(calls).includes('private@'), false)
})

test('example analytics cannot block interactions and never sends from preview hosts', () => {
  for (const gtag of [undefined, () => { throw Error('blocked') }]) {
    const analytics = load({ location: { hostname: 'www.chorono.com', pathname: '/agent-skills' }, gtag })
    assert.doesNotThrow(() => analytics.trackExampleAction('ideas-in-motion', 'play'))
  }
  const calls = []
  load({ location: { hostname: 'localhost', pathname: '/agent-skills' }, gtag: (...args) => calls.push(args) }).trackExampleAction('ideas-in-motion', 'download')
  assert.equal(calls.length, 0)
  assert.doesNotThrow(() => load().trackExampleAction('ideas-in-motion', 'play'))
})
