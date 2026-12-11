import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { ProductModePage, productModeMetadata } from '@/components/ProductModePage'
import { showcaseDetailHref } from '@/lib/animation-library/routes'
import { gameIllustrations } from '@/lib/animation-library/showcase-art'
import { productModePages, productModePaths } from '@/lib/product-mode-pages'
import { renderCover, renderPath, renderWalkthroughId } from '@/lib/render-guides'
import './game.css'

const mode = productModePages.game
export const metadata = productModeMetadata(mode)

const cover = { ...mode.image, src: '/game-engine/valley-environment.webp', unoptimized: true }

const demos = [
  {
    title: 'Valley Gate',
    type: 'Playable game prototype',
    description: 'Turn the copper dial to unlock a stone gate. Try the actions in either order to see how the scene responds.',
    image: { ...gameIllustrations['valley-gate'], src: '/game-engine/valley-gate.webp' },
    href: mode.example.href,
    action: 'Play Valley Gate',
  },
  {
    title: 'The Moonlit Observatory',
    type: 'Playable game prototype',
    description: 'Align a mirror to send moonlight toward the lens, then focus it to reveal a star map. Try focusing the lens first to see the hint.',
    image: { ...gameIllustrations.observatory, src: '/game-engine/moonlit-observatory.webp' },
    href: showcaseDetailHref('games', 'observatory'),
    action: 'Play the observatory prototype',
  },
  {
    title: 'Courtyard Pavilion',
    type: 'ArchViz walkthrough',
    description: 'Switch among three rendered camera views to see how the entrance, living room and terrace fit together.',
    image: { src: renderCover.image, alt: renderCover.imageAlt },
    href: renderPath + '#' + renderWalkthroughId,
    action: 'Explore the pavilion',
  },
] as const

/** Links the Game Engine roadmap to the published game and ArchViz previews. */
export default function GameEnginePage() {
  return <ProductModePage mode={mode} cover={cover}>
    <section className="studio-product-band game-demos" id="game-and-archviz" aria-labelledby="game-demos-title">
      <h2 id="game-demos-title">Game and ArchViz</h2>
      <div className="game-demos-grid">
        {demos.map(demo => <article className="game-demo" key={demo.title}>
          <div className="studio-product-media">
            <Image src={demo.image.src} alt={demo.image.alt} fill unoptimized />
          </div>
          <div className="game-demo-body">
            <p className="studio-product-kicker">{demo.type}</p>
            <h3>{demo.title}</h3>
            <p className="game-demo-description">{demo.description}</p>
            <Link className="game-demo-link" href={demo.href}>{demo.action} <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
        </article>)}
      </div>
    </section>
    <section className="studio-product-band" id="game-prototyping" aria-labelledby="game-prototyping-title">
      <h2 id="game-prototyping-title">Game prototyping in 2D and 3D</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <article className="editorial-card p-5 sm:p-6">
          <p className="studio-product-kicker">Playable in your browser</p>
          <h3 className="mt-2 text-xl font-semibold">Test a 2D interaction</h3>
          <p className="mt-3 leading-7 text-[var(--site-muted)]">Both puzzles start with one obstacle and two actions. Try the actions in reverse order, read the hint, then restart the scene and solve it. The reset lets you check whether the same inputs produce the same result from the starting state.</p>
          <Link className="game-demo-link mt-3" href={mode.collection.href}>Browse the game prototypes <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </article>
        <article className="editorial-card p-5 sm:p-6">
          <p className="studio-product-kicker">Game Mode roadmap</p>
          <h3 className="mt-2 text-xl font-semibold">Build scenes from reusable objects</h3>
          <p className="mt-3 leading-7 text-[var(--site-muted)]">The 2D plan starts with sprites, input, collision and reusable objects whose behavior can vary from scene to scene. The later 3D plan extends those ideas to models, placement, cameras and collision in 3D space. The pavilion preview illustrates how camera placement helps people read a space.</p>
          <Link className="game-demo-link mt-3" href={productModePaths.modeling}>See the 3D modeling roadmap <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </article>
      </div>
    </section>
  </ProductModePage>
}
