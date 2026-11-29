import Image from 'next/image'
import {
  ArrowRight,
  Box,
  Layers,
  Play,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import ChoronoSplineHero from '@/components/ChoronoSplineHero'
import { CommunityPanel } from '@/components/community/Community'
import { BLOG_POSTS, blogPath } from '@/lib/blog'
import { USE_CASES } from '@/lib/use-cases'
import { showcaseDetailHref } from '@/lib/animation-library/routes'
import { ANIMATION_EXAMPLES } from '@/lib/animation-example'
import styles from './home.module.css'

const latestPosts = [...BLOG_POSTS]
  .sort((first, second) => second.published.localeCompare(first.published))
  .slice(0, 3)

interface FeatureCardProps {
  icon: LucideIcon
  title: string
  text: string
  link?: { href: string; label: string }
}

/** Describes one editor capability and optionally links to its documentation. */
function FeatureCard({ icon: Icon, title, text, link }: FeatureCardProps) {
  return (
    <div className={styles.feature}>
      <div className={styles.featureIcon}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
        {link && (
          <a className={styles.textAction} href={link.href}>
            {link.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </div>
    </div>
  )
}

/** Renders the public homepage content in the order visitors discover and try the editor. */
export default function ChoronoLandingPage() {
  return (
    <main className={styles.page}>
      <div className="ch-home">
        <ChoronoSplineHero />
      </div>

      <section
        aria-labelledby="editor-features-heading"
        className={styles.band + ' ' + styles.alternate}
      >
        <div className={styles.wrap}>
          <div className={styles.intro}>
            <h2 id="editor-features-heading">
              Create and refine in the editor
            </h2>
            <p>
              Draw and animate on the 2D canvas, refine movement on the timeline
              and keep your project editable.
            </p>
          </div>
          <div className={styles.editorGrid}>
            <div className={styles.editorVisuals}>
              <figure className={styles.capture}>
                <a
                  href="/hero/editor-captures/2d-workspace.jpg"
                  aria-label="Open full-size 2D workspace screenshot"
                >
                  <Image
                    src="/hero/editor-captures/2d-workspace.jpg"
                    alt="Chorono 2D editor showing a selected layer, canvas, properties and timeline"
                    width={1600}
                    height={1000}
                    sizes="(min-width: 1024px) 66vw, 100vw"
                    className="h-auto w-full"
                  />
                </a>
                <figcaption>
                  2D animation workspace · Editor development build
                </figcaption>
              </figure>
              <figure className={styles.capture + ' ' + styles.textureCapture}>
                <a
                  href="/hero/editor-captures/texture-workspace.jpg"
                  aria-label="Open full-size Texture Mode screenshot"
                >
                  <Image
                    src="/hero/editor-captures/texture-workspace.jpg"
                    alt="Chorono Texture Mode with brush controls, layer properties and a sprite timeline"
                    width={1600}
                    height={1000}
                    sizes="(min-width: 1024px) 34vw, 100vw"
                    className="h-auto w-full"
                  />
                </a>
                <figcaption>Texture Mode · In development</figcaption>
              </figure>
            </div>
            <div className={styles.featureList}>
              <FeatureCard
                icon={Layers}
                title="Editor-first"
                text="Timeline, dope sheet, curve editor and modifiers in one animation workflow."
                link={{ href: '/docs', label: 'Read the docs' }}
              />
              <FeatureCard
                icon={Box}
                title="Editable Projects"
                text="Keep layers, keyframes and animation settings available for the next revision."
              />
              <FeatureCard
                icon={Zap}
                title="Agent Control"
                text="Connect Claude or Codex through MCP to create, inspect and refine scenes."
                link={{ href: '/agent-skills', label: 'Explore Agent Skills' }}
              />
              <FeatureCard
                icon={Play}
                title="Preview and Refine"
                text="Inspect animation frames, adjust timing and save a portable project."
              />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="examples-heading" className={styles.band}>
        <div className={styles.wrap}>
          <div className={styles.intro}>
            <p className={styles.eyebrow}>Real scenes. Editable source.</p>
            <h2 id="examples-heading">See the motion. Open the project.</h2>
            <p>
              Explore a process graphic, a readable title and a kinetic
              typography study. Each includes playback, timing notes and a
              project you can download.
            </p>
          </div>
          <div className={styles.cards + ' ' + styles.three}>
            {Object.entries(USE_CASES).map(([href, item]) => (
              <a
                key={href}
                href={
                  item.exampleId === 'brief-to-motion'
                    ? showcaseDetailHref('style-animations', item.exampleId)
                    : href
                }
                className={styles.card}
              >
                <img
                  src={`/examples/${item.exampleId}.png`}
                  alt={ANIMATION_EXAMPLES[item.exampleId].alt}
                  width={1200}
                  height={675}
                  loading="lazy"
                  className={styles.cardPicture}
                />
                <div className={styles.cardBody}>
                  <h3>
                    {item.exampleId === 'brief-to-motion'
                      ? ANIMATION_EXAMPLES[item.exampleId].title
                      : item.label}
                  </h3>
                  <p>
                    {item.exampleId === 'brief-to-motion'
                      ? ANIMATION_EXAMPLES[item.exampleId].description
                      : item.description}
                  </p>
                  <span className={styles.cardArrow}>
                    Explore the example →
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="fundamentals-heading" className={styles.band}>
        <div className={styles.wrap}>
          <div className={styles.intro}>
            <p className={styles.eyebrow}>Learn by inspecting</p>
            <h2 id="fundamentals-heading">Understand the movement.</h2>
            <p>
              Read real keyframe values and compare easing curves before you
              change the scene.
            </p>
          </div>
          <div className={styles.cards + ' ' + styles.two}>
            <a href="/keyframe-animation" className={styles.card}>
              <div className={styles.cardBody}>
                <h3>Keyframe animation, explained</h3>
                <p>
                  Follow position, opacity and timing in a working title card.
                  Download its project and try a focused revision.
                </p>
                <span className={styles.cardArrow}>
                  Read the keyframe guide →
                </span>
              </div>
            </a>
            <a href="/animation-easing" className={styles.card}>
              <div className={styles.cardBody}>
                <h3>Animation easing, compared</h3>
                <p>
                  Scrub four curves at the same moment to see how acceleration
                  changes the feeling of a movement.
                </p>
                <span className={styles.cardArrow}>
                  Compare the easing curves →
                </span>
              </div>
            </a>
          </div>
        </div>
      </section>

      <section aria-labelledby="blog-heading" className={styles.band}>
        <div className={styles.wrap}>
          <div className={styles.intro + ' ' + styles.introRow}>
            <div>
              <h2 id="blog-heading">Latest from the Chorono blog</h2>
            </div>
            <a href="/blog" className={styles.textAction}>
              View all posts →
            </a>
          </div>
          <div className={styles.blogList}>
            {latestPosts.map((post, index) => (
              <a key={post.slug} href={blogPath(post)} className={styles.card}>
                {index === 0 && (
                  <Image
                    src={post.image}
                    alt={post.imageAlt}
                    width={post.imageWidth ?? 1200}
                    height={post.imageHeight ?? 675}
                    sizes="(min-width: 940px) 33vw, (min-width: 620px) 50vw, 100vw"
                    className={styles.blogPicture}
                  />
                )}
                <div className={styles.cardBody}>
                  <span className={styles.eyebrow}>{post.category}</span>
                  <h3>{post.headline}</h3>
                  {index === 0 && <p>{post.description}</p>}
                  <span className={styles.cardArrow}>Read the post →</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className={styles.band + ' ' + styles.wrap}>
        <CommunityPanel />
      </div>
    </main>
  )
}
