'use client'

import { useEffect, useRef, useState } from 'react'
import type { ChronoPlayer } from '@chorono/runtime'
import { pipPlayback } from '@/lib/pip-playback'
import { SITE_URL } from '@/lib/site'

type LogoScene = Parameters<ChronoPlayer['load']>[0]
const home = SITE_URL + '/'

/** Use the normal home link until the complete interactive scene is ready. */
export function ChoronoHomeLogo() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const requestFlight = useRef<(() => void) | null>(null)
  const mouseInside = useRef(false)
  const requestFlutter = useRef<(() => void) | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const target = canvas.current
    const context = target?.getContext('2d')
    if (!target || !context) return
    const controller = new AbortController()
    const { signal } = controller
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let player: ChronoPlayer | undefined
    let playback: ReturnType<typeof pipPlayback> | undefined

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
      const logo = new runtime.ChronoPlayer(scene, null, { assets, loop: false })
      player = logo
      const controls = pipPlayback(scene, logo, new runtime.CanvasRenderAdapter(context),
        () => mouseInside.current, () => {
          if (signal.aborted) return
          requestFlight.current = null
          requestFlutter.current = null
          window.location.assign(home)
        })
      playback = controls
      const setMotion = () => {
        requestFlight.current = motion.matches ? null : controls.fly
        requestFlutter.current = motion.matches ? null : controls.greet
        controls.setReduced(motion.matches)
      }
      motion.addEventListener('change', setMotion, { signal })
      if (motion.matches) setMotion()
      else {
        requestFlight.current = controls.fly
        requestFlutter.current = controls.greet
        controls.start()
      }
      setReady(true)
    }

    load().catch(() => { requestFlight.current = null })
    return () => {
      controller.abort()
      playback?.stop()
      requestFlight.current = null
      requestFlutter.current = null
      player?.destroy()
    }
  }, [])

  return <a href={home} className="site-brand site-home-logo" aria-label="Chorono home"
    data-ready={ready || undefined}
    onPointerEnter={event => {
      if (event.pointerType !== 'mouse') return
      mouseInside.current = true
      requestFlutter.current?.()
    }}
    onPointerLeave={() => { mouseInside.current = false }}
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
