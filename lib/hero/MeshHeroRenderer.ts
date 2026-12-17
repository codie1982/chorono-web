import type { RenderFrame } from '@chorono/runtime'

type Scene = RenderFrame['scene']
type Layer = Scene['layers'][number]
type PanelGeometry = { x: number; right: number; outX: number; inX: number }
export type PanelPose = PanelGeometry & { textureWidths: number[] }
export type MeshLayer = Omit<Layer, 'type'> & {
  type: 'mesh2d'
  mesh2d: {
    appearance: {
      textureAssetId: string
      textureTransform?: { offsetX: number; offsetY: number }
    }
    geometry: { positions: number[] }
  }
}
export type HeroScene = Omit<Scene, 'layers'> & { layers: (Layer | MeshLayer)[] }
export type HeroPanel = {
  layer: Layer | MeshLayer
  poses: PanelPose[]
  textures: MeshLayer[]
  rim: Layer | MeshLayer | undefined
}

const STAGE_HEIGHT = 520
const PANEL_HEIGHT = 560

/** The reveal masks have control points at one and two thirds of the height.
 * Their cubic y(t) is linear, so hit testing and labels can use t = y / height. */
export function panelSeamAt(pose: PanelGeometry, y: number) {
  const t = Math.max(0, Math.min(1, y / STAGE_HEIGHT))
  return pose.right + 3 * t * (1 - t) * ((1 - t) * pose.outX + t * pose.inX)
}

/** A curved seam reaches its maximum inside the frame, not at its endpoints.
 * Solve the first root of the cubic's derivative for our outward/inward pair. */
function panelCropWidth(pose: PanelGeometry, stageWidth: number) {
  const { outX: a, inX: b } = pose
  const peak = a > 0 ? a / (2 * a - b + Math.sqrt(a * a - a * b + b * b)) : 0
  return Math.min(stageWidth, panelSeamAt(pose, peak * STAGE_HEIGHT)) - Math.max(0, pose.x)
}

/** Read each native Bézier mask and its handle keyframes. Position the web
 * cover crops independently of the underlying editor meshes. */
export function desktopPanels(source: HeroScene, images: Map<string, HTMLImageElement>, names: string[]): HeroPanel[] {
  const timelines = ['home', ...names.map(name => name.toLowerCase())].map(id =>
    source.timelines.find(timeline => timeline.id === 'focus_' + id)!)
  const previousEdges = timelines.map(() => 0)
  return names.map((name, panelIndex) => {
    const layer = source.layers.find(item => item.name === name + ' / UV panel')!
    const mask = source.layers.find(item => item.id === layer.masks?.[0]?.maskLayerId)!
    const handles = Object.values(mask.spline!.handles)
    const textures = source.layers.filter((item): item is MeshLayer => item.type === 'mesh2d' && item.parentId === layer.id)
    const rim = source.layers.find(item => item.name === name + ' / luminous S edge')
    const poses = timelines.map((timeline, index) => {
      function read(field: string, fallback: number) {
        const target = 'layers.' + mask.id + '.' + field
        const value = timeline.tracks.find(track => track.target === target)?.keyframes[0]?.value
        return typeof value === 'number' ? value : fallback
      }
      function handleX(kind: 'in' | 'out') {
        const handle = handles.find(item => item.kind === kind)!
        return read('spline.handles.' + handle.id + '.x', handle.x)
      }
      const right = read('transform.x', mask.transform.x)
      // Leave room for the opening headline and overlap adjacent masks.
      const x = panelIndex === 0 && index === 0 ? layer.transform.x : previousEdges[index] - 68
      previousEdges[index] = right
      return panelPose({ x, right, outX: handleX('out'), inX: handleX('in') }, textures, images, source.composition.width)
    })
    return { layer, textures, rim, poses }
  })
}

/** Compute the resting cover sizes once. A narrow panel is height-limited, so
 * fitting each frame independently would squeeze all its zoom into part of the slide. */
export function panelPose(
  geometry: PanelGeometry, textures: MeshLayer[], images: Map<string, HTMLImageElement>, stageWidth: number,
): PanelPose {
  const width = panelCropWidth(geometry, stageWidth)
  const textureWidths = textures.map(layer => {
    const image = images.get(layer.mesh2d.appearance.textureAssetId)!
    return Math.max(width, PANEL_HEIGHT * image.naturalWidth / image.naturalHeight)
  })
  return { ...geometry, textureWidths }
}

/** Carry the current image sizes into a new hover, even if it interrupts a slide. */
export function blendPanelPose(start: PanelPose, end: PanelPose, progress: number): PanelPose {
  if (progress >= 1) return end
  if (progress <= 0) return start
  const blend = progress * progress * (3 - 2 * progress)
  const mix = (a: number, b: number) => a + (b - a) * blend
  return {
    x: mix(start.x, end.x), right: mix(start.right, end.right),
    outX: mix(start.outX, end.outX), inX: mix(start.inX, end.inX),
    textureWidths: start.textureWidths.map((width, i) => mix(width, end.textureWidths[i])),
  }
}

/** The mask, illuminated rim and pointer target share one Bézier curve. */
export function panelOutline({ x, right, outX, inX }: PanelGeometry) {
  const rim = new Path2D()
  rim.moveTo(right, 0)
  rim.bezierCurveTo(right + outX, STAGE_HEIGHT / 3, right + inX, 2 * STAGE_HEIGHT / 3, right, STAGE_HEIGHT)
  const outline = new Path2D(rim)
  outline.lineTo(x, STAGE_HEIGHT)
  outline.lineTo(x, 0)
  outline.closePath()
  return { outline, rim }
}

/** Draw a cover crop in destination pixels using one scale for both axes. */
function drawCover(
  context: CanvasRenderingContext2D, image: HTMLImageElement,
  x: number, y: number, width: number, height: number, offsetX = 0, offsetY = 0, textureWidth = width,
) {
  const scale = Math.max(textureWidth / image.naturalWidth, height / image.naturalHeight)
  const imageWidth = image.naturalWidth * scale
  const imageHeight = image.naturalHeight * scale
  const left = Math.max(x + width - imageWidth, Math.min(x, x + (width - imageWidth) / 2 + offsetX))
  const top = Math.max(y + height - imageHeight, Math.min(y, y + (height - imageHeight) / 2 + offsetY))
  context.drawImage(image, left, top, imageWidth, imageHeight)
}

/** Paint the static gradients declared in the hero export. */
function paintGradient(context: CanvasRenderingContext2D, layer: HeroScene['layers'][number]) {
  const fill = layer.style?.fill?.gradient
  if (!fill || !layer.size) return
  const { x, y } = layer.transform
  const { width, height } = layer.size
  const gradient = context.createLinearGradient(x, y, x + (fill.angle === 90 ? 0 : width), y + (fill.angle === 90 ? height : 0))
  for (const stop of fill.stops) gradient.addColorStop(stop.offset, stop.color)
  context.fillStyle = gradient
  context.fillRect(x, y, width, height)
}

function makeSurface(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return { canvas, context: canvas.getContext('2d')! }
}

/** Render the hero's fixed, planar UVs as one clipped image per visible texture.
 * Chorono evaluates gallery opacity. The adapter caches effects that depend
 * only on the spline, and paints the same exported geometry in stage space.
 * This renderer is specific to this scene's flat, affine panel meshes. */
export function makeMeshHeroRenderer(
  context: CanvasRenderingContext2D, source: HeroScene, panels: HeroPanel[], images: Map<string, HTMLImageElement>,
) {
  const { width, height, backgroundColor } = source.composition
  const background = makeSurface(width, height)
  background.context.fillStyle = backgroundColor || '#101c27'
  background.context.fillRect(0, 0, width, height)
  const overlay = makeSurface(width, height)
  const openingShade = makeSurface(width, height)
  for (const layer of source.layers) {
    if (layer.name === 'Hero / mountain backdrop') paintGradient(background.context, layer)
    if (layer.name === 'Hero / sunset underneath the panels' && layer.image && layer.size) {
      const image = images.get(layer.image.assetId)
      if (image) {
        background.context.globalAlpha = layer.opacity
        drawCover(background.context, image, layer.transform.x, layer.transform.y, layer.size.width, layer.size.height)
        background.context.globalAlpha = 1
      }
    }
    if (layer.name === 'Hero / bottom readability') paintGradient(overlay.context, layer)
    if (layer.name === 'Hero / heading contrast') paintGradient(openingShade.context, layer)
  }

  // All three dividers have the same profile. Reuse a small shadow strip
  // even during the slide and keep its blur radius fixed as the curve flattens.
  const shadowBase = 90
  const shadow = makeSurface(256, height + 96)
  const params = panels[0].layer.effectsChain?.find(effect => effect.type === 'shadow' && effect.enabled)?.params
  let shadowOut = NaN, shadowIn = NaN
  function paintShadow(pose: PanelPose) {
    if (!params || pose.right >= width) return
    if (pose.outX !== shadowOut || pose.inX !== shadowIn) {
      shadowOut = pose.outX
      shadowIn = pose.inX
      const ctx = shadow.context
      ctx.clearRect(0, 0, shadow.canvas.width, shadow.canvas.height)
      ctx.save()
      ctx.translate(Number(params.offsetX ?? 13), 48 + Number(params.offsetY ?? 3))
      ctx.filter = 'blur(' + Number(params.blur ?? 14) + 'px)'
      ctx.globalAlpha = Number(params.opacity ?? .78)
      ctx.fillStyle = String(params.color ?? '#03070b')
      ctx.fill(panelOutline({ ...pose, x: 0, right: shadowBase }).outline)
      ctx.restore()
    }
    context.drawImage(shadow.canvas, pose.right - shadowBase, -48)
  }
  const cached = panels.map((panel, index) => {
    const stroke = panel.rim?.style?.stroke
    const positions = panel.textures[0].mesh2d.geometry.positions
    // Compensate for the mesh overhang beyond the right side of the stage.
    const centerShift = index === panels.length - 1 ? (positions[2] - positions.at(-4)!) / 2 : 0
    return { stroke, centerShift, opacity: panel.textures.map(layer => `layers.${layer.id}.opacity`) }
  })

  let previousPoses: PanelPose[] | null = null
  let previousOpacity: number[] = []
  return (frame: RenderFrame, poses: PanelPose[], messageOpacity: number[], homeOpacity: number) => {
    const textureOpacity = panels.flatMap(({ textures }, i) => textures.map((layer, j) => {
      const value = frame.overrides.get(cached[i].opacity[j])
      return typeof value === 'number' ? value : layer.opacity
    }))
    const opacity = [...textureOpacity, ...messageOpacity, homeOpacity]
    if (previousPoses === poses && opacity.every((value, i) => value === previousOpacity[i])) return
    previousPoses = poses
    previousOpacity = opacity

    context.drawImage(background.canvas, 0, 0)
    for (let i = panels.length - 1; i >= 0; i--) {
      const panel = panels[i], pose = poses[i], style = cached[i]
      const { outline, rim } = panelOutline(pose)
      paintShadow(pose)
      context.save()
      context.clip(outline)
      context.fillStyle = '#111c25'
      context.fillRect(0, 0, width, height)
      const cropLeft = Math.max(0, pose.x)
      const cropWidth = panelCropWidth(pose, width)
      const panelHeight = PANEL_HEIGHT
      panel.textures.forEach((layer, j) => {
        const alpha = textureOpacity[i * 3 + j]
        const image = images.get(layer.mesh2d.appearance.textureAssetId)
        if (!image || alpha <= .001 || cropWidth <= 0) return
        const placement = layer.mesh2d.appearance.textureTransform
        // Crossing the stage boundary can temporarily widen the visible crop.
        const textureWidth = Math.max(cropWidth, pose.textureWidths[j])
        const verticalRoom = Math.max(0, textureWidth * image.naturalHeight / image.naturalWidth - panelHeight)
        const headroom = Math.min(1, Math.max(0, (textureWidth - 700) / 400))
        context.globalAlpha = Math.min(1, alpha)
        drawCover(context, image, cropLeft, height - panelHeight, cropWidth, panelHeight,
          (placement?.offsetX ?? 0) + style.centerShift, (placement?.offsetY ?? 0) + verticalRoom * headroom * .36, textureWidth)
      })
      if (messageOpacity[i] > .001) {
        const neighbor = poses[i - 1]
        const left = neighbor ? panelSeamAt(neighbor, height / 3) : 0
        const shade = context.createLinearGradient(left, 0, left + Math.min(655, cropWidth), 0)
        shade.addColorStop(0, '#081117e8')
        shade.addColorStop(.57, '#081117a8')
        shade.addColorStop(1, '#08111700')
        context.globalAlpha = messageOpacity[i]
        context.fillStyle = shade
        context.fillRect(0, 0, width, height)
      }
      context.restore()
      if (style.stroke) {
        const edge = context.createLinearGradient(0, 0, 0, height)
        for (const stop of style.stroke.gradient?.stops ?? []) edge.addColorStop(stop.offset, stop.color)
        context.strokeStyle = style.stroke.gradient ? edge : style.stroke.color
        context.lineWidth = style.stroke.width
        context.stroke(rim)
      }
    }
    context.drawImage(overlay.canvas, 0, 0)
    // Keep the first image's left edge under the shade until it slides
    // offstage, even when the headline finishes fading earlier.
    const left = poses[0].x
    const focusedLeft = panels[0].poses[1].x
    context.globalAlpha = Math.max(homeOpacity, Math.min(1, 1 - left / focusedLeft))
    context.drawImage(openingShade.canvas, left - panels[0].poses[0].x, 0)
    context.globalAlpha = 1
  }
}
