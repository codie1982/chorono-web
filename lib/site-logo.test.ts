import { readFileSync } from 'node:fs'
import { ChronoPlayer } from '@chorono/runtime'
import { expect, it } from 'vitest'

const { runtime: scene, warnings } = JSON.parse(readFileSync(
  new URL('../public/hero/pip-logo.runtime.json', import.meta.url), 'utf8',
))
const landing = scene.timelines.find((t: { id: string }) => t.id === 'landing')
const takeoff = scene.timelines.find((t: { id: string }) => t.id === 'takeoff')

it('keeps the wordmark visible and does not send a home event on arrival', () => {
  expect(warnings).toEqual([])
  const player = new ChronoPlayer(scene, null, { loop: false })
  const complete: string[] = []
  player.on('animationComplete', e => complete.push(e.timelineId!))
  player.tick(0)
  const rest = player.tick(landing.durationMs)
  expect(complete).toEqual(['landing'])
  expect(rest.overrides.get('layers.pipIn.opacity')).toBe(1)
  expect(rest.overrides.get('layers.pipOut.opacity')).toBe(0)
  for (let i = 0; i < 7; i++) expect(rest.overrides.get('layers.letter' + i + '.opacity')).toBe(1)
  player.destroy()
})

it('switches to takeoff on logoClick and completes it once, on the last frame', () => {
  const player = new ChronoPlayer(scene, null, { loop: false })
  let completions = 0
  player.on('animationComplete', e => { if (e.timelineId === takeoff.id) completions++ })
  player.seek(landing.durationMs)
  player.dispatch('logoClick', 'pip')
  player.seek(0)
  expect(player.smRuntimes.get('pip')?.activeTimelineId).toBe(takeoff.id)
  expect(player.tick(0).overrides.get('layers.pipOut.opacity')).toBe(1)
  player.tick(takeoff.durationMs - 1)
  expect(completions).toBe(0)
  const final = player.tick(takeoff.durationMs)
  expect(final.overrides.get('layers.pipIn.opacity')).toBe(0)
  expect(final.overrides.get('layers.pipOut.opacity')).toBe(0)
  player.tick(takeoff.durationMs + 1)
  expect(completions).toBe(1)
  player.destroy()
})
