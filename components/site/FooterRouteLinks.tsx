'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { productModePaths } from '@/lib/product-mode-pages'

/** Exposes the runtime docs in the footer and preserves the legacy homepage fragment. */
export function FooterRuntimeLink() {
  const home = usePathname() === '/'
  return <Link id={home ? 'runtime' : undefined} className={home ? 'footer-runtime-anchor' : undefined} href="/docs/runtime">Runtime &amp; SDKs</Link>
}

/** Keeps the existing footer discovery link on article pages. The homepage Hero links to the mode. */
export function FooterMotionLink() {
  return usePathname() === '/' ? null : <Link href={productModePaths.motion}>Motion graphics</Link>
}
