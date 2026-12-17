import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { blendPanelPose, desktopPanels, panelSeamAt, type HeroScene, type MeshLayer } from './MeshHeroRenderer'

function readHero(file: string) {
  return JSON.parse(readFileSync(new URL('../../public/hero/workspace/' + file, import.meta.url), 'utf8'))
}

const scene: HeroScene = readHero('hero.runtime.json').runtime
const project: HeroScene = readHero('hero.chorono.json')
const modes = ['Image', 'Motion', 'Model', 'Game']
const images = new Map(scene.assets.map(asset => [
  asset.id, { naturalWidth: asset.width, naturalHeight: asset.height } as HTMLImageElement,
]))
const panels = desktopPanels(scene, images, modes)

describe('home hero focus transitions', () => {
  it('pairs each mode with its editable artwork in slideshow order', () => {
    const galleries = {
      Image: ['render-explorer', 'image-sky-pilot', 'image-northern-guide'],
      Motion: ['motion-2d', 'motion-orbit', 'motion-keyframes'],
      Model: ['model-3d', 'model-low-poly', 'model-stag'],
      Game: ['game-creation', 'hero-coastal-game', 'game-ruins'],
    }
    for (const [mode, gallery] of Object.entries(galleries)) {
      const panel = scene.layers.find(layer => layer.name === mode + ' / UV panel')!
      const textures = scene.layers.filter((layer): layer is MeshLayer => layer.parentId === panel.id && layer.type === 'mesh2d')
      expect(textures).toHaveLength(gallery.length)
      expect(scene.timelines.some(t => t.id === 'focus_' + mode.toLowerCase())).toBe(true)
      for (const [index, layer] of textures.entries()) {
        const asset = scene.assets.find(item => item.id === layer.mesh2d.appearance.textureAssetId)!
        const embedded = project.assets.find(item => item.id === asset.id)!
        const web = readFileSync(new URL('../../public' + asset.url, import.meta.url))
        expect(embedded.name).toBe(asset.name)
        expect(embedded.url).toMatch(/^data:image\//)
        expect(asset.url).toBe('/hero/workspace/art/' + gallery[index] + '.webp')
        if (asset.name.endsWith('.webp')) {
          expect(Buffer.from(embedded.url.split(',')[1], 'base64').equals(web)).toBe(true)
        }
      }
    }
  })

  it('keeps every focus direction in sync with the editable project', () => {
    const machine = scene.stateMachines!.find(item => item.name === 'Hero focus')!
    expect(machine).toEqual(project.stateMachines!.find(item => item.name === machine.name))
    expect(machine.transitions).toHaveLength(20)
    expect(new Set(machine.transitions.map(transition => transition.blendMs))).toEqual(new Set([900]))
    expect(scene.timelines.find(track => track.id === 'Artwork')?.durationMs).toBe(18000)
    expect(scene.timelines.find(track => track.id === 'hero_message_fade')?.durationMs).toBe(600)
  })

  it('straightens the three S dividers in every focus state and restores them on exit', () => {
    const editable = desktopPanels(project, images, modes)
    for (const [index, panel] of panels.slice(0, 3).entries()) {
      expect(panel.poses).toEqual(editable[index].poses)
      const [home, ...focused] = panel.poses
      expect(panelSeamAt(home, 130) - home.right).toBeGreaterThan(70)
      expect(panelSeamAt(home, 430) - home.right).toBeLessThan(-20)
      for (const end of focused) {
        const middle = blendPanelPose(home, end, .5)
        for (const y of [0, 130, 260, 430, 520]) {
          expect(panelSeamAt(end, y)).toBe(end.right)
          expect(panelSeamAt(middle, y)).toBeCloseTo((panelSeamAt(home, y) + end.right) / 2)
        }
        expect(blendPanelPose(middle, home, 1)).toBe(home)
      }
    }
  })

  it('spreads the zoom across the whole slide for square and wide artwork, even when reversing', () => {
    const narrow = panels[3].poses[1], wide = panels[3].poses[4]
    const early = blendPanelPose(narrow, wide, 100 / 900)
    const middle = blendPanelPose(narrow, wide, .5)
    const closing = blendPanelPose(wide, narrow, .5)
    expect(narrow.textureWidths).toContain(560)
    expect(Math.max(...narrow.textureWidths)).toBeGreaterThan(900)
    for (const [i, width] of narrow.textureWidths.entries()) {
      expect(wide.textureWidths[i]).toBe(1220)
      expect(early.textureWidths[i]).toBeGreaterThan(width)
      expect(early.textureWidths[i]).toBeLessThan(width + (1220 - width) * .05)
      expect(middle.textureWidths[i]).toBeCloseTo((width + 1220) / 2)
      expect(closing.textureWidths[i]).toBeCloseTo(middle.textureWidths[i])
    }
    expect(blendPanelPose(middle, narrow, 0)).toEqual(middle)
    expect(blendPanelPose(middle, narrow, 1)).toEqual(narrow)
    expect(closing.right).toBeCloseTo(middle.right)
  })
})
