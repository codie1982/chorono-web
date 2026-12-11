'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { ChronoPlayer, RenderAdapter, RenderFrame } from '@chorono/runtime'
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { trackAction, trackInstallClick } from '@/lib/analytics'
import { WINDOWS_INSTALL_PATH } from '@/lib/site'
import type { DesktopDownload } from '@/lib/desktop-downloads'
import { productModeLinks } from './ProductModeNavigation'

import { makeMeshHeroRenderer, panelOutline, panelSeamAt, type HeroPanel, type HeroScene, type MeshLayer, type PanelPose } from '@/lib/hero/MeshHeroRenderer'

type Scene = RenderFrame['scene']
type Runtime = typeof import('@chorono/runtime')
const modes = [
  {
    ...productModeLinks.render, name: 'Render', label: 'Chorono Render',
    copy: 'In development',
    artwork: [
      { title: 'Cinematic render', description: 'A mountain scout at sunset. Warm rim light and layered haze separate the character from the distant peaks.' },
      { title: 'Toon render', description: 'A toon-shaded explorer with crisp outlines and flat shadow bands against a painted mountain sunset.' },
      { title: 'Stylized airship', description: 'Sails catch the evening light above layered clouds and mountains in this stylized render study.' },
    ],
    action: 'Explore Chorono Render',
  },
  {
    ...productModeLinks.motion, name: 'Motion', label: 'Motion Graphics',
    copy: 'Available now',
    artwork: [
      { title: 'Flowing filaments', description: 'Overlapping blue strands make a flowing ribbon. Study how repetition and offset create the impression of motion.' },
      { title: 'Orbiting rings', description: 'Copper rings and blue accents frame a bright core in this motion graphics study.' },
      { title: 'Prismatic motion', description: 'A blue fan crosses a copper loop. The changing angle gives the abstract shape a sense of depth.' },
    ],
    action: 'Explore motion graphics',
  },
  {
    ...productModeLinks.modeling, name: 'Model', label: '3D Modeling',
    copy: 'In development',
    artwork: [
      { title: 'Armored character', description: 'An armored bust shows how layered plates and edge highlights define a character silhouette.' },
      { title: 'Low-poly fox', description: 'Broad facets define the fox’s ears, snout and tail in this low-poly modeling study.' },
      { title: 'Low-poly stag', description: 'Angular planes and branching antlers give the stag a distinct silhouette in this modeling study.' },
    ],
    action: 'View the 3D modeling roadmap',
  },
  {
    ...productModeLinks.game, name: 'Game', label: 'Game Engine',
    copy: 'In development',
    artwork: [
      { title: 'Valley Gate', description: 'A stone gateway above waterfalls establishes the setting for the Valley Gate browser puzzle.' },
      { title: 'Coastal village', description: 'A lighthouse and a hillside path suggest navigation landmarks in this game environment concept.' },
      { title: 'Moonlit observatory', description: 'A glowing doorway and overgrown stairs establish the setting for the Moonlit Observatory browser puzzle.' },
    ],
    action: 'View the game engine roadmap',
  },
] as const
const ARTWORK_INTERVAL_MS = 6000
const ARTWORK_COUNT = modes[0].artwork.length
const DURATION = ARTWORK_INTERVAL_MS * ARTWORK_COUNT
const HOME = -1
const transformFields = ['x', 'y', 'scaleX', 'scaleY'] as const

/** Finds the strongest visible layer, accounting for artwork composited over it. */
function visibleArtwork(textures: readonly MeshLayer[], overrides: RenderFrame['overrides']) {
  let remaining = 1
  let strongest = 0
  let selected = 0
  for (let index = textures.length - 1; index >= 0; index--) {
    const layer = textures[index]
    const animatedOpacity = overrides.get(`layers.${layer.id}.opacity`)
    const opacity = Math.max(0, Math.min(1, typeof animatedOpacity === 'number' ? animatedOpacity : layer.opacity))
    const weight = remaining * opacity
    if (weight > strongest) {
      strongest = weight
      selected = index
    }
    remaining *= 1 - opacity
  }
  return selected
}

/** Load the opening and focus poses from the exported Chorono timeline tracks. */
function desktopPanels(source: HeroScene): HeroPanel[] {
  const home = source.timelines.find(timeline => timeline.id === 'focus_home')
  const timelines = [home ?? source.timelines.find(timeline => timeline.id === 'focus_render'), ...modes.map(mode =>
    source.timelines.find(timeline => timeline.id === 'focus_' + mode.name.toLowerCase()))]
  return modes.map(({ name }) => {
    const layer = source.layers.find(layer => layer.name === name + ' / UV panel')!
    const textures = source.layers.filter((child): child is MeshLayer => child.type === 'mesh2d' && child.parentId === layer.id)
    const rim = source.layers.find(child => child.name === name + ' / luminous S edge')
    const poses = timelines.map((timeline, index) => {
      const pose: PanelPose = { ...layer.transform, curveScale: .24 }
      for (const field of transformFields) {
        const value = timeline?.tracks.find(track => track.target === `layers.${layer.id}.transform.${field}`)?.keyframes[0]?.value
        if (typeof value === 'number') pose[field] = value
      }
      // Parallel focused edges keep the three neighboring strips in view.
      if (index === 0) pose.curveScale = Math.min(pose.scaleX, .84)
      return pose
    })
    return { layer, textures, rim, poses, positions: textures[0].mesh2d.geometry.positions }
  })
}

/** Keep the selected gallery legible at phone widths using the native opacity tracks. */
function phoneScene(source: HeroScene, mode: number, width: number): Scene {
  const { name } = modes[Math.max(0, mode)]
  const opening = mode === HOME
  const group = source.layers.find(layer => layer.name === name + ' / UV panel')
  const layers: Scene['layers'] = []
  for (const layer of source.layers) {
    if (layer.type === 'mesh2d' && layer.parentId === group?.id) {
      const { mesh2d, parentId, effectsChain, ...base } = layer
      layers.push({
        ...base,
        type: 'image',
        transform: { ...layer.transform, x: 0, y: opening ? 282 : 0 },
        size: { width, height: opening ? 490 : 740 },
        image: { assetId: mesh2d.appearance.textureAssetId, objectFit: 'cover' },
      })
    }
  }
  const gradient = structuredClone(source.layers.find(layer => layer.name === 'Hero / bottom readability')!)
  gradient.transform.y = opening ? 270 : 0
  gradient.size = { width, height: opening ? 470 : 740 }
  const stops = opening ? [
    { offset: 0, color: '#101c27' }, { offset: .17, color: '#101c2700' },
    { offset: .58, color: '#08111700' }, { offset: 1, color: '#081117' },
  ] : [
    { offset: 0, color: '#08111700' }, { offset: .4, color: '#08111700' },
    { offset: .69, color: '#081117d9' }, { offset: 1, color: '#081117' },
  ]
  gradient.style = { fill: { type: 'gradient', gradient: { type: 'linear', angle: 90, stops } } }
  layers.push(gradient as Scene['layers'][number])
  const ids = new Set(layers.map(layer => layer.id))
  const artwork = source.timelines.find(timeline => timeline.id === 'Artwork')!
  return {
    ...source,
    layers,
    composition: { ...source.composition, width, height: 740 },
    stateMachines: [],
    timelines: [{ ...artwork, tracks: artwork.tracks.filter(track => ids.has(track.target.split('.')[1])) }],
  }
}

/** Presents the editable workspace hero against public product routes. The player owns
 * visual playback and is disposed on unmount. The poster and links work before it loads. */
export default function ChoronoSplineHero({ release }: { release?: Pick<DesktopDownload, 'version' | 'releaseNotesPath'> }) {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const player = useRef<ChronoPlayer | null>(null)
  const position = useRef(0)
  const modeRef = useRef(HOME)
  const desiredPlay = useRef(false)
  const controls = useRef<HTMLButtonElement[]>([])
  const refresh = useRef<() => void>(() => {})
  const focusPanel = useRef<() => void>(() => {})
  const hitPanel = useRef<(x: number, y: number) => number>(() => -1)
  const labels = useRef<(HTMLDivElement | null)[]>([])
  const messageSlots = useRef<(HTMLDivElement | null)[]>([])
  const [mode, setMode] = useState(HOME)
  const activeMode = Math.max(0, mode)
  const [slide, setSlide] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    const target = canvas.current!, surface = stage.current!
    const abort = new AbortController()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const phone = window.matchMedia('(max-width: 900px)')
    let disposed = false, visible = true, raf = 0, last = 0, drawn = 0, lastSlide = 0
    let source: HeroScene | null = null
    let currentView = '', targetMode = modeRef.current, transitionStart = -Infinity, transitionDuration = 0
    let panels: ReturnType<typeof desktopPanels> = []
    let from: PanelPose[] = [], renderedPoses: PanelPose[] = []
    let paintDesktop: ReturnType<typeof makeMeshHeroRenderer> | undefined
    let displayedMode = HOME
    let stageScale = 1
    let messagePlayer: ChronoPlayer | undefined
    let fadeInTarget = '', fadeOutTarget = ''
    let messageOpacity = modes.map((_, index) => Number(index === targetMode))
    let homeOpacity = Number(targetMode === HOME)
    let fromMessages = messageOpacity, fromHome = homeOpacity
    const assets = new Map<string, HTMLImageElement>()
    desiredPlay.current = !reduced.matches
    setPlaying(desiredPlay.current)

    function drawFrame(now: number) {
      const instance = player.current
      if (!instance || !source || !messagePlayer) return
      const elapsed = reduced.matches ? transitionDuration : Math.min(transitionDuration, now - transitionStart)
      const overrides = messagePlayer.tick(elapsed).overrides
      const fadeIn = Number(overrides.get(fadeInTarget) ?? 0)
      const fadeOut = Number(overrides.get(fadeOutTarget) ?? 0)
      messageOpacity = fromMessages.map((value, index) => index === targetMode
        ? value + (1 - value) * fadeIn : value * fadeOut)
      homeOpacity = targetMode === HOME ? fromHome + (1 - fromHome) * fadeIn : fromHome * fadeOut
      surface.style.setProperty('--home-opacity', String(homeOpacity))
      surface.dataset.introVisible = String(homeOpacity > .001)
      messageSlots.current.forEach((slot, index) => {
        slot?.style.setProperty('--message-opacity', String(messageOpacity[index]))
        if (slot) slot.dataset.visible = String(messageOpacity[index] > .001)
      })
      if (!phone.matches) {
        const progress = elapsed / transitionDuration
        if (progress < 1 || displayedMode !== targetMode || renderedPoses.length === 0) {
          const blend = 1 - (1 - progress) ** 3
          renderedPoses = panels.map(({ poses }, index) => {
            const end = poses[targetMode + 1], start = from[index]
            const pose = { ...end }
            if (progress < 1) {
              for (const field of transformFields) pose[field] = start[field] + (end[field] - start[field]) * blend
              pose.curveScale = start.curveScale + (end.curveScale - start.curveScale) * blend
            }
            return pose
          })
          displayedMode = progress === 1 ? targetMode : HOME - 1
          positionCopy()
        }
      }
      const frame = instance.tick(position.current)
      const nextSlide = visibleArtwork(panels[Math.max(0, targetMode)].textures, frame.overrides)
      if (lastSlide !== nextSlide) { lastSlide = nextSlide; setSlide(nextSlide) }
    }

    function positionCopy() {
      const bottom = 520 - 26 / stageScale
      const messageTop = Math.min(90, Math.max(38, stageScale * 1440 * .059)) / stageScale
      renderedPoses.forEach((pose, index) => {
        const label = labels.current[index]
        const message = messageSlots.current[index]
        const captionHeight = homeOpacity > .001 ? 112 : 44
        const top = bottom - captionHeight / stageScale
        const previous = renderedPoses[index - 1]
        // S edges sweep to the left. Leave room at the top beside the
        // preceding edge and at the bottom beside this panel's own edge.
        const previousEdge = previous ? panelSeamAt(panels[index - 1].positions, previous, top) : 0
        const leftEdge = Math.max(0, pose.x, previousEdge)
        const rightEdge = Math.min(1440, panelSeamAt(panels[index].positions, pose, bottom))
        const gap = 8 / stageScale
        const preferred = index === 0 ? pose.x + 168 * homeOpacity : leftEdge + gap
        const left = Math.min(rightEdge, Math.max(leftEdge + gap, preferred))
        const width = Math.max(0, rightEdge - left - gap)
        label?.style.setProperty('--panel-left', left / 14.4 + '%')
        label?.style.setProperty('--panel-width', width / 14.4 + '%')
        const messageLeftEdge = previous ? panelSeamAt(panels[index - 1].positions, previous, messageTop) : 0
        const messageInset = index === 0 ? Math.max(32, stageScale * 56) : 30
        const messageLeft = Math.max(0, pose.x, messageLeftEdge) + messageInset / stageScale
        message?.style.setProperty('--message-left', messageLeft / 14.4 + '%')
        message?.style.setProperty('--message-width', Math.max(0, rightEdge - messageLeft - 18 / stageScale) / 14.4 + '%')
        message?.style.setProperty('--message-top', `${messageTop * stageScale}px`)
      })
    }

    function draw(now: number) {
      raf = 0
      if (!player.current || !visible || document.hidden) return
      if (desiredPlay.current) position.current = (position.current + Math.min(now - last, 100)) % DURATION
      last = now
      const transitionEnd = transitionStart + transitionDuration
      const animating = !reduced.matches && now < transitionEnd
      if (animating || drawn < transitionEnd || now - drawn >= 32 || !desiredPlay.current) {
        drawFrame(now)
        drawn = now
      }
      if (desiredPlay.current || animating) {
        raf = requestAnimationFrame(draw)
      }
    }

    function schedule() {
      cancelAnimationFrame(raf)
      raf = 0
      if (player.current && visible && !document.hidden) {
        last = performance.now()
        raf = requestAnimationFrame(draw)
      }
    }

    function frameScene() {
      if (!source || !player.current) return
      const width = Math.round(surface.clientWidth)
      stageScale = width / 1440
      const view = phone.matches ? 'phone:' + width + ':' + targetMode : 'desktop'
      if (view === currentView) {
        if (!phone.matches) positionCopy()
        schedule()
        return
      }
      const next = phone.matches ? phoneScene(source, targetMode, width) : {
        ...source as unknown as Scene,
        stateMachines: [],
        timelines: source.timelines.filter(timeline => timeline.id === 'Artwork'),
      }
      from = panels.map(panel => panel.poses[targetMode + 1])
      renderedPoses = []
      currentView = view
      target.width = next.composition.width
      target.height = next.composition.height
      player.current.load(next, assets)
      drawFrame(performance.now())
      schedule()
    }

    function preference() {
      desiredPlay.current = !reduced.matches
      setPlaying(desiredPlay.current)
      if (reduced.matches) transitionStart = -Infinity
      schedule()
    }

    refresh.current = schedule
    focusPanel.current = () => {
      if (targetMode === modeRef.current) return
      from = phone.matches ? [] : renderedPoses
      fromMessages = messageOpacity
      fromHome = homeOpacity
      targetMode = modeRef.current
      transitionStart = performance.now()
      if (phone.matches) frameScene()
      if (reduced.matches || !visible) drawFrame(transitionStart + transitionDuration)
      schedule()
    }
    hitPanel.current = (x, y) => {
      if (phone.matches) return -1
      const context = target.getContext('2d')
      if (!context) return -1
      return panels.findIndex(({ positions }, index) => {
        const pose = renderedPoses[index]
        return pose && context.isPointInPath(panelOutline(positions, pose).outline, x, y)
      })
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule() })
    observer.observe(surface)
    const resize = new ResizeObserver(frameScene)
    resize.observe(surface)
    document.addEventListener('visibilitychange', schedule)
    reduced.addEventListener('change', preference)

    // The installed SDK predates Mesh2D. Use the matching editor's published-format build for this hero.
    const sdkUrl = '/hero/workspace/mesh-sdk/index.mjs'
    Promise.all([
      import(/* webpackIgnore: true */ sdkUrl) as Promise<Runtime>,
      fetch('/hero/workspace/hero.runtime.json', { signal: abort.signal }),
    ]).then(async ([sdk, response]) => {
      if (!response.ok) throw new Error('Hero scene unavailable')
      const exported: { runtime: HeroScene } = await response.json()
      source = exported.runtime
      panels = desktopPanels(source)
      const fade = source.timelines.find(timeline => timeline.id === 'hero_message_fade')
      const layerId = (name: string) => source?.layers.find(layer => layer.name === name)?.id
      const fadeIn = layerId('Hero / Message fade in clock')
      const fadeOut = layerId('Hero / Message fade out clock')
      if (!fade || !fadeIn || !fadeOut) throw new Error('Hero message timeline unavailable')
      transitionDuration = fade.durationMs
      fadeInTarget = `layers.${fadeIn}.opacity`
      fadeOutTarget = `layers.${fadeOut}.opacity`
      await Promise.all(source.assets.map(async asset => {
        const img = new Image()
        img.src = asset.url
        await img.decode()
        if (!disposed) assets.set(asset.id, img)
      }))
      if (disposed) return
      const context = target.getContext('2d')
      if (!context) throw new Error('Canvas unavailable')
      const renderer: InstanceType<Runtime['CanvasRenderAdapter']> & { dispose?: () => void } = new sdk.CanvasRenderAdapter(context)
      paintDesktop = makeMeshHeroRenderer(context, source, panels, assets)
      messagePlayer = new sdk.ChronoPlayer({
        ...source as unknown as Scene,
        assets: [], layers: [], stateMachines: [], triggers: [], bindings: [], parameters: [],
        timelines: [{ ...fade, autoplay: true }],
      }, null, { loop: false })
      const adapter: RenderAdapter & { dispose: () => void } = {
        render(frame: RenderFrame) {
          if (phone.matches) renderer.render(frame)
          else paintDesktop?.(frame, renderedPoses, messageOpacity, homeOpacity)
        },
        dispose: () => renderer.dispose?.(),
      }
      player.current = new sdk.ChronoPlayer(source as unknown as Scene, adapter, { assets, loop: false })
      frameScene()
      setStatus('ready')
    }).catch(error => {
      if (disposed) return
      console.error('Could not load the Chorono hero', error)
      setStatus('error')
      desiredPlay.current = false
      setPlaying(false)
    })

    return () => {
      disposed = true
      abort.abort()
      cancelAnimationFrame(raf)
      observer.disconnect()
      resize.disconnect()
      document.removeEventListener('visibilitychange', schedule)
      reduced.removeEventListener('change', preference)
      messagePlayer?.destroy()
      player.current?.destroy()
      player.current = null
      assets.clear()
      refresh.current = () => {}
      focusPanel.current = () => {}
      hitPanel.current = () => -1
    }
  }, [])

  /** Activates a panel and optionally keeps keyboard focus on its preview control. */
  function selectMode(index: number, focus = false) {
    if (status !== 'ready') return
    const next = index === HOME && !focus ? HOME : (index + modes.length) % modes.length
    if (modeRef.current !== next) {
      modeRef.current = next
      setMode(next)
      focusPanel.current()
    }
    if (focus) controls.current[next]?.focus()
  }

  /** Opens the preview and brings its content into view from the selector. */
  function previewMode(index: number) {
    selectMode(index)
    stage.current?.scrollIntoView({ block: 'nearest' })
  }

  function hoverPanel(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || status !== 'ready' || canvas.current?.width !== 1440) return
    const element = event.target as Element
    if (element.closest('.ch-hero-heading')) return
    const button = element.closest<HTMLElement>('[data-panel]')
    if (button) { selectMode(Number(button.dataset.panel)); return }
    const bounds = event.currentTarget.getBoundingClientRect()
    selectMode(hitPanel.current((event.clientX - bounds.left) * 1440 / bounds.width, (event.clientY - bounds.top) * 520 / bounds.height))
  }
  function selectSlide(index: number) {
    const next = (index + ARTWORK_COUNT) % ARTWORK_COUNT
    desiredPlay.current = false; setPlaying(false); setSlide(next)
    position.current = next * ARTWORK_INTERVAL_MS; refresh.current()
  }
  function toggle() {
    desiredPlay.current = !desiredPlay.current; setPlaying(desiredPlay.current); refresh.current()
  }

  /** Returns to the opening view and restores focus to the active preview control. */
  function resetOnEscape(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape' && mode !== HOME) {
      controls.current[mode]?.focus({ preventScroll: true })
      selectMode(HOME)
    }
  }

  return <>
  <section className="ch-home ch-native-hero" aria-labelledby="hero-title" onKeyDown={resetOnEscape}>
    <div ref={stage} className="ch-hero-stage ch-native-hero__stage" data-status={status} data-focus={mode === HOME ? 'home' : 'panel'}
      onPointerMove={hoverPanel} onPointerLeave={event => {
        if (event.pointerType === 'mouse' && canvas.current?.width === 1440) selectMode(HOME)
      }}>
      <img className="ch-native-hero__poster" src="/hero/workspace/poster.webp" alt="" aria-hidden="true" />
      <canvas ref={canvas} width={1440} height={520} className="ch-native-hero__canvas" aria-hidden="true" />
      <div className="ch-hero-heading">
        <p className="ch-eyebrow"><i /> One creative workspace</p>
        <h1 id="hero-title">2D and 3D animation <em>on your desktop.</em></h1>
        <p className="ch-hero-heading__copy">Animate 2D layers and 3D scenes with keyframes in Chorono’s free, open-source desktop editor.</p>
        <div className="ch-hero-heading__actions" aria-hidden={mode !== HOME}>
          <Link className="ch-button ch-button--accent" tabIndex={mode === HOME ? 0 : -1} href={WINDOWS_INSTALL_PATH} onClick={() => trackInstallClick('hero', WINDOWS_INSTALL_PATH, release?.version)}>
            Install the free editor{release && <> · v{release.version}</>} <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link className="ch-text-link" tabIndex={mode === HOME ? 0 : -1} href="/animations" onClick={() => trackAction('animationExamples', 'hero', { type: 'animation', id: 'animations', path: '/animations' })}>
            <Play size={17} aria-hidden="true" /> Explore animations
          </Link>
          {release?.releaseNotesPath && <Link className="ch-text-link" tabIndex={mode === HOME ? 0 : -1} href={release.releaseNotesPath}
            onClick={() => trackAction('contentOpen', 'hero', { type: 'release', id: release.version, path: release.releaseNotesPath ?? '' })}>
            What’s new <ArrowUpRight size={17} aria-hidden="true" />
          </Link>}
        </div>
      </div>
      <div className="ch-native-hero__labels">
        {modes.map((item, index) => (
          <div key={item.name} ref={node => { labels.current[index] = node }} className="ch-native-hero__panel"
            data-selected={activeMode === index}>
            <button data-panel={index} type="button" disabled={status !== 'ready'} aria-label={`${item.label} preview: ${item.artwork[slide].title}`} aria-pressed={mode === index}
              onClick={() => selectMode(index)}>
              <item.icon size={24} strokeWidth={1.5} aria-hidden="true" />
              <strong>{item.artwork[slide].title}</strong><span>{item.copy}</span><i />
            </button>
          </div>
        ))}
      </div>
      <div className="ch-native-hero__messages">
        {modes.map((item, index) => (
          <div key={item.name} id={`hero-preview-${item.name.toLowerCase()}`} ref={node => { messageSlots.current[index] = node }}
            className="ch-native-hero__message" aria-hidden={mode !== index} data-active={mode === index}>
            <p className="ch-eyebrow"><i />{item.label} · {item.copy}</p>
            <p className="ch-native-hero__message-title">{item.artwork[slide].title}</p>
            <p className="ch-native-hero__message-copy">{item.artwork[slide].description}</p>
            {mode === index && <div className="ch-native-hero__message-actions">
              <Link className="ch-button ch-button--accent" data-panel={index} href={WINDOWS_INSTALL_PATH}
                onClick={() => trackInstallClick(`hero-${item.name.toLowerCase()}-${slide + 1}`, WINDOWS_INSTALL_PATH, release?.version)}>
                Install the free editor{release && <> · v{release.version}</>} <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
              <Link className="ch-text-link" data-panel={index} href={item.href}>
                {item.action} <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>}
          </div>
        ))}
      </div>
    </div>
  </section>
  <section id="product-modes" tabIndex={-1} className="ch-home ch-hero-selector-bar" aria-label="Creative disciplines" onKeyDown={resetOnEscape}>
    <div className="ch-container ch-hero-selector">
      {modes.map((item, index) => (
        <div className="ch-hero-selector__cell" key={item.name}>
          <h2>
            <Link href={item.href} className="ch-hero-selector__link" data-selected={mode === index}>
              <item.icon size={18} strokeWidth={1.5} aria-hidden="true" />
              <span>{item.heading}</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </h2>
          <button ref={element => { if (element) controls.current[index] = element }} type="button"
            disabled={status !== 'ready'} aria-pressed={mode === index} aria-label={`Preview ${item.label}`}
            aria-controls={`hero-preview-${item.name.toLowerCase()}`}
            onClick={() => previewMode(index)} onKeyDown={event => {
              if (event.key === 'ArrowRight') { event.preventDefault(); selectMode(index + 1, true) }
              if (event.key === 'ArrowLeft') { event.preventDefault(); selectMode(index - 1, true) }
            }}><Play size={15} aria-hidden="true" /></button>
        </div>
      ))}
    </div>
  </section>
  <div className="ch-home ch-hero-artwork" onKeyDown={resetOnEscape}>
    <div className="ch-container ch-hero-caption">
      <div><a href="/hero/workspace/hero.chorono.json" download>Download Chorono project <ArrowUpRight size={15}/></a><Link href="/animations/interactive-web/interactive-hero-panels">How the hero was made <ArrowUpRight size={15}/></Link></div>
      <div className="ch-carousel-controls" role="group" aria-label="Hero artwork">
        <button type="button" aria-label="Previous image" onClick={() => selectSlide(slide - 1)} disabled={status !== 'ready'}><ChevronLeft size={17}/></button>
        <span>{slide + 1} / {ARTWORK_COUNT}</span>
        <button type="button" aria-label="Next image" onClick={() => selectSlide(slide + 1)} disabled={status !== 'ready'}><ChevronRight size={17}/></button>
        <button type="button" aria-label={playing ? 'Pause slideshow' : 'Play slideshow'} onClick={toggle} disabled={status !== 'ready'}>{playing ? <Pause size={15}/> : <Play size={15}/>}</button>
      </div>
    </div>
    {status === 'error' && <p className="ch-container ch-native-hero__error" role="status">Animation unavailable. The still preview and editable project are available.</p>}
  </div>
  </>
}
