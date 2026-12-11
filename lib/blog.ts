import type { Metadata } from 'next'
import { editorialSiteEntities, GUIDE_AUTHOR, pageMetadata, SITE_URL } from './site'
import { animationExampleEntities, type AnimationExampleId } from './animation-example'

export type ContentBlock =
  | { type: 'text'; text: string }
  | { type: 'code' | 'prompt'; text: string; label: string }
  | { type: 'list'; items: string[] }
  | { type: 'comparison-table'; rows: { tool: string; workflow: string; environment: string; output: string }[] }
  | { type: 'links'; items: { label: string; href: string }[] }
  | { type: 'screenshot'; src: string; alt: string; caption: string; width: number; height: number }
  | { type: 'animation-example'; exampleId?: AnimationExampleId }

export type BlogPost = {
  slug: string
  title: string
  headline: string
  description: string
  category: string
  published: string
  modified?: string
  image: string
  imageAlt: string
  imageWidth?: number
  imageHeight?: number
  intro: string
  /** Optional above-the-fold summary and fragment links for a guide with a working example. */
  quickStart?: {
    details: { label: string; text: string }[]
    links: { label: string; href: string }[]
  }
  sections: { id: string; heading: string; blocks: ContentBlock[] }[]
}

export const BLOG_TITLE = 'Animation with Claude & Codex | Chorono Blog'
export const BLOG_DESCRIPTION = 'Learn to make editable 2D animations with Claude Code and Codex. Follow local setup guides, connect Chorono through MCP and try practical animation prompts.'

export const blogPath = (post: Pick<BlogPost, 'slug'>) => `/blog/${post.slug}`
export function readingMinutes(post: BlogPost) {
  const text = post.sections.flatMap(section => section.blocks.flatMap(block => {
    if ('text' in block) return [block.text]
    if ('items' in block) return block.items.map(item => typeof item === 'string' ? item : item.label)
    if (block.type === 'comparison-table') return block.rows.flatMap(row => Object.values(row))
    return []
  })).join(' ')
  return Math.max(1, Math.ceil(text.split(/\s+/).length / 200))
}

export function blogPostMetadata(post: BlogPost): Metadata {
  const metadata = pageMetadata(post.title, post.description, blogPath(post), post)
  return { ...metadata, authors: [GUIDE_AUTHOR], openGraph: { ...metadata.openGraph, type: 'article', publishedTime: post.published, modifiedTime: post.modified ?? post.published, authors: [GUIDE_AUTHOR.name], section: post.category } }
}

/** Builds article entities and links each embedded example to its own downloadable source. */
export function blogStructuredData(post?: BlogPost, posts: readonly BlogPost[] = []) {
  const exampleIds = [...new Set(post?.sections.flatMap(section => section.blocks.flatMap(block => block.type === 'animation-example' ? [block.exampleId ?? 'ideas-in-motion'] : [])) ?? [])]
  const path = post ? blogPath(post) : '/blog'
  const url = `${SITE_URL}${path}`
  const blogUrl = `${SITE_URL}/blog`
  const imageId = post ? `${url}#article-image` : `${SITE_URL}/#sharing-image`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ...editorialSiteEntities(),
      { '@type': 'Blog', '@id': `${blogUrl}#blog`, url: blogUrl, name: 'Chorono Blog', description: BLOG_DESCRIPTION, inLanguage: 'en', publisher: { '@id': `${SITE_URL}/#team` }, isPartOf: { '@id': `${SITE_URL}/#website` } },
      { '@type': post ? 'WebPage' : 'CollectionPage', '@id': `${url}#webpage`, url, name: post?.title ?? BLOG_TITLE, description: post?.description ?? BLOG_DESCRIPTION, inLanguage: 'en', isPartOf: { '@id': `${SITE_URL}/#website` }, primaryImageOfPage: { '@id': imageId }, mainEntity: { '@id': post ? `${url}#article` : `${url}#posts` }, breadcrumb: { '@id': `${url}#breadcrumb` } },
      { '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Chorono', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: blogUrl },
        ...(post ? [{ '@type': 'ListItem', position: 3, name: post.headline, item: url }] : []),
      ] },
      ...(post ? [
        { '@type': 'ImageObject', '@id': imageId, url: new URL(post.image, SITE_URL).href, contentUrl: new URL(post.image, SITE_URL).href, width: post.imageWidth ?? 1200, height: post.imageHeight ?? 675, caption: post.imageAlt, encodingFormat: post.image.endsWith('.jpg') || post.image.endsWith('.jpeg') ? 'image/jpeg' : 'image/png' },
        { '@type': 'BlogPosting', '@id': `${url}#article`, url, headline: post.headline, description: post.description, image: { '@id': imageId }, author: { '@id': `${SITE_URL}/#team` }, publisher: { '@id': `${SITE_URL}/#team` }, datePublished: post.published, dateModified: post.modified ?? post.published, articleSection: post.sections.map(section => section.heading), inLanguage: 'en', isAccessibleForFree: true, mainEntityOfPage: { '@id': `${url}#webpage` }, isPartOf: { '@id': `${blogUrl}#blog` }, about: { '@id': `${SITE_URL}/#software` }, ...(exampleIds.length ? { hasPart: exampleIds.map(id => ({ '@id': `${SITE_URL}/examples/${id}#work` })) } : {}) },
      ] : [{ '@type': 'ItemList', '@id': `${url}#posts`, name: 'Animation setup and prompt guides', itemListElement: posts.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.headline, url: `${SITE_URL}${blogPath(item)}` })) }]),
      ...exampleIds.flatMap(id => animationExampleEntities(SITE_URL, id)),
    ],
  }
}
