import Link from 'next/link'
import GuideLayout from '@/components/GuideLayout'
import AnimationExample from '@/components/AnimationExample'
import { ANIMATION_SKILLS_PATH } from '@/lib/animation-library/routes'
import { pageMetadata, REPOSITORY_URL, SITE_PAGES } from '@/lib/site'

const page = SITE_PAGES['/agent-skills']
export const metadata = pageMetadata(
  page.title,
  page.description,
  '/agent-skills',
)

export default function AgentSkills() {
  return (
    <GuideLayout path="/agent-skills">
      <section>
        <h2>Two skills, one workflow</h2>
        <dl>
          <dt><code>chorono-setup</code></dt>
          <dd>Opens the desktop editor, prepares the MCP client connection and checks that the agent can see the editor.</dd>
          <dt><code>chorono</code></dt>
          <dd>Creates and edits native layers, keyframes and timelines. It can also model and animate 3D scenes when the connected desktop editor exposes those tools.</dd>
        </dl>
        <p>A skill provides instructions. MCP, the connection between the agent client and the editor, supplies the tools. Installing instructions alone does not install an editor or load tools into an open chat.</p>
        <p>Chorono is the motion graphics software in this workflow. The agent skills help you build animated titles, kinetic typography, shape transitions and small 2D illustrations while keeping the source editable. A precise prompt describes both the design and its timing.</p>
        <p><Link href={ANIMATION_SKILLS_PATH}>Browse animation prompt examples</Link> with videos and editable Chorono projects.</p>
      </section>
      <section id="animation-example">
        <h2>Try an editable text animation</h2>
        <p>This six-second example combines a title entrance, an extending underline and a moving circle. Play it here, then download the same project to change the copy, colors or keyframes in Chorono.</p>
        <AnimationExample />
        <p>In Chorono Editor, choose <strong>File → Open Scene JSON…</strong> and select the downloaded <code>.chorono.json</code> file. If you use the web editor, open the file in a separate tab to keep an existing project open.</p>
        <p>Follow the <Link href="/blog/make-animations-with-claude#first-prompt">Claude Code text animation tutorial and example prompt</Link>, or use the <Link href="/blog/make-animations-with-codex">Codex setup guide</Link> with the same two skills.</p>
      </section>
      <section id="agent-setup-guides">
        <h2>Set up Chorono with your agent</h2>
        <p>Install the desktop studio and the two skills. Build the MCP bridge with <code>npm run mcp:build</code> in a checkout that matches your editor. After configuring the client, choose <strong>MCP → Connect this editor</strong> in the app.</p>
        <ul>
          <li><Link href="/download">Download Chorono Editor</Link></li>
          <li><a href={`${REPOSITORY_URL}/blob/main/skills/chorono-setup/SKILL.md#connect-a-local-mcp-client-to-electron`}>Configure desktop MCP</a></li>
          <li><Link href="/docs/ai/mcp">Connect the web editor through MCP</Link></li>
          <li><Link href="/docs/ai/skills">Install and use Chorono skills</Link></li>
        </ul>
      </section>
      <section>
        <h2>Install the bundled skills</h2>
        <p>From your animation project directory, install the instructions for Claude Code and Codex with the skills CLI:</p>
        <pre><code>npx skills add codie1982/chorono-editor --skill chorono-setup --skill chorono -a claude-code -a codex --copy</code></pre>
        <p>The <Link href="/getting-started">web editor setup</Link> also installs both skills for the selected clients. To manage only the skills from an existing editor checkout, use the Chorono CLI:</p>
        <pre><code>{`npm run cli:build
npm run skills -- list
npm run skills -- install --dry-run
npm run skills -- install
npm run skills -- check`}</code></pre>
        <p>Project skills are placed in <code>.agents/skills/</code> for Codex and <code>.claude/skills/</code> for Claude Code. Add <code>--global --agent codex</code> for a user-wide Codex install, or select <code>--agent claude-code</code>. Start a new agent session afterward.</p>
      </section>
      <section>
        <h2>What the agent reads</h2>
        <pre><code>{`skills/
  chorono-setup/
    SKILL.md
  chorono/
    SKILL.md
    references/
      connection.md
      animation.md
      collaborative-editing.md
      domains.md
      interaction.md
      media-and-output.md
      spline-editing.md
      tool-choice.md`}</code></pre>
        <p>The main files describe the workflow. Topic references provide connection, animation, interaction and output details when needed. The agent reads the connected editor’s actual tool schemas before choosing properties and operations.</p>
      </section>
      <section>
        <h2>Create, inspect, refine</h2>
        <p>Ask for a named scene, timing and output. The agent reads existing work, preserves unrelated objects, creates or adjusts animations, then reviews images at meaningful moments. Refine the same scene in the desktop studio or continue in the chat.</p>
        <blockquote>Use Chorono to animate a product title with an intro, a looping idle and an outro. Check text fit and transitions in preview images, then save the editable project.</blockquote>
        <p>For updates, rebuild the bundle from your chosen source version and use <code>npm run skills -- update</code>. The CLI preserves locally modified or foreign copies. Its check compares against the local bundle, not the latest npm release.</p>
        <p>Read the full <a href={`${REPOSITORY_URL}/blob/main/skills/chorono/SKILL.md`}>authoring skill</a>, <a href={`${REPOSITORY_URL}/blob/main/skills/chorono-setup/SKILL.md`}>setup skill</a> and <a href={`${REPOSITORY_URL}/blob/main/docs/en/agent-skills.md`}>installation and update reference</a>.</p>
      </section>
    </GuideLayout>
  )
}
