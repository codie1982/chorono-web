import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { ProductModePage, productModeMetadata } from '@/components/ProductModePage'
import { gameIllustrations } from '@/lib/animation-library/showcase-art'
import { productModePages } from '@/lib/product-mode-pages'
import { renderCover, renderPath, renderWalkthroughId } from '@/lib/render-guides'
import './game.css'

const mode = productModePages.game
export const metadata = productModeMetadata(mode)

const demos = [
  {
    title: 'Valley Gate',
    type: 'Playable game prototype',
    description: 'Turn the copper dial to unlock a stone gate. Try the actions in either order to see how the scene responds.',
    image: gameIllustrations['valley-gate'],
    href: mode.example.href,
    action: 'Play Valley Gate',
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
  return <ProductModePage mode={mode}>
    <section className="studio-product-band game-demos" id="game-and-archviz" aria-labelledby="game-demos-title">
      <h2 id="game-demos-title">Game and ArchViz</h2>
      <div className="game-demos-grid">
        {demos.map(demo => <article className="game-demo" key={demo.title}>
          <div className="studio-product-media">
            <Image src={demo.image.src} alt={demo.image.alt} fill sizes="(max-width: 680px) 92vw, (max-width: 1440px) 45vw, 650px" />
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
  </ProductModePage>
}
