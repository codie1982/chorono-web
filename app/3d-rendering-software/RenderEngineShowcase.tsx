import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { productModePages } from '@/lib/product-mode-pages'
import { renderEngineGuide, renderEngineSectionId, renderGuidePath } from '@/lib/render-guides'

const engines = [
  {
    name: 'CPU rendering with Embree',
    description: 'The native CPU renderer produces still images and frame sequences without a graphics context. Choose samples and worker threads for direct PBR lighting or Toon shading.',
  },
  {
    name: 'GPU rendering with Classic WebGL2',
    description: 'Orbit the scene or scrub animation in the live viewport, then render a camera frame or sequence on compatible graphics hardware. Classic WebGL2 supports Standard PBR and Toon.',
  },
  {
    name: 'Chorono Geometry on WebGPU',
    description: 'The experimental geometry path prepares reusable meshlets and levels of detail for eligible scenes. Chorono Geometry and Clustered WebGPU require a compatible device and supported rigid, opaque PBR geometry.',
  },
] as const

const developmentCaptures = [
  {
    src: '/chorono-render/engine-settings.webp',
    alt: 'Chorono Render settings showing CPU Embree, Classic WebGL2, Clustered WebGPU and Chorono Geometry alongside the Toon and Standard PBR options.',
    caption: 'Render settings · Choose the engine, shading and anti-aliasing',
    width: 1440,
    height: 900,
  },
  {
    src: '/chorono-render/chorono-geometry-workspace.webp',
    alt: 'Sculpture Court in the Chorono Render viewport with the experimental Chorono Geometry engine selected.',
    caption: 'Chorono Geometry · Experimental WebGPU viewport',
    width: 1440,
    height: 928,
  },
] as const

/** Describes the render backends and illustrates the desktop workflow with recorded builds. */
export function RenderEngineShowcase() {
  const study = productModePages.render.image
  return <>
    <section className="studio-product-band" id={renderEngineSectionId} aria-labelledby="render-engines-title">
      <h2 id="render-engines-title">CPU and GPU rendering in Chorono Render</h2>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {engines.map(engine => <article className="editorial-card p-5 sm:p-6" key={engine.name}>
          <h3 className="text-xl font-semibold">{engine.name}</h3>
          <p className="mt-3 leading-7 text-[var(--site-muted)]">{engine.description}</p>
        </article>)}
      </div>
      <Link href={renderGuidePath(renderEngineGuide)} className="mt-4 inline-flex min-h-[44px] items-center gap-2 font-semibold text-[var(--site-accent)] underline underline-offset-4">
        Compare CPU vs GPU rendering <ArrowUpRight size={17} aria-hidden="true" />
      </Link>
    </section>
    <section className="studio-product-band" aria-labelledby="render-workspace-title">
      <h2 id="render-workspace-title">Preview a 3D scene and prepare the output</h2>
      <p className="mt-3 max-w-3xl leading-7 text-[var(--site-muted)]">Open an embedded GLB or a Chorono scene package. Review materials and camera framing in the desktop workspace, then queue a still or a frame sequence with the renderer and camera fixed. The desktop app exports images and uses an installed FFmpeg encoder for MP4 output.</p>
      <div className="mt-6 grid items-start gap-4 md:grid-cols-2">
        {developmentCaptures.map(capture => <figure className="studio-product-cover" key={capture.src}>
          <img src={capture.src} alt={capture.alt} width={capture.width} height={capture.height} loading="lazy" className="w-full" />
          <figcaption>{capture.caption}</figcaption>
        </figure>)}
      </div>
      <figure className="studio-product-cover mt-6 max-w-sm">
        <img src={study.src} alt={study.alt} width={1448} height={1086} loading="lazy" className="w-full" />
        <figcaption>{study.caption}</figcaption>
      </figure>
    </section>
  </>
}
