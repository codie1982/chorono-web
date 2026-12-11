import HomeStudioGallery from '@/components/HomeStudioGallery'
import { ProductModePage, productModeMetadata } from '@/components/ProductModePage'
import { modelWorkspaceCaptures, modelingWorkspaceCapture } from '@/lib/editor-workspace-captures'
import { productModePages } from '@/lib/product-mode-pages'

const mode = productModePages.modeling
export const metadata = productModeMetadata(mode)

export default function ModelingPage() {
  return <ProductModePage mode={mode} cover={{ ...modelingWorkspaceCapture, unoptimized: true }}>
    <section className="studio-product-band" aria-labelledby="modeling-workspaces-title">
      <h2 id="modeling-workspaces-title" className="mb-5">Inside the 3D workspace</h2>
      <HomeStudioGallery id="modeling-workspaces" label="3D editor workspaces" slides={modelWorkspaceCaptures} workspace />
    </section>
  </ProductModePage>
}
