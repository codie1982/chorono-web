import { ProductModePage, productModeMetadata } from '@/components/ProductModePage'
import { productModePages } from '@/lib/product-mode-pages'
import { renderWorkspaceCover } from '@/lib/render-guides'
import { RenderEngineShowcase } from './RenderEngineShowcase'

const mode = productModePages.render
export const metadata = productModeMetadata(mode)

export default function RenderingPage() {
  return <ProductModePage mode={mode} cover={{
    src: renderWorkspaceCover.image,
    alt: renderWorkspaceCover.imageAlt,
    caption: 'Chorono Render desktop workspace · Robot atelier',
    unoptimized: true,
  }}>
    <RenderEngineShowcase />
  </ProductModePage>
}
