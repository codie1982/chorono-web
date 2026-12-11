import type { Metadata } from 'next'
import Link from 'next/link'
import { pageMetadata } from '@/lib/site'
import { productModePaths } from '@/lib/product-mode-pages'
import { contentPublicationMetadata } from '@/lib/site-index/publication'

export const metadata: Metadata = {
  ...pageMetadata(
    'Chorono Product Modes: 2D, 3D, Game and Render',
    'Explore 2D animation, 3D modeling and animation, and integrated rendering in Chorono Editor. See the Game Mode development plan.',
    '/product-modes',
  ),
  ...contentPublicationMetadata('/product-modes', false),
}

const modes = [
  {
    id: '2d-animation',
    name: '2D Animation',
    status: 'Available now: editable animation editor',
    work: 'Create layered text and shape motion, edit keyframes on a timeline and save a portable scene. You can create by hand or connect Claude Code or Codex through MCP.',
    direction: 'The desktop 2D workspace includes spline and Mesh2D editing, particle graphs and an export workflow.',
    links: [
      { href: '/motion-graphics-software', label: 'Play and download a 2D project' },
      { href: '/blog/free-2d-animation-software', label: 'Compare free 2D animation workflows' },
      { href: '/download', label: 'Download the desktop editor' },
    ],
  },
  {
    id: '3d-animation-modeling',
    name: '3D Animation & Modeling',
    status: 'Early Access',
    work: 'Build editable meshes, set UVs and materials, rig a model and animate clips in a saved 3D scene.',
    direction: 'Use 3D Modeling & Animation alongside the 2D workspace in the same desktop project.',
    links: [{ href: productModePaths.modeling, label: 'Explore 3D animation and modeling' }],
  },
  {
    id: 'chorono-render',
    name: 'Chorono Render',
    status: 'Early Access',
    work: 'Set scene cameras and shot ranges, review a test frame and render stills or image sequences.',
    direction: 'Use the Render Queue to inspect completed output alongside your editable source scene.',
    links: [{ href: productModePaths.render, label: 'Explore Chorono Render' }],
  },
  {
    id: 'game-engine',
    name: 'Game Engine',
    status: 'In development: Game Mode is a product priority',
    work: 'Game Mode is planned for interactive scenes that reference 2D and 3D source assets. The plan includes input, game behavior, play and simulate states, prefabs and a build path.',
    direction: 'The current browser prototypes let you explore scene state and player feedback. Playable project builds remain in development.',
    links: [{ href: productModePaths.game, label: 'Explore the Game Engine' }],
  },
] as const

export default function ProductModesPage() {
  return <main className="bg-[#f7f1ed] px-6 py-14 text-[#211612] sm:py-20">
    <div className="mx-auto max-w-5xl">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8F3D27]">Chorono product direction</p>
      <h1 className="mt-4 max-w-4xl text-4xl font-black leading-tight tracking-tight sm:text-5xl">Four ways to create in one Chorono project</h1>
      <p className="mt-6 max-w-3xl text-lg leading-8 text-[#6d5a52]">The Chorono desktop studio brings 2D animation, 3D modeling and animation, and integrated render tools into one project. Game Mode is in development.</p>
      <nav aria-label="Product modes on this page" className="mt-8 flex flex-wrap gap-3">
        {modes.map(mode => <a key={mode.id} href={`#${mode.id}`} className="inline-flex min-h-[44px] items-center rounded-full border border-[#d9bca9] bg-white px-4 text-sm font-semibold text-[#8F3D27] hover:border-[#8F3D27]">{mode.name}</a>)}
      </nav>
      <div className="mt-12 grid gap-6">
        {modes.map(mode => <section key={mode.id} id={mode.id} aria-labelledby={`${mode.id}-heading`} className="scroll-mt-24 rounded-2xl border border-[#e7d8cf] bg-white p-6 sm:p-9">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#8F3D27]">{mode.status}</p>
          <h2 id={`${mode.id}-heading`} className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{mode.name}</h2>
          <p className="mt-4 leading-8 text-[#4a332b]">{mode.work}</p>
          <p className="mt-4 leading-8 text-[#6d5a52]">{mode.direction}</p>
          {mode.links.length > 0 && <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3">{mode.links.map(link => <li key={link.href}><Link href={link.href} className="inline-flex min-h-[44px] items-center font-semibold text-[#8F3D27] underline underline-offset-4">{link.label}</Link></li>)}</ul>}
        </section>)}
      </div>
      <section aria-labelledby="how-modes-connect-heading" className="mt-12 max-w-4xl">
        <h2 id="how-modes-connect-heading" className="text-2xl font-bold">How the modes fit together</h2>
        <p className="mt-4 leading-8 text-[#6d5a52]">Keep editable 2D compositions and 3D scenes in a folder project. Open each source in its workspace and use the render tools to review the output.</p>
        <p className="mt-4 leading-8 text-[#6d5a52]"><Link href="/download" className="font-semibold text-[#8F3D27] underline underline-offset-4">Download Chorono</Link> or <Link href="/motion-graphics-software" className="font-semibold text-[#8F3D27] underline underline-offset-4">inspect a working 2D animation project</Link>.</p>
      </section>
    </div>
  </main>
}
