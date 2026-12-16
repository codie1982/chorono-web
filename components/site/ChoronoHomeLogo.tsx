'use client'

import { useEffect, useRef, useState } from 'react'
import type { ChronoPlayer } from '@chorono/runtime'
import { SITE_URL } from '@/lib/site'

type LogoScene = Parameters<ChronoPlayer['load']>[0]
const home = SITE_URL + '/'

/** Use the normal home link until the complete interactive scene is ready. */
export function ChoronoHomeLogo() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const requestFlight = useRef<(() => void) | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const target = canvas.current
    const context = target?.getContext('2d')
    if (!target || !context) return
    const controller = new AbortController()
    const { signal } = controller
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let player: ChronoPlayer | undefined
    let frame = 0

    async function load() {
      const [runtime, response] = await Promise.all([
        import('@chorono/runtime'),
        fetch('/hero/pip-logo.runtime.json', { signal }),
      ])
      if (!response.ok) return
      const { runtime: scene }: { runtime: LogoScene } = await response.json()
      const landing = scene.timelines.find(t => t.id === 'landing')
      const takeoff = scene.timelines.find(t => t.id === 'takeoff')
      const perch = landing?.markers?.find(marker => marker.id === 'perch')
      if (!landing || !takeoff || !perch) return
      const assets = new Map<string, HTMLImageElement>()
      await Promise.all(scene.assets.map(async asset => {
        const image = new Image()
        image.src = asset.url
        await image.decode()
        assets.set(asset.id, image)
      }))
      if (signal.aborted || !target || !context) return
      target.width = scene.composition.width
      target.height = scene.composition.height
      const logo = new runtime.ChronoPlayer(scene, new runtime.CanvasRenderAdapter(context), { assets, loop: false })
      player = logo
      const start = performance.now()
      let requested = false
      let canFly = false
      const goHome = () => {
        if (!requested || signal.aborted) return
        requested = false
        requestFlight.current = null
        window.location.assign(home)
      }
      logo.on('animationComplete', event => {
        if (event.timelineId === takeoff.id) goHome()
      })
      const fly = () => {
        cancelAnimationFrame(frame)
        logo.dispatch('logoClick', 'pip')
        logo.seek(0)
        if (logo.smRuntimes.get('pip')?.activeTimelineId !== takeoff.id) return goHome()
        logo.play()
      }
      // A click before touchdown waits for the first stable pose. No idle loop.
      const arrive = (now: number) => {
        const time = Math.min(Math.max(0, now - start), landing.durationMs)
        canFly = time >= perch.timeMs
        if (requested && canFly) return fly()
        logo.tick(time)
        if (time < landing.durationMs) frame = requestAnimationFrame(arrive)
      }
      const setMotion = () => {
        cancelAnimationFrame(frame)
        if (requested) return goHome()
        canFly = true
        logo.seek(landing.durationMs)
        requestFlight.current = motion.matches ? null : handleClick
      }
      const handleClick = () => {
        if (requested) return
        requested = true
        if (canFly) fly()
      }
      motion.addEventListener('change', setMotion, { signal })
      if (motion.matches) setMotion()
      else {
        requestFlight.current = handleClick
        arrive(start)
      }
      setReady(true)
    }

    load().catch(() => { requestFlight.current = null })
    return () => {
      controller.abort()
      cancelAnimationFrame(frame)
      requestFlight.current = null
      player?.destroy()
    }
  }, [])

  return <a href={home} className="site-brand site-home-logo" aria-label="Chorono home"
    data-ready={ready || undefined}
    onClick={event => {
      if (!requestFlight.current || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      event.preventDefault()
      requestFlight.current()
    }}>
    <span className="site-studio-mark" aria-hidden="true" />
    <span className="site-studio-name">chorono</span>
    <canvas ref={canvas} aria-hidden="true" />
  </a>
}
