import Link from 'next/link'
import { ArrowUpRight, Box, Clapperboard, Gamepad2, Layers3 } from 'lucide-react'
import { productModePaths } from '@/lib/product-mode-pages'

export const productModeLinks = {
  render: { href: productModePaths.render, heading: '3D rendering software', icon: Clapperboard },
  motion: { href: productModePaths.motion, heading: 'Motion graphics software', icon: Layers3 },
  modeling: { href: productModePaths.modeling, heading: '3D modeling software', icon: Box },
  game: { href: productModePaths.game, heading: 'Game engine', icon: Gamepad2 },
} as const

type ProductModePath = (typeof productModePaths)[keyof typeof productModePaths]

/** Links to the same four product pages as the homepage and identifies the current page. */
export function ProductModeNavigation({ path }: { path: ProductModePath }) {
  return <nav className="product-mode-navigation" aria-label="Creative disciplines">
    <ul>
      {Object.values(productModeLinks).map(item => <li key={item.href}>
        <Link href={item.href} aria-current={item.href === path ? 'page' : undefined}>
          <item.icon size={18} strokeWidth={1.5} aria-hidden="true" />
          <span>{item.heading}</span>
          {item.href !== path && <ArrowUpRight size={15} aria-hidden="true" />}
        </Link>
      </li>)}
    </ul>
  </nav>
}
