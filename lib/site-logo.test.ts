import { readFileSync } from 'node:fs'
import { ChronoPlayer } from '@chorono/runtime'
import { expect, it, vi } from 'vitest'
import { pipPlayback, stepAnchor } from './pip-playback'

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

it('walks from the last o to the h ascender and back, with exactly one bird visible', () => {
  const walk = scene.timelines.find((t: { id: string }) => t.id === 'stroll')
  const player = new ChronoPlayer(scene, null, { loop: false })
  player.tick(landing.durationMs)
  player.dispatch('stroll', 'pip')
  const offsets = [0, 500, 1000, 1500, 2000, 2500, 3500, 4167, 5167, 6167, 6750].map(time => {
    const { overrides } = player.tick(time)
    const shown = scene.layers.filter((l: { id: string, startMs?: number, endMs?: number }) =>
      l.id.startsWith('pip') && time >= (l.startMs ?? 0) && time <= (l.endMs ?? Infinity)
      && overrides.get('layers.' + l.id + '.opacity') === 1)
    expect(shown).toHaveLength(1)
    const step = stepAnchor(scene, walk, time, overrides)!
    return [Math.round(step.dx / 3), Math.round(step.dy / 3), step.direction]
  })
  expect(offsets.map(p => p[0] || 0)).toEqual([0, -14, -29, -41, -52, -70, -70, -52, -29, 0, 0])
  expect(offsets[5]).toEqual([-70, -5, 1])
  expect(offsets[6]).toEqual([-70, -5, -1])
  expect(offsets.at(-1)![2]).toBe(1)
  player.destroy()
})

function playbackTest(check: (controls: ReturnType<typeof pipPlayback>, active: () => string | null | undefined,
  last: () => Map<string, number>, home: () => void) => void) {
  vi.useFakeTimers()
  vi.spyOn(Math, 'random').mockReturnValue(0)
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => setTimeout(() => fn(performance.now()), 10))
  vi.stubGlobal('cancelAnimationFrame', clearTimeout)
  const player = new ChronoPlayer(scene, null, { loop: false })
  const home = vi.fn()
  let frame = new Map<string, number>()
  const controls = pipPlayback(scene, player, { render(view) { frame = view.overrides } }, () => false, home)
  try {
    controls.start()
    check(controls, () => player.smRuntimes.get('pip')?.activeTimelineId, () => frame, home)
  } finally {
    controls.stop()
    player.destroy()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  }
}

it('blinks and looks around, then interrupts a walk in place and resumes from that letter', () => {
  playbackTest((controls, active, last, home) => {
    vi.advanceTimersByTime(4000)
    expect(active()).toBe('blink')
    vi.advanceTimersByTime(2000)
    expect(active()).toBe('glance')
    vi.advanceTimersByTime(4840)
    expect(active()).toBe('stroll')
    controls.greet()
    expect(active()).toBe('flutter')
    expect(last().get('layers.pipHover.transform.x')).toBeCloseTo(299.58 - 70.1 * 3)
    vi.advanceTimersByTime(800)
    expect(active()).toBe('stroll')
    expect(last().get('layers.pipOnH.transform.x')).toBeCloseTo((133.76 - 156 * .15 - 70.1) * 3)
    vi.advanceTimersByTime(1900)
    controls.fly()
    controls.greet()
    expect(active()).toBe('takeoff')
    expect(last().get('layers.pipOut.transform.scaleX')).toBeLessThan(0)
    expect(last().get('layers.pipOut.transform.x')).toBeLessThan(299)
    vi.advanceTimersByTime(takeoff.durationMs - 1)
    expect(home).not.toHaveBeenCalled()
    vi.advanceTimersByTime(5000)
    expect(home).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  })
})

it('leaves a still logo and cancels idle motion when reduced motion is enabled', () => {
  playbackTest((controls, active, last, home) => {
    vi.advanceTimersByTime(10000)
    expect(active()).toBe('stroll')
    controls.setReduced(true)
    controls.greet()
    vi.advanceTimersByTime(30000)
    expect(active()).toBe('landing')
    expect(last().get('layers.pipIn.opacity')).toBe(1)
    expect(home).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })
})
