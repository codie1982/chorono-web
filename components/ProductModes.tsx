'use client'

import Link from 'next/link'
import Image from 'next/image'
import { trackAction } from '@/lib/analytics'
import { productModePaths } from '@/lib/product-mode-pages'

const modes = [
  {
    id: '2d-animation',
    name: '2D Animation',
    status: 'Available now',
    description: 'Animate editable text, shapes and layered motion with keyframes in the current Chorono editor.',
    image: '/docs/screenshots/v060-2d-viewports.jpg',
    link: productModePaths.motion,
    linkText: 'Explore a working 2D project',
  },
  {
    id: '3d-animation-modeling',
    name: '3D Animation & Modeling',
    status: 'Early Access',
    description: 'Build and surface models, rig characters and animate shots in an editable 3D scene.',
    image: '/docs/screenshots/v060-3d-modeling.jpg',
    link: productModePaths.modeling,
    linkText: 'Explore 3D animation and modeling',
  },
  {
    id: 'chorono-render',
    name: 'Chorono Render',
    status: 'Early Access',
    description: 'Frame a shot with a scene camera, review jobs and render stills or image sequences.',
    image: '/docs/screenshots/v060-3d-render-queue.jpg',
    link: productModePaths.render,
    linkText: 'Explore Chorono Render',
  },
  {
    id: 'game-engine',
    name: 'Game Engine',
    status: 'In development',
    description: 'Game Mode is planned for interactive 2D and 3D scenes, behavior and playable builds.',
    image: '/new-home/studio/game-valley.jpg',
    link: productModePaths.game,
    linkText: 'Explore the Game Engine',
  },
] as const

export default function ProductModes() {
  return <section id="product-modes" tabIndex={-1} aria-labelledby="product-modes-heading" className="scroll-mt-8 border-b border-[#e7d8cf] bg-[#f7f1ed] px-6 py-14 sm:py-20">
    <div className="mx-auto max-w-7xl">
      <h2 id="product-modes-heading" className="max-w-3xl text-3xl font-bold tracking-tight text-[#211612] sm:text-4xl">From 2D motion to 3D scenes</h2>
      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {modes.map(mode => <article key={mode.id} className="relative flex h-full flex-col rounded-2xl border border-[#e7d8cf] bg-white p-5 shadow-sm transition-colors hover:border-[#b55233]">
          <div className="relative mb-4 aspect-[16/10] overflow-hidden rounded-lg bg-[#120d0b]">
            <Image src={mode.image} alt="" fill sizes="(max-width: 768px) 88vw, (max-width: 1280px) 44vw, 22vw" className="object-cover" />
          </div>
          <span className="w-fit rounded-full bg-[#fff0e9] px-3 py-1 text-xs font-semibold text-[#8F3D27]">{mode.status}</span>
          <h3 className="mt-4 text-xl font-bold text-[#211612]">{mode.name}</h3>
          <p className="mt-3 flex-1 text-sm leading-7 text-[#6d5a52]">{mode.description}</p>
          <Link href={mode.link}
            onClick={() => trackAction('contentOpen', 'studio_workspaces', { type: 'workspace', id: mode.id, path: mode.link })}
            className="mt-6 inline-flex min-h-[44px] items-center text-sm font-semibold text-[#8F3D27] underline-offset-4 hover:underline after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-[#8F3D27]">{mode.linkText} <span aria-hidden="true" className="ml-2">→</span></Link>
        </article>)}
      </div>
    </div>
  </section>
}
