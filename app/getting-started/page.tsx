import Link from 'next/link'
import GuideLayout from '@/components/GuideLayout'
import { pageMetadata, REPOSITORY_URL, SITE_PAGES } from '@/lib/site'
import { InstallEditorBanner } from '@/components/tutorial/InstallEditorBanner'

const page = SITE_PAGES['/getting-started']
export const metadata = pageMetadata(
  page.title,
  page.description,
  '/getting-started',
)

export default function GettingStarted() {
  return (
    <GuideLayout path="/getting-started">
      <section className="studio-product-band">
        <div>
          <h2>1. Install the editor</h2>
          <img src={page.image} alt={page.imageAlt} width={1200} height={675} loading="lazy" className="studio-product-cover w-full max-w-sm" />
        </div>
        <div>
          <p><Link href="/download">Download the desktop editor</Link> for macOS, Windows or Ubuntu. Launch Chorono Editor and create a project from the Project Hub.</p>
          <p>To compile the editor yourself, follow the <a href={REPOSITORY_URL + '/blob/main/README.md#build-the-desktop-app-from-source'}>source build instructions</a>.</p>
        </div>
      </section>
      <section className="studio-product-band">
        <h2>2. Start and connect</h2>
        <div>
          <p>Install the setup and authoring skills using the <Link href="/agent-skills">agent skills guide</Link>. In the desktop app, choose <strong>MCP → Connect this editor</strong> and follow the instructions for your client.</p>
        </div>
      </section>
      <section className="studio-product-band">
        <h2>3. Ask your agent to animate</h2>
        <div>
          <blockquote>Use Chorono to create a 1920 × 1080 scene with a title and three shapes. Add separate intro, idle and outro animations. Inspect preview images, validate the scene and save the portable editable project. Report the saved path.</blockquote>
          <p>The agent edits the connected scene through MCP tools. You can continue adjusting layers, timing, keyframes and effects in the editor. The <Link href="/agent-skills">agent skills guide</Link> explains how the setup and authoring instructions work together.</p>
          <InstallEditorBanner installed placement="getting-started-first-edit" />
        </div>
      </section>
      <section className="studio-product-band">
        <h2>Keep and reopen your work</h2>
        <div>
          <p>Choose a folder for your project and reopen it from the desktop Project Hub. Install the agent skills separately to author scenes through MCP.</p>
        </div>
      </section>
    </GuideLayout>
  )
}
