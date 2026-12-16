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

it('greets once while perched, then restores the landing without triggering navigation', () => {
  const player = new ChronoPlayer(scene, null, { loop: false })
  const greeting = scene.timelines.find((t: { id: string }) => t.id === 'flutter')
  const wing = scene.layers.find((l: { id: string }) => l.id === 'pipHover')
  expect(wing.frameSequence.loop).toBe(false)
  expect(wing.frameSequence.frameCount * 1000 / wing.frameSequence.fps).toBe(greeting.durationMs)
  const rest = player.tick(landing.durationMs)
  expect(rest.overrides.get('layers.pipHover.opacity')).toBe(0)
  const completed: string[] = []
  player.on('animationComplete', e => completed.push(e.timelineId!))
  for (let i = 0; i < 2; i++) {
    player.dispatch('logoHover', 'pip')
    player.seek(0)
    expect(player.smRuntimes.get('pip')?.activeTimelineId).toBe(greeting.id)
    const wave = player.tick(200)
    expect(wave.overrides.get('layers.pipIn.opacity')).toBe(0)
    expect(wave.overrides.get('layers.pipOut.opacity')).toBe(0)
    expect(wave.overrides.get('layers.pipHover.opacity')).toBe(1)
    expect(wing.transform.y).toBeCloseTo(rest.overrides.get('layers.pipIn.transform.y') as number)
    player.tick(greeting.durationMs)
    player.dispatch('flutterDone', 'pip')
    player.seek(landing.durationMs)
    expect(player.smRuntimes.get('pip')?.activeTimelineId).toBe(landing.id)
  }
  expect(completed.filter(id => id === greeting.id)).toHaveLength(2)
  expect(completed).not.toContain(takeoff.id)
  player.destroy()
})

it('interrupts the greeting on click and ignores further hovers during flight', () => {
  const player = new ChronoPlayer(scene, null, { loop: false })
  player.seek(landing.durationMs)
  player.dispatch('logoHover', 'pip')
  player.seek(0)
  player.tick(150)
  player.dispatch('logoClick', 'pip')
  player.seek(0)
  player.dispatch('logoHover', 'pip')
  const flight = player.tick(100)
  expect(player.smRuntimes.get('pip')?.activeTimelineId).toBe(takeoff.id)
  expect(flight.overrides.get('layers.pipHover.opacity')).toBe(0)
  expect(flight.overrides.get('layers.pipOut.opacity')).toBe(1)
  expect(player.tick(takeoff.durationMs).events).toContainEqual({ type: 'animationComplete', timelineId: 'takeoff' })
  player.destroy()
})
