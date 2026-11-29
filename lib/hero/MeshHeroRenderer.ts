import type { RenderFrame } from '@chorono/runtime'

type Scene = RenderFrame['scene']
type Layer = Scene['layers'][number]
export type PanelPose = Pick<Layer['transform'], 'x' | 'y' | 'scaleX' | 'scaleY'> & { curveScale: number }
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
  positions: number[]
  poses: PanelPose[]
  textures: MeshLayer[]
  rim: Layer | MeshLayer | undefined
}

const SEAM_BASE = 390
const PANEL_HEIGHT = 560

/** Sample the right border of the same flattened curve used for painting. */
export function panelSeamAt(positions: number[], pose: PanelPose, y: number) {
  const localY = (y - pose.y) / pose.scaleY
  const bottom = pose.x + SEAM_BASE * pose.scaleX
  const scale = pose.curveScale
  if (localY <= 0) return bottom + (positions[2] - SEAM_BASE) * scale
  for (let i = 4; i < positions.length - 2; i += 2) {
    if (localY > positions[i + 1]) continue
    const fraction = (localY - positions[i - 1]) / (positions[i + 1] - positions[i - 1])
    const x = positions[i - 2] + (positions[i] - positions[i - 2]) * fraction
    return bottom + (x - SEAM_BASE) * scale
  }
  return bottom
}

/** Map the authored spline boundary into stage coordinates. Panel width changes
 * at the base of the S while its curved edge keeps a bounded horizontal reach. */
export function panelOutline(positions: number[], pose: PanelPose) {
  const curveScale = pose.curveScale
  const right = pose.x + SEAM_BASE * pose.scaleX
  const outline = new Path2D()
  const rim = new Path2D()
  for (let i = 0; i < positions.length; i += 2) {
    const x = positions[i] === 0 ? pose.x : right + (positions[i] - SEAM_BASE) * curveScale
    const y = pose.y + positions[i + 1] * pose.scaleY
    if (i === 0) outline.moveTo(x, y)
    else outline.lineTo(x, y)
    if (i === 2) rim.moveTo(x, y)
    else if (i > 2) rim.lineTo(x, y)
  }
  outline.closePath()
  return { outline, rim, right, topRight: right + (positions[2] - SEAM_BASE) * curveScale, curveScale }
}

/** Draw a cover crop in destination pixels using one scale for both axes. */
function drawCover(
  context: CanvasRenderingContext2D, image: HTMLImageElement,
  x: number, y: number, width: number, height: number, offsetX = 0, offsetY = 0,
) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight)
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

  const shadowPadding = 48
  const shadowBase = 90
  const shadows = new Map<string, HTMLCanvasElement>()
  const cached = panels.map(panel => {
    const stroke = panel.rim?.style?.stroke
    const params = panel.layer.effectsChain?.find(effect => effect.type === 'shadow' && effect.enabled)?.params
    const key = JSON.stringify([panel.positions, params])
    let shadow = shadows.get(key)
    if (!shadow && params) {
      const surface = makeSurface(416, PANEL_HEIGHT + shadowPadding * 2)
      // Cache one strip around the S edge. The solid interior is covered by the panel.
      const contour = new Path2D()
      contour.moveTo(0, shadowPadding)
      for (let i = 2; i < panel.positions.length - 2; i += 2) {
        contour.lineTo(shadowBase + panel.positions[i] - SEAM_BASE, shadowPadding + panel.positions[i + 1])
      }
      contour.lineTo(0, shadowPadding + PANEL_HEIGHT)
      contour.closePath()
      const blur = Number(params.blur ?? 14)
      surface.context.translate(Number(params.offsetX ?? 13), Number(params.offsetY ?? 3))
      surface.context.filter = `blur(${blur}px)`
      surface.context.globalAlpha = Number(params.opacity ?? .78)
      surface.context.fillStyle = String(params.color ?? '#03070b')
      surface.context.fill(contour)
      shadow = surface.canvas
      shadows.set(key, shadow)
    }
    return { stroke, shadow, opacity: panel.textures.map(layer => `layers.${layer.id}.opacity`) }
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
      const { outline, rim, right, topRight, curveScale } = panelOutline(panel.positions, pose)
      if (style.shadow) {
        context.drawImage(style.shadow, right - shadowBase * curveScale, pose.y - shadowPadding * pose.scaleY,
          style.shadow.width * curveScale, style.shadow.height * pose.scaleY)
      }
      context.save()
      context.clip(outline)
      context.fillStyle = '#111c25'
      context.fillRect(0, 0, width, height)
      const cropLeft = Math.max(0, pose.x)
      const cropWidth = Math.min(width, topRight) - cropLeft
      const panelHeight = PANEL_HEIGHT * pose.scaleY
      panel.textures.forEach((layer, j) => {
        const alpha = textureOpacity[i * 3 + j]
        const image = images.get(layer.mesh2d.appearance.textureAssetId)
        if (!image || alpha <= .001 || cropWidth <= 0) return
        const placement = layer.mesh2d.appearance.textureTransform
        const verticalRoom = Math.max(0, cropWidth * image.naturalHeight / image.naturalWidth - panelHeight)
        const headroom = Math.min(1, Math.max(0, (cropWidth - 700) / 400))
        context.globalAlpha = Math.min(1, alpha)
        drawCover(context, image, cropLeft, pose.y, cropWidth, panelHeight,
          placement?.offsetX, (placement?.offsetY ?? 0) + verticalRoom * headroom * .36)
      })
      if (messageOpacity[i] > .001) {
        const neighbor = poses[i - 1]
        const left = neighbor ? panelSeamAt(panels[i - 1].positions, neighbor, height / 3) : 0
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
        const edge = context.createLinearGradient(0, pose.y, 0, pose.y + PANEL_HEIGHT * pose.scaleY)
        for (const stop of style.stroke.gradient?.stops ?? []) edge.addColorStop(stop.offset, stop.color)
        context.strokeStyle = style.stroke.gradient ? edge : style.stroke.color
        context.lineWidth = style.stroke.width
        context.stroke(rim)
      }
    }
    context.drawImage(overlay.canvas, 0, 0)
    context.globalAlpha = homeOpacity
    context.drawImage(openingShade.canvas, 0, 0)
    context.globalAlpha = 1
  }
}
