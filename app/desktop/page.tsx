import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Download } from 'lucide-react'
import { pageMetadata } from '@/lib/site'

const screenshot = '/docs/screenshots/v060-3d-modeling.jpg'
const screenshotAlt = 'Chorono Editor v0.6.0 with a 3D scene open in the Modeling workspace'

export const metadata = pageMetadata(
  'Chorono Editor v0.6.0 | Desktop Animation Software',
  'Get Chorono Editor for desktop. Build editable 2D animation and 3D scenes with modeling, Particle Graph and integrated render tools.',
  '/desktop',
  { image: screenshot, imageAlt: screenshotAlt, imageWidth: 1440, imageHeight: 900 },
)

const guides = [
  {
    title: '2D animation',
    description: 'Animate layers with keyframes, edit spline and Mesh2D shapes, and render a composition from your project.',
    href: '/docs/editor/desktop/2d-authoring',
  },
  {
    title: '3D modeling and animation',
    description: 'Model independent 3D scenes, edit UVs and materials, animate clips and render from a scene camera.',
    href: '/docs/editor/3d',
  },
  {
    title: '3D particle simulation',
    description: 'Add emitters and static colliders, inspect particle hits, then bake playback into your project.',
    href: '/docs/editor/3d/helpers',
  },
] as const

export default function DesktopPage() {
  const artifact = process.env.CHORONO_DESKTOP_MAC_ARM64_URL?.trim()
  const download = artifact && URL.canParse(artifact) && new URL(artifact).protocol === 'https:' ? artifact : undefined

  return (
    <main className="bg-[#f7f1ed] text-[#211612]">
      <section className="bg-[#171311] text-[#fff7f2]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-14 md:py-20 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div>
            <p className="text-sm font-semibold text-[#ffb397]">Version 0.6.0</p>
            <h1 className="mt-4 text-4xl font-black leading-tight tracking-tight sm:text-5xl">Chorono Editor for desktop</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-[#e0cbc0]">Create 2D animation and 3D scenes in one desktop app. Save folder projects on your computer and render from the same workspace.</p>
            <div className="mt-7">
              <p className="text-sm font-semibold">macOS · Apple silicon</p>
              {download ? (
                <a href={download} className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#b55233] px-5 py-3 font-semibold text-white hover:bg-[#97432b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
                  <Download size={18} aria-hidden="true" /> Download for macOS
                </a>
              ) : (
                <p className="mt-2 text-sm text-[#e0cbc0]">The macOS download is pending publication.</p>
              )}
              <Link href="/docs/releases/0.6.0" className="mt-4 block w-fit py-2 text-sm font-semibold underline underline-offset-4">Read the v0.6.0 release notes</Link>
            </div>
          </div>
          <figure className="min-w-0">
            <a href={screenshot} aria-label="View the full-size 3D Modeling screenshot" className="block rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
              <Image src={screenshot} alt={screenshotAlt} width={1440} height={900} sizes="(min-width: 1280px) 730px, (min-width: 1024px) 58vw, 100vw" priority className="h-auto w-full rounded-xl border border-white/15" />
            </a>
            <figcaption className="mt-3 text-sm text-[#e0cbc0]">3D Modeling in the macOS v0.6.0 build.</figcaption>
          </figure>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-6 py-14">
        <h2 className="text-2xl font-bold tracking-tight">Explore the desktop workspaces</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {guides.map(guide => (
            <Link key={guide.href} href={guide.href} className="rounded-xl border border-[#e7d8cf] bg-white p-5 hover:border-[#b55233] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8f3d27]">
              <h3 className="flex items-center justify-between gap-2 text-lg font-bold">
                {guide.title}<ArrowRight className="shrink-0 text-[#8f3d27]" size={17} aria-hidden="true" />
              </h3>
              <p className="mt-2 leading-7 text-[#6d5a52]">{guide.description}</p>
            </Link>
          ))}
        </div>
        <p className="mt-8 leading-7">
          <Link href="/docs/editor/desktop" className="font-semibold text-[#8f3d27] underline underline-offset-4">Open your first desktop project</Link>
          {' or follow the '}
          <Link href="/getting-started" className="font-semibold text-[#8f3d27] underline underline-offset-4">source and agent setup guide</Link>.
        </p>
      </section>
    </main>
  )
}
