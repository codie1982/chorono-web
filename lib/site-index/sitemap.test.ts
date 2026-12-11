import { documentationPages } from '@/lib/documentation/manifest'
import { exampleEditorial } from '@/lib/animation-library/example-editorial'
import { collectionIsIndexable, showcaseCollections, showcaseProjectHref, showcaseProjects } from '@/lib/animation-library/showcase'
import { existingSitemapEntries } from './existing'
import { renderGuides, renderGuidePath, renderPath } from '@/lib/render-guides'
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  sitemapTopics,
  serializeSitemap,
  publishedSitemapResponse,
  validateSitemapInventory,
} from "./sitemap";
import { siteRobots } from './robots'
import { GET as previewSitemap } from '@/app/sitemap-preview.xml/route'
import { contentPublicationMetadata, publicContentOrigin } from "./publication";

afterEach(() => vi.unstubAllEnvs());

const animationPageCount = 1 + showcaseCollections.filter(collectionIsIndexable).length
  + showcaseProjects.filter(project => project.kind !== 'concept').length;

describe("publication and topic sitemap contract", () => {
  it('includes the architecture hub and each article in its canonical sitemap', () => {
    const site = serializeSitemap('https://www.chorono.com', 'sitemap-site.xml')
    const blog = serializeSitemap('https://www.chorono.com', 'sitemap-blog.xml')
    expect(site).toContain('<loc>https://www.chorono.com' + renderPath + '</loc>')
    for (const guide of renderGuides) {
      expect(blog).toContain('<loc>https://www.chorono.com' + renderGuidePath(guide) + '</loc>')
    }
  })
  it('includes only the current published blog entries and their modification dates', () => {
    const site = 'https://www.chorono.com'
    const post = { slug: 'a-published-guide', published: '2026-12-01', modified: '2026-12-03' }
    const xml = serializeSitemap(site, 'sitemap-blog.xml', false, false, [post])
    expect(xml).toContain('<loc>' + site + '/blog/a-published-guide</loc>')
    expect(xml).toContain('<lastmod>2026-12-03</lastmod>')
    expect(serializeSitemap(site, 'sitemap-blog.xml')).not.toContain('/blog/a-published-guide')
  })
  it('uses the live published animation inventory for the production topic', () => {
    const origin = 'https://www.chorono.com'
    const xml = serializeSitemap(origin, 'sitemap-animations.xml', false, true, [], [
      '/animations', '/animations/style-animations/first-cms-sample',
    ])
    expect(xml).toContain(origin + '/animations/style-animations/first-cms-sample')
    expect(xml).not.toContain('/animations/one-bar-every-beat')
  })
  it('rejects duplicated, noncanonical and payload URLs before publishing XML', () => {
    for (const paths of [['/docs', '/docs'], ['/docs/'], ['/docs?query=x'], ['/docs#section'], ['//other.example/path'], ['/docs/../hidden'], ['/animations/example/download']]) {
      expect(() => validateSitemapInventory([{ file: 'sitemap-docs.xml', paths }])).toThrow()
    }
    expect(() => validateSitemapInventory([{ file: '../sitemap.xml', paths: ['/docs'] }])).toThrow()
    expect(() => validateSitemapInventory([{ file: 'sitemap-docs.xml', paths: ['/docs/releases/0.2.0'] }])).not.toThrow()
  })

  it('allows production docs/assets and lists only the canonical index in robots.txt', async () => {
    vi.stubEnv('VERCEL_ENV', 'production')
    expect(siteRobots()).toEqual({ rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: 'https://www.chorono.com/sitemap.xml' })
    expect(sitemapTopics.flatMap(topic => topic.paths).some(path => path.startsWith('/api/'))).toBe(false)
    expect((await previewSitemap(new Request('https://www.chorono.com/sitemap-preview.xml'))).status).toBe(404)
  })

  it('does not advertise preview deployments or expose their inspection XML for indexing', async () => {
    vi.stubEnv('VERCEL_ENV', 'preview')
    expect(siteRobots()).toEqual({ rules: { userAgent: '*', disallow: '/' } })
    const response = await previewSitemap(new Request('http://localhost:2011/sitemap-preview.xml'))
    expect(response.status).toBe(200)
    expect(response.headers.get('X-Robots-Tag')).toContain('noindex')
  })
  it("covers existing and migrated reviewed HTML routes exactly once without downloads or query URLs", () => {
    const paths = sitemapTopics.flatMap((topic) => topic.paths);
    expect(paths).toHaveLength(existingSitemapEntries.length + documentationPages.filter(page => page.availability !== 'coming-soon').length + animationPageCount);
    expect(paths).toContain('/animations/interactive-motion-crew');
    expect(new Set(paths).size).toBe(paths.length);
    expect(
      paths.every((path) => !path.includes("?") && (path === "/download" || !path.endsWith("/download"))),
    ).toBe(true);
    for (const topic of sitemapTopics) {
      expect(serializeSitemap("https://www.chorono.com", topic.file, true)).toContain(
        `<loc>https://www.chorono.com${topic.paths[0]}</loc>`,
      );
    }
    const index = serializeSitemap("https://www.chorono.com", "sitemap.xml", false, true)!;
    expect(index.match(/<sitemap>/g)).toHaveLength(sitemapTopics.length);
    expect(index).toContain("https://www.chorono.com/sitemap-animations.xml");
    const animationSitemap = serializeSitemap('https://www.chorono.com', 'sitemap-animations.xml', false, true)!;
    expect(animationSitemap).toContain('<loc>https://www.chorono.com/animations/one-bar-every-beat</loc>');
    expect(animationSitemap).not.toContain('/examples/one-bar-every-beat.mp4');
    expect(animationSitemap).not.toContain('/animations/style-animations/one-bar-every-beat');
    for (const path of ['/animations/style-animations', '/animations/style-animations/small-wins', '/animations/style-animations/live-from-studio-04', '/animations/games/valley-gate', '/animations/chorono-render', '/animations/skills']) {
      expect(animationSitemap).toContain(`<loc>https://www.chorono.com${path}</loc>`);
    }
    const previewSitemap = serializeSitemap('http://localhost:3000', 'sitemap-animations.xml', true)!;
    for (const path of ['/animations/2d-3d-compositing', '/animations/2d-3d-compositing/exploded-camera', '/animations/chorono-render/cobalt-optics']) {
      expect(animationSitemap).not.toContain(`<loc>https://www.chorono.com${path}</loc>`);
      expect(previewSitemap).toContain(`<loc>http://localhost:3000${path}</loc>`);
    }
    expect(serializeSitemap('https://www.chorono.com', 'sitemap-docs-start.xml', true)).not.toContain('lastmod')
    const previous = existingSitemapEntries.map(entry => new URL(entry.url).pathname)
    expect(sitemapTopics.filter(topic => !topic.unpublished).flatMap(topic => topic.paths).sort()).toEqual(previous.sort())
    expect(
      serializeSitemap("https://www.chorono.com", "missing.xml"),
    ).toBeNull();
  });

  it('adds video metadata only to editable animation watch pages in the published sitemap', () => {
    const published = serializeSitemap('https://www.chorono.com', 'sitemap-animations.xml', false, true)!
    const preview = serializeSitemap('http://localhost:3000', 'sitemap-animations.xml', true)!
    const projects = showcaseProjects.filter(project => project.kind === 'film' || project.kind === 'skill')
    expect(published).toContain('xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"')
    expect(published.match(/<video:video>/g)).toHaveLength(projects.length)
    expect(preview).not.toContain('video:video')
    for (const project of projects) {
      const marker = `<loc>https://www.chorono.com${showcaseProjectHref(project)}</loc>`
      const row = published.slice(published.indexOf(marker)).split('</url>')[0]
      expect(row).toContain('<video:content_loc>https://www.chorono.com/')
      expect(row).toContain(`<video:thumbnail_loc>https://www.chorono.com${project.cover.src}</video:thumbnail_loc>`)
      const seconds = project.kind === 'film' ? project.durationSeconds : project.example.durationSeconds
      expect(row).toContain(`<video:duration>${Math.round(seconds)}</video:duration>`)
    }
  })

  it('keeps example editorial and related links tied to real catalog pages', () => {
    const projects = showcaseProjects.filter(project => project.kind === 'film' || project.kind === 'skill')
    const slugs = projects.map(project => project.slug).sort()
    expect(Object.keys(exampleEditorial).sort()).toEqual(slugs)
    const topics = Object.values(exampleEditorial).map(content => content.topic)
    expect(new Set(topics).size).toBe(projects.length)
    for (const [slug, content] of Object.entries(exampleEditorial)) {
      expect(new Set(content.related).size).toBe(content.related.length)
      expect(content.related.every(related => related !== slug && slugs.includes(related))).toBe(true)
    }
  })

  it.each([undefined, "development", "preview"])("keeps docs/library noindex outside production (%s), even with legacy release flags", async (environment) => {
    vi.stubEnv("VERCEL_ENV", environment);
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("CHORONO_PUBLISH_CONTENT", "true");
    vi.stubEnv("CHORONO_CONTENT_ORIGIN", "https://www.chorono.com");
    expect(publicContentOrigin()).toBeNull();
    for (const path of sitemapTopics.filter(topic => topic.unpublished).flatMap(topic => topic.paths)) {
      expect(contentPublicationMetadata(path)).toMatchObject({
        robots: { index: false, follow: false },
        alternates: { canonical: `https://www.chorono.com${path}` },
      });
    }
    expect(publishedSitemapResponse().status).toBe(200)
    const index = await publishedSitemapResponse().text();
    expect(index.match(/<sitemap>/g)).toHaveLength(3);
    for (const topic of sitemapTopics) {
      expect(publishedSitemapResponse(topic.file).status).toBe(topic.unpublished ? 404 : 200);
      expect(index.includes(topic.file)).toBe(!topic.unpublished);
    }
    expect(
      serializeSitemap("http://127.0.0.1:2000", "sitemap.xml", true),
    ).toContain("sitemap-preview.xml?topic=sitemap-docs-start.xml");
  });

  it.each([undefined, "false"])("publishes every reviewed page and topic sitemap in production without a legacy opt-in (%s)", async (legacyFlag) => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("CHORONO_PUBLISH_CONTENT", legacyFlag);
    vi.stubEnv("CHORONO_CONTENT_ORIGIN", undefined);
    expect(publicContentOrigin()).toBe("https://www.chorono.com");
    const releasedPaths = sitemapTopics.filter(topic => topic.unpublished).flatMap(topic => topic.paths);
    expect(releasedPaths).toHaveLength(documentationPages.filter(page => page.availability !== 'coming-soon').length + animationPageCount);
    for (const path of releasedPaths) {
      expect(contentPublicationMetadata(path)).toMatchObject({
        robots: { index: true, follow: true },
        alternates: { canonical: `https://www.chorono.com${path}` },
      });
    }
    const index = await publishedSitemapResponse().text();
    expect(index.match(/<sitemap>/g)).toHaveLength(sitemapTopics.length);
    const urls: string[] = [];
    for (const topic of sitemapTopics) {
      expect(index).toContain(`<loc>https://www.chorono.com/${topic.file}</loc>`);
      const response = publishedSitemapResponse(topic.file);
      expect(response.status).toBe(200);
      urls.push(...[...((await response.text()).matchAll(/<loc>(.*?)<\/loc>/g))].map(match => match[1]));
    }
    expect(urls).toHaveLength(sitemapTopics.flatMap(topic => topic.paths).length);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.sort()).toEqual(sitemapTopics.flatMap(topic => topic.paths).map(path => `https://www.chorono.com${path}`).sort());
    expect(urls.every(url => !url.includes("?") && (new URL(url).pathname === "/download" || !new URL(url).pathname.endsWith("/download")))).toBe(true);
  });

  it("keeps the production canonical origin independent of legacy and deployment hostnames", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("CHORONO_CONTENT_ORIGIN", "https://preview.example/private");
    vi.stubEnv("VERCEL_URL", "preview.example");
    expect(publicContentOrigin()).toBe("https://www.chorono.com");
    expect(contentPublicationMetadata("/docs").alternates).toEqual({ canonical: "https://www.chorono.com/docs" });
  });
});
