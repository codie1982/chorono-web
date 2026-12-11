import type { BlogPost } from './blog'
import { apiV1 } from './chorono-api'

function read(path: string) {
  return fetch(new URL(path, apiV1), {
    cache: 'no-store', redirect: 'error',
  })
}

export async function getPublishedPosts(): Promise<BlogPost[]> {
  const response = await read('blog')
  if (!response.ok) throw new Error('Could not load published blog posts.')
  const { data } = await response.json()
  if (!Array.isArray(data?.posts)) throw new Error('Unexpected blog response.')
  return data.posts
}

export async function getPublishedPost(slug: string): Promise<BlogPost | null> {
  if (slug.length > 110 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null
  const response = await read('blog/' + encodeURIComponent(slug))
  if (response.status === 404) return null
  if (!response.ok) throw new Error('Could not load the blog post.')
  const { data } = await response.json()
  if (data?.post?.slug !== slug) throw new Error('Unexpected blog response.')
  return data.post
}
