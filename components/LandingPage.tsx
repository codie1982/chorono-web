import Image from 'next/image'
import Link from 'next/link'
import { getDesktopDownloads } from '@/lib/desktop-downloads'
import { DOWNLOAD_PATH } from '@/lib/site'
import { ArrowUpRight } from 'lucide-react'
import ChoronoSplineHero from './ChoronoSplineHero'
import HomeStudioGallery, { type StudioSlide } from './HomeStudioGallery'
import { CommunityPanel } from './community/Community'
import { blogPath, readingMinutes } from '@/lib/blog'
import { getPublishedPosts } from '@/lib/blog-data'
import { ANIMATION_LIBRARY_PATH } from '@/lib/animation-library/routes'
import { getCatalogSample } from '@/lib/animation-library/public-catalog'
import { modelWorkspaceCaptures, motionWorkspaceCapture } from '@/lib/editor-workspace-captures'
import styles from './home.module.css'

const workspaceSlides = [
  motionWorkspaceCapture,
  ...modelWorkspaceCaptures,
] satisfies readonly StudioSlide[]

const renderSlides = [
  { label: 'World study', src: '/new-home/studio/world.jpg',
    alt: 'An explorer robot crossing a sunlit canyon beneath a moon', caption: 'Concept frame' },
  { label: 'Optical glass', src: '/chorono-render/material-chair.png',
    alt: 'Light passing through a sculptural amber glass chair', caption: 'Concept frame' },
  { label: 'Architecture', src: '/chorono-render/architecture-desert.png',
    alt: 'An architectural pavilion in a desert landscape', caption: 'Concept frame' },
  { label: 'Greenhouse', src: '/chorono-render/cartoon-greenhouse.png',
    alt: 'A stylized robot tending a greenhouse in space', caption: 'Concept frame' },
] satisfies readonly StudioSlide[]

const films = [
  { src: '/studio/workspace-intro.mp4', poster: '/studio/workspace-intro-poster.jpg',
    title: 'Six workspaces', detail: '15 s · Interface concept montage' },
  { src: '/new-home/studio/render-intro.mp4', poster: '/new-home/studio/world.jpg',
    title: 'Render studies', detail: '10 s · Render concept montage' },
]

const featuredSamples = [
  ['style-animations', 'small-wins'],
  ['interactive-web', 'coastal-radar'],
  ['games', 'valley-gate'],
  ['freeform', 'optical-glass'],
] as const

const workflow = [
  { title: 'Build the scene', detail: 'Start with text, shapes, paths, media and named layers.' },
  { title: 'Give it time', detail: 'Set keyframes, tune curves and compare the movement in context.' },
  { title: 'Refine the source', detail: 'Change one object without rebuilding the whole composition.' },
  { title: 'Preview and export', detail: 'Keep the editable project, then choose the output your destination needs.' },
]

const guides = [
  { href: '/docs', title: 'Editor handbook', detail: 'Learn the workspace, layers, timeline and export options.' },
  { href: '/agent-skills', title: 'Agent Skills', detail: 'Connect Claude or Codex and keep the generated scene editable.' },
  { href: '/blog/make-animations-with-codex', title: 'Animate with Codex', detail: 'Play a loading loop and download its editable project.' },
  { href: '/keyframe-animation', title: 'Keyframe animation', detail: 'Inspect the position, opacity and timing of an editable title.' },
  { href: '/animation-easing', title: 'Animation easing', detail: 'Compare the feel of four easing curves on the same movement.' },
]

export default async function ChoronoLandingPage() {
  const [posts, downloads, featured] = await Promise.all([
    getPublishedPosts().catch(() => []), getDesktopDownloads(),
    Promise.all(featuredSamples.map(([collection, slug]) => getCatalogSample(collection, slug).catch(() => null))),
  ])
  const featuredProjects = featured.flatMap(project => project ? [project] : [])
  const [leadPost, ...latestPosts] = posts.slice(0, 3)
  const release = downloads.find(item => item.id === 'windows-x64')
  return (
    <main className={styles.page}>
      <ChoronoSplineHero release={release} />

      <section className={styles.wrap + ' ' + styles.intro} aria-labelledby="intro-title">
        <h2 id="intro-title" className={styles.display}>Make something.<br /><span>Keep it yours.</span></h2>
        <p>Chorono keeps the source close. Named layers, editable keyframes and a timeline you can inspect after the first result. Create by hand or connect an agent, then continue in the same scene.</p>
      </section>

      <section className={styles.studio + ' ' + styles.band} id="showcase" aria-labelledby="showcase-title">
        <div className={styles.wrap}>
          <div className={styles.sectionHeading}>
            <h2 id="showcase-title" className={styles.display}>Inside the studio.</h2>
            <p>Inspect the canvas, layers and timing in real captures from the Chorono editor.</p>
          </div>
          <HomeStudioGallery id="workspace-gallery" label="Editor workspaces" slides={workspaceSlides} workspace />
          <Link className={styles.textAction} href="/docs/first-animation">Explore the current editor <ArrowUpRight size={16} aria-hidden="true" /></Link>

          <section className={styles.chapter} id="renders" aria-labelledby="renders-title">
            <h2 id="renders-title" className={styles.display}>Render gallery.</h2>
            <HomeStudioGallery id="render-gallery" label="Render gallery" slides={renderSlides} />
            <Link className={styles.textAction} href="/chorono-render">Explore Chorono Render <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </section>

          <section className={styles.chapter} id="films" aria-labelledby="films-title">
            <h2 id="films-title" className={styles.display}>Studio intros.</h2>
            <div className={styles.films}>
              {films.map(film => (
                <figure key={film.src}>
                  <video aria-label={film.title} controls playsInline preload="none" poster={film.poster} src={film.src} />
                  <figcaption className={styles.mediaCaption}>
                    <strong>{film.title}</strong><span>{film.detail}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        </div>
      </section>

      <section className={styles.wrap + ' ' + styles.band} aria-labelledby="examples-heading">
        <div className={styles.sectionHeading}>
          <h2 id="examples-heading" className={styles.display}>Featured animation projects</h2>
          <Link className={styles.textAction} href={ANIMATION_LIBRARY_PATH}>Browse all examples <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className={styles.projects}>
          {featuredProjects.map(project => (
            <Link key={project.path} href={project.path} className={styles.project}>
              <div className={styles.projectCover}>
                <Image src={project.cover.src} unoptimized={project.cover.src.startsWith('https://')} alt={project.cover.alt} fill sizes="(min-width: 940px) 25vw, (min-width: 580px) 50vw, 94vw" />
              </div>
              <p className={styles.format}>{project.format}</p>
              <h3>{project.title} <ArrowUpRight size={17} aria-hidden="true" /></h3>
              <p>{project.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.wrap + ' ' + styles.band + ' ' + styles.ruled} id="workflow" aria-labelledby="workflow-title">
        <div className={styles.sectionHeading}>
          <h2 id="workflow-title" className={styles.display}>From brief to<br /><span>editable motion.</span></h2>
          <p>A short production loop that leaves room for another pass.</p>
        </div>
        <ol className={styles.workflow}>
          {workflow.map(({ title, detail }, index) => (
            <li key={title}><span className={styles.stepNumber} aria-hidden="true">0{index + 1}</span><h3>{title}</h3><p>{detail}</p></li>
          ))}
        </ol>
      </section>

      <section id="platform" className={styles.studio + ' ' + styles.band} aria-labelledby="platform-title">
        <div className={styles.wrap + ' ' + styles.platform}>
          <h2 id="platform-title" className={styles.display}>One toolset.<br /><span>More ways to create.</span></h2>
          <div className={styles.rows}>
            {guides.map(guide => (
              <Link key={guide.href} href={guide.href}>
                <div><strong>{guide.title}</strong><p>{guide.detail}</p></div><ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {leadPost && <section className={styles.wrap + ' ' + styles.band} aria-labelledby="blog-heading">
        <div className={styles.sectionHeading}>
          <h2 id="blog-heading" className={styles.display}>Latest from the Chorono blog</h2>
          <Link className={styles.textAction} href="/blog">View all posts <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
        <Link className={styles.journalFeature} href={blogPath(leadPost)}>
          <Image src={leadPost.image} unoptimized={leadPost.image.startsWith('https://')} alt={leadPost.imageAlt} width={leadPost.imageWidth ?? 1200} height={leadPost.imageHeight ?? 675} sizes="(min-width: 900px) 55vw, 94vw" />
          <div><p className={styles.format}>{leadPost.category}</p><h3>{leadPost.headline}</h3><p>{leadPost.description}</p></div>
        </Link>
        <div className={styles.rows}>
          {latestPosts.map(post => (
            <Link key={post.slug} href={blogPath(post)}>
              <div><strong>{post.headline}</strong><p>{readingMinutes(post)} min read</p></div><ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>}

      <div className={styles.wrap + ' ' + styles.community}><CommunityPanel /></div>

      <section className={styles.final} aria-labelledby="final-title">
        <div className={styles.wrap}>
          <h2 id="final-title" className={styles.display}>Make the first move.</h2>
          <Link className={styles.finalAction} href={DOWNLOAD_PATH}>Get Chorono <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
      </section>
    </main>
  )
}
