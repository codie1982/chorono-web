import type { ChronoPlayer, RenderAdapter } from '@chorono/runtime'

type Scene = Parameters<ChronoPlayer['load']>[0]
type Timeline = Scene['timelines'][number]
type Overrides = ReturnType<ChronoPlayer['tick']>['overrides']

// The takeoff and greeting clips share the feet pivot. During a walk, move
// their pivot to the last planted step and keep the current facing direction.
export function stepAnchor(scene: Scene, walk: Timeline, time: number, values: Overrides) {
  const layer = scene.layers.find(l => time >= (l.startMs ?? 0) && time <= (l.endMs ?? Infinity)
    && values.has('layers.' + l.id + '.transform.x'))
  if (!layer) return
  const key = 'layers.' + layer.id + '.transform.'
  const right = walk.markers?.find(m => m.id === 'faceRight')
  const left = walk.markers?.find(m => m.id === 'faceLeft')
  const direction = right && left && time >= right.timeMs && time < left.timeMs ? -1 : 1
  const size = values.get(key + 'scaleX') ?? 1
  return {
    time, direction, size,
    dx: values.get(key + 'x')! - layer.transform.x,
    dy: (values.get(key + 'y') ?? layer.transform.y) - layer.transform.y,
  }
}

export function pipPlayback(scene: Scene, logo: ChronoPlayer, canvas: RenderAdapter,
  mouseInside: () => boolean, goHome: () => void) {
  const timeline = (id: string) => scene.timelines.find(t => t.id === id)
  const landing = timeline('landing')!
  const takeoff = timeline('takeoff')!
  const flutter = timeline('flutter')
  const walk = timeline('stroll')
  const perch = landing.markers!.find(m => m.id === 'perch')!
  const rests = ['blink', 'glance', 'stroll', 'blink', 'glance', 'blink', 'stroll']
    .map(timeline).filter((t): t is Timeline => !!t)
  let index = 0
  let frame = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  let active = landing
  let step: ReturnType<typeof stepAnchor>
  let canFly = false
  let requested = false
  let reduced = false
  const stop = () => {
    cancelAnimationFrame(frame)
    clearTimeout(timer)
  }

  logo.setAdapter({ render(view) {
    const { overrides } = view
    if (walk && active === walk) step = stepAnchor(scene, walk, view.timeMs, overrides)
    if (step && (active === flutter || active === takeoff)) {
      const id = active === flutter ? 'pipHover' : 'pipOut'
      const base = scene.layers.find(l => l.id === id)!.transform
      const key = 'layers.' + id + '.transform.'
      const { dx, dy, size, direction } = step
      overrides.set(key + 'x', base.x + dx + direction * ((overrides.get(key + 'x') ?? base.x) - base.x))
      overrides.set(key + 'y', (overrides.get(key + 'y') ?? base.y) + dy)
      overrides.set(key + 'scaleX', (overrides.get(key + 'scaleX') ?? 1) * size * direction)
      overrides.set(key + 'scaleY', (overrides.get(key + 'scaleY') ?? 1) * size)
    }
    canvas.render(view)
  } })

  logo.on('animationComplete', event => {
    if (requested && event.timelineId === takeoff.id) goHome()
  })

  // Let the frame clock sleep between gestures. Vary the pauses so that
  // Pip occasionally wanders across the wordmark rather than pacing nonstop.
  function settle() {
    stop()
    step = undefined
    if (active !== landing) logo.dispatch(active === flutter ? 'flutterDone' : 'idleDone', 'pip')
    active = landing
    canFly = true
    logo.seek(landing.durationMs)
    if (reduced || !rests.length) return
    const pause = index < 3 ? 1500 + Math.random() * 1000 : 3100 + Math.random() * 2400
    timer = setTimeout(() => {
      const gesture = rests[index++ % rests.length]
      run(gesture, gesture.id)
    }, pause)
  }

  function run(clip: Timeline, event?: string, offset = 0) {
    stop()
    active = clip
    if (event) logo.dispatch(event, 'pip')
    const start = performance.now()
    const draw = (now: number) => {
      const time = Math.min(offset + Math.max(0, now - start), clip.durationMs)
      if (clip === landing && time >= perch.timeMs) {
        canFly = true
        if (requested) return run(takeoff, 'logoClick')
        if (mouseInside() && flutter) return greet()
      }
      logo.tick(time)
      if (time < clip.durationMs) frame = requestAnimationFrame(draw)
      else if (clip === flutter && step && walk) run(walk, 'resumeStroll', step.time)
      else if (clip !== takeoff) settle()
    }
    draw(start)
    if (clip === takeoff && logo.smRuntimes.get('pip')?.activeTimelineId !== takeoff.id) goHome()
  }

  function greet() {
    if (flutter && canFly && !requested && active !== flutter && !reduced) run(flutter, 'logoHover')
  }

  return {
    greet, stop,
    start() { run(landing) },
    setReduced(value: boolean) {
      reduced = value
      if (requested) { stop(); goHome() }
      else settle()
    },
    fly() {
      if (requested) return
      requested = true
      if (canFly) run(takeoff, 'logoClick')
    },
  }
}
