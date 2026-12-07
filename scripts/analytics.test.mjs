import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'

const source = readFileSync(new URL('../lib/analytics.ts', import.meta.url), 'utf8')
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText

function load(window, clock = () => 0) {
  const context = { exports: {}, Date: { now: clock }, ...(window === undefined ? {} : { window }) }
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
  for (const [action, event] of Object.entries({ githubStar: 'github_star_click', editorSetup: 'editor_setup_click', agentSkills: 'agent_skills_click', androidSdk: 'android_sdk_click' })) {
    calls.length = 0
    analytics.trackAction(action, 'hero')
    assert.equal(calls.length, 1)
    assert.equal(JSON.stringify(calls[0]), JSON.stringify(['event', event, { cta_location: 'hero' }]))
  }
})

test('desktop installer clicks report the target, version, public URL and placement once', () => {
  const calls = []
  const gtag = (...args) => calls.push(args)
  const analytics = load({ location: { hostname: 'www.chorono.com' }, gtag })
  const url = 'https://cdn.chorono.com/releases/0.6.0/Chorono-Editor-0.6.0-windows-x64.zip'
  analytics.trackEditorDownload('windows-x64', '0.6.0', url + '?session=private', 'recommended')
  analytics.trackEditorDownload('windows-x64', '0.6.0', url, 'recommended')
  analytics.trackEditorDownload('windows-x64', '0.6.0', url, 'package_list')
  load({ location: { hostname: 'localhost' }, gtag }).trackEditorDownload('windows-x64', '0.6.0', url, 'recommended')
  assert.deepEqual(JSON.parse(JSON.stringify(calls)), ['recommended', 'package_list'].map(placement => [
    'event', 'editor_download_click',
    { download_target: 'windows-x64', editor_version: '0.6.0', link_url: url, cta_location: placement },
  ]))
})

test('copy event contains only the snippet label', () => {
  const calls = []
  load({ gtag: (...args) => calls.push(args) }).trackCodeCopy('player.js')
  assert.equal(JSON.stringify(calls), JSON.stringify([['event', 'code_copy', { snippet_name: 'player.js' }]]))
})

test('SSR, missing tag and failed transport cannot break user actions', () => {
  for (const window of [undefined, {}, { gtag: null }, { location: { hostname: 'www.chorono.com' }, gtag: () => { throw Error('blocked') } }]) {
    const analytics = load(window)
    assert.doesNotThrow(() => analytics.trackAction('githubStar', 'header'))
    assert.doesNotThrow(() => analytics.trackCodeCopy('terminal'))
    assert.doesNotThrow(() => analytics.trackEditorDownload('ubuntu-x64', '0.6.0', '/installer.deb', 'package_list'))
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
  for (let index = 0; index < 100; index++) analytics.trackAction('editorSetup', 'hero')
  assert.equal(calls.length, 1)
  analytics.trackAction('editorSetup', 'header')
  analytics.trackAction('agentSkills', 'hero')
  assert.equal(calls.length, 3)
  now = 1999; analytics.trackAction('editorSetup', 'hero')
  assert.equal(calls.length, 3)
  now = 2000; analytics.trackAction('editorSetup', 'hero')
  assert.equal(calls.length, 4)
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

test('render research deduplicates actions by topic and choice and suppresses preview traffic', () => {
  const calls = []
  const gtag = (...args) => calls.push(args)
  const live = load({ location: { hostname: 'www.chorono.com', search: '?from=private@example.com' }, gtag })
  const preview = load({ location: { hostname: 'preview.vercel.app' }, gtag })
  live.trackRenderResearch('preview_view_selected', 'pixel-streaming-hosting', 'living-room')
  live.trackRenderResearch('preview_view_selected', 'pixel-streaming-hosting', 'living-room')
  live.trackRenderResearch('preview_view_selected', 'pixel-streaming-hosting', 'terrace')
  live.trackRenderResearch('pilot_interest', 'real-estate-virtual-tour', 'property-launch')
  preview.trackRenderResearch('pilot_interest', 'overview', 'hosting')
  assert.deepEqual(JSON.parse(JSON.stringify(calls)), [
    ['event', 'render_research', { render_action: 'preview_view_selected', render_topic: 'pixel-streaming-hosting', render_choice: 'living-room' }],
    ['event', 'render_research', { render_action: 'preview_view_selected', render_topic: 'pixel-streaming-hosting', render_choice: 'terrace' }],
    ['event', 'render_research', { render_action: 'pilot_interest', render_topic: 'real-estate-virtual-tour', render_choice: 'property-launch' }],
  ])
})
