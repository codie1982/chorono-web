import assert from 'node:assert/strict'

const origin = (process.argv[2] ?? 'http://127.0.0.1:3000').replace(/\/$/, '')
const canonicalOrigin = 'https://www.chorono.com'
const countdownId = 'new-year-countdown-2027'
const santaSlug = 'santa-claus-animation'
const santaExampleId = 'santa-sleigh-moon-crossing'
const christmasIdeasSlug = 'christmas-animation-ideas'
const christmasTreeId = 'christmas-tree-lighting'
const newYearCardSlug = 'animated-new-year-card'
const newYearCardId = 'animated-new-year-card-2027'
const holidayExamples = { [countdownId]: countdownId, [santaSlug]: santaExampleId, [christmasIdeasSlug]: christmasTreeId, [newYearCardSlug]: newYearCardId }
const blogSlugs = [newYearCardSlug, christmasIdeasSlug, santaSlug, countdownId, 'free-2d-animation-software', 'ai-animation-generator-manual-editing', 'codex-animation-preserve-manual-edits', 'make-animations-with-claude', 'make-animations-with-codex', 'animation-prompts-for-claude-and-codex', 'progress-bar-and-success-animation', 'heart-like-and-hamburger-menu-animation']
const blogImages = {
  [countdownId]: { src: `/examples/${countdownId}.png`, sizes: '1200x675' },
  [santaSlug]: { src: `/examples/${santaExampleId}.png`, sizes: '1200x675' },
  [christmasIdeasSlug]: { src: `/examples/${christmasTreeId}.png`, sizes: '1200x675' },
  [newYearCardSlug]: { src: `/examples/${newYearCardId}.png`, sizes: '1200x675' },
  'free-2d-animation-software': { src: '/examples/first-animation.png', sizes: '1280x720' },
  'ai-animation-generator-manual-editing': { src: '/examples/first-animation.png', sizes: '1280x720' },
  'codex-animation-preserve-manual-edits': { src: '/examples/codex-loading-loop.png', sizes: '1024x768' },
}
const useCases = {
  '/motion-graphics-software': { id: 'brief-to-motion', duration: 8000, layers: 18, tracks: 26 },
  '/text-animation': { id: 'make-it-clear', duration: 6000, layers: 7, tracks: 8 },
  '/kinetic-typography': { id: 'pause-then-move', duration: 8000, layers: 8, tracks: 10 },
}
const fundamentals = ['/keyframe-animation', '/animation-easing']
const publishedRenderPaths = [
  '/chorono-render',
  '/chorono-render/architectural-visualization',
  '/chorono-render/3d-architectural-walkthrough',
  '/chorono-render/pixel-streaming-hosting',
  '/chorono-render/real-estate-virtual-tour',
  '/chorono-render/cpu-vs-gpu-rendering',
]
const productModeTitles = {
  '/motion-graphics-software': 'Free Motion Graphics Software for 2D Projects | Chorono',
  '/3d-animation-software': '3D Animation & Modeling Software | Chorono',
  '/3d-rendering-software': '3D Rendering Software for Animation | Chorono',
  '/game-engine': 'Game Engine for 2D & 3D Games | Chorono',
}
const pages = ['/', '/getting-started', '/agent-skills', '/blog', ...blogSlugs.map(slug => `/blog/${slug}`), ...Object.keys(useCases), ...fundamentals]
const decode = value => value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'")
const attributes = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, name, value]) => [name, decode(value)]))

/** Match the editorial headings in articleSection. Shared dialogs and the
 * optional Getting started walkthrough sit alongside the written sections. */
function articleSectionHeadings(main, path) {
  const content = main.replace(/<dialog\b[^>]*>[\s\S]*?<\/dialog>/g, '')
  return [...content.matchAll(/<h2\b([^>]*)>(.*?)<\/h2>/gs)]
    .filter(([, attrs]) => path !== '/getting-started' || attributes(attrs).id !== 'getting-started-walkthrough-title')
    .map(([, , heading]) => decode(heading.replace(/<[^>]+>/g, '')))
}

async function fetchChecked(path, type) {
  const response = await fetch(`${origin}${path}`, { signal: AbortSignal.timeout(20000) })
  assert.equal(response.status, 200, `${path}: HTTP ${response.status}`)
  assert.match(response.headers.get('content-type') ?? '', type, `${path}: incorrect content type`)
  return response
}

/** Check shared landmarks and crawlable library discovery in server HTML.
 * Footer headings are navigation; articleSection must describe main content. */
function checkSiteShell(html, path) {
  assert.equal([...html.matchAll(/<header\b[^>]*data-site-header\b/g)].length, 1, `${path}: one shared header`)
  assert.equal([...html.matchAll(/<main\b/g)].length, 1, `${path}: one main landmark`)
  const navigation = html.match(/<nav\b[^>]*aria-label="Main navigation"[^>]*>(.*?)<\/nav>/s)?.[1] ?? ''
  const primaryLinks = [['/animations', 'Animations'], ['/docs', 'Docs']]
  const expectedLinks = path === '/' ? primaryLinks : [...primaryLinks, ['/download', 'Download'], ['/agent-skills', 'Agent Skills']]
  for (const [target, label] of expectedLinks) {
    assert.ok(new RegExp(`<a\\b[^>]*href="${target}"[^>]*>${label}</a>`).test(navigation), `${path}: missing ${label} in the main navigation`)
  }
  if (path === '/') {
    const mobileNavigation = html.match(/<nav\b[^>]*aria-label="Mobile navigation"[^>]*>(.*?)<\/nav>/s)?.[1] ?? ''
    for (const menu of [navigation, mobileNavigation]) {
      const targets = [...menu.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(([, href]) => href)
      assert.deepEqual(targets, primaryLinks.map(([href]) => href), 'Homepage menu contains only the primary links')
    }
  }
  const footers = [...html.matchAll(/<footer\b[^>]*data-site-footer\b[^>]*>(.*?)<\/footer>/gs)]
  assert.equal(footers.length, 1, `${path}: one shared footer`)
  assert.ok(footers[0][1].includes('id="footer-animation-library"'), `${path}: dedicated animation library section`)
  assert.ok(footers[0][1].includes('href="/animations"'), `${path}: canonical library link in footer`)
}

for (const path of pages) {
  const html = await (await fetchChecked(path, /text\/html/)).text()
  checkSiteShell(html, path)
  if (path === '/') {
    const main = html.match(/<main\b[^>]*>(.*?)<\/main>/s)?.[1] ?? ''
    for (const target of ['/download', '/download?start=windows', '/animations', '/agent-skills', '/docs']) assert.ok(main.includes(`href="${target}"`), `Homepage main content links to ${target}`)
    assert.ok(main.includes('href="/blog/make-animations-with-codex"'), 'Homepage links to the Codex guide')
    const products = main.match(/<section\b[^>]*id="product-modes"[^>]*>(.*?)<\/section>/s)?.[1] ?? ''
    const headingText = markup => decode(markup.replace(/<[^>]+>/g, '')).trim()
    assert.equal(headingText(main.match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1] ?? ''), '2D and 3D animation on your desktop.')
    assert.equal(decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? ''), 'Chorono | Desktop Animation Editor for 2D & 3D')
    const productHeadings = new Map([
      ['/3d-rendering-software', '3D rendering software'],
      ['/motion-graphics-software', 'Motion graphics software'],
      ['/3d-animation-software', '3D modeling software'],
      ['/game-engine', 'Game engine'],
    ])
    const productHeadingHtml = [...products.matchAll(/<h2\b[^>]*>(.*?)<\/h2>/gs)].map(match => match[1])
    assert.equal(productHeadingHtml.length, productHeadings.size, 'One crawlable Hero heading per mode')
    for (const [target, heading] of productHeadings) {
      const expectedHeading = productHeadingHtml.find(markup => markup.includes(`href="${target}"`))
      assert.equal(headingText(expectedHeading ?? ''), heading, `The homepage Hero heading links to ${target}`)
      assert.ok(!html.replace(products, '').includes(`href="${target}"`), `The homepage Hero owns the link to ${target}`)
    }
    const header = html.match(/<header\b[^>]*data-site-header[^>]*>(.*?)<\/header>/s)?.[1] ?? ''
    assert.ok(/<a\b(?=[^>]*aria-label="Install the free editor")(?=[^>]*href="\/download\?start=windows")/.test(header), 'Editor install link stays in the homepage header')
    assert.ok(/<a\b(?=[^>]*id="runtime")(?=[^>]*href="\/docs\/runtime")/.test(html), 'Existing runtime fragment resolves to the footer docs link')
    assert.ok(!/<(?:pre|code)\b/.test(main), 'The homepage contains no code samples')
    let previousSection = -1
    for (const section of ['intro-title', 'showcase', 'renders', 'films', 'workflow', 'platform', 'blog-heading', 'final-title']) {
      const position = main.indexOf(`id="${section}"`)
      assert.ok(position > previousSection, `The homepage includes ${section} in the studio layout order`)
      previousSection = position
    }
    const previewNavigation = [...main.matchAll(/href="(\/new-home[^"]*)"/g)]
      .map(([, href]) => href).filter(href => !href.startsWith('/new-home/studio/'))
    assert.deepEqual(previewNavigation, [], 'Homepage navigation uses public routes')
  }
  const metas = [...html.matchAll(/<meta\b[^>]*>/g)].map(([tag]) => attributes(tag))
  const links = [...html.matchAll(/<link\b[^>]*>/g)].map(([tag]) => attributes(tag))
  const expected = new URL(path, canonicalOrigin).href
  const isPost = path.startsWith('/blog/')
  const isHub = path === '/blog'
  const guideImage = fundamentals.includes(path) ? '/examples/ideas-in-motion.png' : useCases[path] ? `/examples/${useCases[path].id}.png` : path === '/' || isHub ? '/opengraph-image.png' : isPost ? (blogImages[path.slice('/blog/'.length)]?.src ?? `${path}.png`) : `/guides${path}.png`
  assert.equal(new URL(links.find(link => link.rel === 'canonical')?.href).href, expected, `${path}: canonical`)
  assert.equal(new URL(metas.find(meta => meta.property === 'og:url')?.content).href, expected, `${path}: Open Graph URL`)
  assert.equal(metas.find(meta => meta.property === 'og:image')?.content, `${canonicalOrigin}${guideImage}`)
  assert.equal(metas.find(meta => meta.name === 'twitter:image')?.content, `${canonicalOrigin}${guideImage}`)
  assert.ok(metas.find(meta => meta.name === 'description')?.content.length > 80, `${path}: description`)
  assert.ok(!metas.some(meta => meta.name === 'robots' && meta.content.includes('noindex')), `${path}: unexpectedly noindex`)
  assert.equal([...html.matchAll(/<h1\b/g)].length, 1, `${path}: expected one main heading`)
  assert.ok(links.some(link => link.rel === 'icon' && link.href.startsWith('/favicon.ico')), `${path}: ICO link`)
  assert.ok(links.some(link => link.rel === 'icon' && link.href === '/icon.svg'), `${path}: SVG link`)
  assert.ok(links.some(link => link.rel === 'apple-touch-icon'), `${path}: Apple icon link`)
  assert.ok(links.some(link => link.rel === 'manifest'), `${path}: manifest link`)
  const scripts = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
  assert.equal(scripts.length, 1, `${path}: expected one page-specific JSON-LD graph`)
  const schema = JSON.parse(scripts[0][1])
  assert.equal(schema['@context'], 'https://schema.org')
  assert.ok(schema['@graph'].some(item => item['@type'] === 'WebSite'))
  assert.ok(schema['@graph'].some(item => item['@type'] === 'SoftwareApplication'))
  const entities = new Map(schema['@graph'].map(item => [item['@id'], item]))
  assert.equal(entities.size, schema['@graph'].length, `${path}: duplicate entity IDs`)
  function checkReferences(value) {
    if (!value || typeof value !== 'object') return
    if (value['@id']) assert.ok(entities.has(value['@id']), `${path}: unresolved entity ${value['@id']}`)
    for (const child of Object.values(value)) {
      if (Array.isArray(child)) child.forEach(checkReferences)
      else checkReferences(child)
    }
  }
  schema['@graph'].forEach(checkReferences)
  if (path === '/blog/progress-bar-and-success-animation') {
    const article = entities.get(`${expected}#article`)
    assert.deepEqual(article.hasPart.map(part => part['@id']), ['progress-bar', 'success-confirmation'].map(id => `${canonicalOrigin}/examples/${id}#work`))
    for (const id of ['progress-bar', 'success-confirmation']) {
      assert.ok(html.includes(`href="/examples/${id}.chorono.json"`) && html.includes(`download="${id}.chorono.json"`))
      assert.ok(html.includes(`src="/examples/${id}.png"`))
    }
    for (const label of ['Creation prompt · progress bar animation', 'Revision prompt · slower progress', 'Creation prompt · success checkmark animation', 'Revision prompt · a quieter confirmation']) assert.ok(html.includes(label))
    assert.ok(html.includes('November 8, 2026'), 'New guide must show its actual publication date')
  }
  if (path === '/blog/heart-like-and-hamburger-menu-animation') {
    const ids = ['heart-like', 'hamburger-menu']
    assert.deepEqual(entities.get(`${expected}#article`).hasPart.map(part => part['@id']), ids.map(id => `${canonicalOrigin}/examples/${id}#work`))
    for (const id of ids) {
      assert.ok(html.includes(`download="${id}.chorono.json"`))
      const response = await fetchChecked(`/examples/${id}.chorono.json`, /application\/json/)
      const bytes = await response.arrayBuffer()
      const project = JSON.parse(new TextDecoder().decode(bytes))
      assert.equal(entities.get(`${canonicalOrigin}/examples/${id}.chorono.json#download`).contentSize, `${bytes.byteLength} bytes`)
      assert.equal(project.stateMachines.length, 1)
      assert.equal(project.stateMachines[0].states.length, 2)
      assert.equal(project.stateMachines[0].transitions.length, 2)
      assert.ok(project.triggers.some(trigger => trigger.event.type === 'click'))
      assert.ok(!JSON.stringify(project).includes('blob:'))
    }
    assert.ok(html.includes('aria-pressed="false"') && html.includes('aria-expanded="false"'))
    for (const label of ['Creation prompt · interactive heart', 'Revision prompt · a quieter heart', 'Creation prompt · interactive hamburger', 'Revision prompt · compact menu']) assert.ok(html.includes(label))
  }
  const editor = entities.get(`${canonicalOrigin}/#software`)
  const runtime = entities.get(`${canonicalOrigin}/#runtime`)
  assert.ok(editor, 'Editor entity must exist')
  const webpage = entities.get(`${expected}#webpage`)
  assert.equal(webpage?.url, expected, `${path}: page-specific URL`)
  assert.equal(webpage.description, metas.find(meta => meta.name === 'description')?.content)
  assert.equal(entities.get(webpage.isPartOf['@id'])['@type'], 'WebSite')
  if (path === '/') {
    assert.ok(runtime && editor['@id'] !== runtime['@id'], 'Editor and runtime must remain distinct entities')
    assert.equal(runtime.name, '@chorono/runtime')
    assert.equal(runtime.installUrl, 'https://www.npmjs.com/package/@chorono/runtime')
    assert.ok(runtime.sameAs.includes('https://github.com/codie1982/chorono-runtime'))
    assert.equal(entities.get(webpage.mainEntity['@id'])['@type'], 'SoftwareApplication')
    assert.ok(!schema['@graph'].some(item => item['@type'] === 'TechArticle'))
    assert.ok(html.includes('id="team"'), 'Author profile anchor must exist')
    for (const topic of Object.keys(useCases)) assert.ok(html.includes(`href="${topic}"`), `Homepage must expose ${topic}`)
    for (const topic of fundamentals) assert.ok(html.includes(`href="${topic}"`), `Homepage must expose ${topic}`)
  } else if (isHub) {
    assert.equal(webpage['@type'], 'CollectionPage')
    assert.equal(runtime, undefined)
    const index = entities.get(webpage.mainEntity['@id'])
    assert.equal(index['@type'], 'ItemList')
    assert.equal(index.itemListElement.length, blogSlugs.length)
    assert.ok(!schema['@graph'].some(item => item['@type'] === 'BlogPosting'), 'Hub must describe its collection')
    for (const slug of blogSlugs) assert.ok(html.includes(`href="/blog/${slug}"`), `Hub must link to ${slug}`)
  } else {
    assert.equal(runtime, undefined, 'Runtime is identified from the homepage')
    const article = entities.get(webpage.mainEntity['@id'])
    assert.equal(article['@type'], isPost ? 'BlogPosting' : 'TechArticle')
    assert.equal(article.headline, decode(html.match(/<h1\b[^>]*>(.*?)<\/h1>/s)[1].replace(/<[^>]+>/g, '')))
    const main = html.match(/<main\b[^>]*>(.*?)<\/main>/s)[1]
    assert.deepEqual(article.articleSection, articleSectionHeadings(main, path), `${path}: structured data matches article headings`)
    if (isPost) {
      const holidayExample = holidayExamples[path.slice('/blog/'.length)]
      if (holidayExample) {
        assert.match(article.datePublished, /^2026-12-05T\d{2}:\d{2}:\d{2}Z$/)
        assert.deepEqual(article.hasPart, [{ '@id': `${canonicalOrigin}/examples/${holidayExample}#work` }])
        assert.ok(html.includes(`download="${holidayExample}.chorono.json"`), `${path}: guide offers the editable project`)
      } else {
        assert.match(article.datePublished, blogImages[path.slice('/blog/'.length)] ? /^2026-11-19T\d{2}:\d{2}:\d{2}Z$/ : ['/blog/progress-bar-and-success-animation', '/blog/heart-like-and-hamburger-menu-animation'].includes(path) ? /^2026-11-08T\d{2}:\d{2}:\d{2}Z$/ : /^2026-11-04T\d{2}:\d{2}:\d{2}Z$/)
      }
      assert.ok(Number.isFinite(Date.parse(article.datePublished)), 'Publication timestamp must be valid')
      assert.ok(Number.isFinite(Date.parse(article.dateModified)) && Date.parse(article.dateModified) >= Date.parse(article.datePublished), 'Modification date must follow publication')
      if (article.dateModified !== article.datePublished) assert.ok(html.includes(`dateTime="${article.dateModified}"`) || html.includes(`datetime="${article.dateModified}"`), 'Updated date must be visible')
      assert.ok(html.includes(`<time dateTime="${article.datePublished}">`) || html.includes(`<time datetime="${article.datePublished}">`), `${path}: visible publication date`)
      assert.equal(metas.find(meta => meta.property === 'og:type')?.content, 'article')
      assert.equal(entities.get(article.isPartOf['@id'])['@type'], 'Blog')
      assert.ok(html.includes('aria-label="In this article"'))
      for (const slug of blogSlugs) if (path !== `/blog/${slug}`) assert.ok(html.includes(`href="/blog/${slug}"`), `${path}: related article ${slug}`)
    } else assert.ok(article.dependencies.length > 20)
    const author = entities.get(article.author['@id'])
    assert.equal(author['@type'], 'Organization')
    assert.equal(author.name, 'Chorono ekibi')
    assert.equal(author.url, `${canonicalOrigin}/#team`)
    assert.ok(html.includes('rel="author"') && html.includes('Chorono ekibi'), 'Verified author must be visible')
    assert.equal(entities.get(article.image['@id']).url, `${canonicalOrigin}${guideImage}`)
    if (path === '/getting-started' && main.includes('aria-labelledby="getting-started-walkthrough-title"')) {
      assert.ok(main.includes('id="getting-started-walkthrough-title"'), 'Getting started walkthrough needs a heading')
      for (const id of ['install-editor', 'connect-editor', 'first-edit', 'save-project']) {
        assert.ok(main.includes(`href="#${id}"`) && main.includes(`id="${id}"`), `Getting started walkthrough must link to #${id}`)
      }
    } else {
      assert.ok(html.includes(`src="${guideImage}"`), `${path}: article image must be visible`)
    }
    assert.equal(article.mainEntityOfPage['@id'], webpage['@id'])
    const breadcrumb = entities.get(webpage.breadcrumb['@id'])
    assert.equal(breadcrumb['@type'], 'BreadcrumbList')
    assert.deepEqual(breadcrumb.itemListElement.map(item => item.position), isPost ? [1, 2, 3] : [1, 2])
    assert.equal(breadcrumb.itemListElement.at(-1).item, expected)
    assert.ok(html.includes('aria-label="Breadcrumb"'), `${path}: breadcrumb must be visible`)
    if (path === '/agent-skills' || path === '/blog/make-animations-with-claude' || path === '/blog/make-animations-with-codex' || useCases[path] || fundamentals.includes(path)) {
      const exampleId = path === '/blog/make-animations-with-codex' ? 'codex-loading-loop' : useCases[path]?.id ?? 'ideas-in-motion'
      const example = entities.get((Array.isArray(article.hasPart) ? article.hasPart[0] : article.hasPart)?.['@id'])
      assert.equal(example?.['@type'], 'CreativeWork')
      const project = entities.get(example.encoding['@id'])
      assert.equal(project.encodingFormat, 'application/json')
      assert.equal(project.contentUrl, `${canonicalOrigin}/examples/${exampleId}.chorono.json`)
      assert.ok(html.includes(`href="/examples/${exampleId}.chorono.json"`) && html.includes(`download="${exampleId}.chorono.json"`), 'Editable project must be downloadable without JavaScript')
      assert.ok(html.includes(`src="/examples/${exampleId}.png"`) && html.includes('aria-label="Play animation"'), 'Example must have a visible poster and explicit playback control')
      if (path === '/blog/make-animations-with-codex') {
        const lead = main.match(/<header\b[^>]*journal-article-lead[^>]*>(.*?)<\/header>/s)?.[1] ?? ''
        assert.ok(lead.includes('aria-label="Play animation"') && lead.includes(`download="${exampleId}.chorono.json"`), 'Codex example and download must be available in the article lead')
        assert.equal([...main.matchAll(/id="animation-example"/g)].length, 1, 'Codex example preserves one fragment target')
        assert.equal([...main.matchAll(/download="codex-loading-loop\.chorono\.json"/g)].length, 1, 'Codex project download is rendered once')
      }
      assert.ok(!schema['@graph'].some(item => item['@type'] === 'VideoObject'), 'Canvas playback must not claim a video file')
      if (useCases[path]) {
        assert.ok(Number.isFinite(Date.parse(article.datePublished)), 'Example article needs a valid publication time')
        assert.ok(html.includes(`dateTime="${article.datePublished}"`) || html.includes(`datetime="${article.datePublished}"`), 'Publication date must be visible')
        assert.ok(Number.isFinite(Date.parse(article.dateModified)) && Date.parse(article.dateModified) >= Date.parse(article.datePublished), 'Editorial update must follow publication')
        assert.ok(html.includes(`dateTime="${article.dateModified}"`) || html.includes(`datetime="${article.dateModified}"`), 'Editorial update must match the visible date')
        assert.ok(html.includes('aria-label="Inspect animation moments"'), 'Case study needs inspectable timing cues')
        for (const topic of Object.keys(useCases)) assert.ok(html.includes(`href="${topic}"`), 'Related topic navigation must be available without JavaScript')
        const contents = html.match(/<nav\b[^>]*aria-label="On this page"[^>]*>(.*?)<\/nav>/s)
        if (contents) {
          const sectionIds = [...contents[1].matchAll(/href="#([^"]+)"/g)].map(match => match[1])
          assert.equal(sectionIds.length, article.articleSection.length, 'Contents must cover the article sections')
          for (const id of sectionIds) assert.ok(html.includes(`id="${id}"`), `Contents target #${id} must exist`)
        }
      }
    }
  }
  assert.ok(!JSON.stringify(schema).includes('aggregateRating'), 'Do not invent reviews')
  for (const target of ['/getting-started', '/agent-skills', '/blog']) {
    assert.ok(html.includes(`href="${target}"`), `${path}: missing guide navigation ${target}`)
  }
  console.log(`PASS ${path}: metadata, canonical, JSON-LD, heading, icons and navigation`)
}

const robots = await (await fetchChecked('/robots.txt', /text\/plain/)).text()
assert.match(robots, /^Allow: \/$/m)
assert.match(robots, /^Disallow: \/api\/$/m)
assert.ok(robots.includes(`Sitemap: ${canonicalOrigin}/sitemap.xml`))
assert.ok(!/^Disallow: \/$/m.test(robots), 'Public pages must remain crawlable')

const xml = await (await fetchChecked('/sitemap.xml', /(?:application|text)\/xml/)).text()
assert.ok(xml.includes('http://www.sitemaps.org/schemas/sitemap/0.9'))
const sitemapFiles = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => new URL(match[1]))
assert.ok(xml.includes('<sitemapindex'), 'Root sitemap must be an index')
const publicUrls = []
for (const file of sitemapFiles) {
  assert.equal(file.origin, canonicalOrigin)
  assert.match(file.pathname, /^\/sitemap-[a-z-]+\.xml$/)
  const child = await (await fetchChecked(file.pathname, /(?:application|text)\/xml/)).text()
  publicUrls.push(...[...child.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]))
}
assert.equal(new Set(publicUrls).size, publicUrls.length, 'Each public HTML URL occurs once')
assert.ok(!publicUrls.includes(canonicalOrigin + '/desktop'), 'The redirect is excluded from the sitemap')
for (const [path, title] of Object.entries(productModeTitles)) {
  const response = await fetchChecked(path, /text\/html/)
  const html = await response.text()
  const location = new URL(path, canonicalOrigin).href
  const links = [...html.matchAll(/<link\b[^>]*>/g)].map(([tag]) => attributes(tag))
  const robots = [...html.matchAll(/<meta\b[^>]*>/g)].map(([tag]) => attributes(tag)).find(meta => meta.name === 'robots')
  assert.equal(decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? ''), title, `${path}: product title`)
  assert.equal(links.find(link => link.rel === 'canonical')?.href, location, `${path}: product canonical`)
  assert.ok(!robots?.content.includes('noindex') && !response.headers.get('x-robots-tag')?.includes('noindex'), `${path}: product is eligible for indexing`)
  assert.ok(publicUrls.includes(location), `${path}: product is listed in the sitemap`)
  const navigator = html.match(/<nav\b[^>]*aria-label="Creative disciplines"[^>]*>(.*?)<\/nav>/s)?.[1] ?? ''
  const modeLinks = [...navigator.matchAll(/<a\b[^>]*>/g)].map(([tag]) => attributes(tag))
  assert.deepEqual(modeLinks.map(link => link.href).sort(), Object.keys(productModeTitles).sort(), `${path}: all four product links`)
  assert.deepEqual(modeLinks.filter(link => link['aria-current'] === 'page').map(link => link.href), [path], `${path}: current product link`)
}
const legacyDownload = await fetch(origin + '/desktop?ref=legacy', {
  redirect: 'manual',
  signal: AbortSignal.timeout(20000),
})
assert.equal(legacyDownload.status, 308)
assert.equal(new URL(legacyDownload.headers.get('location'), origin).href, origin + '/download?ref=legacy')
const downloadPage = await (await fetchChecked('/download', /text\/html/)).text()
assert.ok(downloadPage.includes(`rel="canonical" href="${canonicalOrigin}/download"`))
await fetchChecked('/download/opengraph-image', /image\/png/)
const existingUrls = [...pages, '/download', ...Object.keys(productModeTitles), ...publishedRenderPaths].map(path => new URL(path, canonicalOrigin).href)
assert.ok(existingUrls.every(url => publicUrls.includes(url)), 'Existing public URL coverage must survive the feature release')
const addedUrls = publicUrls.filter(url => !existingUrls.includes(url))
const featureReleased = sitemapFiles.some(file => file.pathname === '/sitemap-docs-start.xml')
if (featureReleased) {
  assert.equal(addedUrls.filter(url => new URL(url).pathname.startsWith('/docs')).length, 98, 'The documentation inventory includes the v0.6.0 guides')
  for (const path of ['/docs/editor/3d', '/docs/editor/3d/helpers', '/docs/editor/3d/simulation', '/docs/releases/0.6.0']) {
    assert.ok(publicUrls.includes(`${canonicalOrigin}${path}`), `${path}: missing from the release sitemap`)
  }
  const candidateNotesPath = '/docs/releases/0.5.0'
  assert.ok(!publicUrls.includes(new URL(candidateNotesPath, canonicalOrigin).href), 'The release candidate notes stay outside the public sitemap')
  const candidateNotes = await (await fetchChecked(candidateNotesPath, /text\/html/)).text()
  assert.match(candidateNotes, /<meta[^>]*name="robots"[^>]*content="[^"]*noindex/, 'Release candidate notes remain readable and noindex')
  const library = await (await fetchChecked('/animations', /text\/html/)).text()
  for (const path of ['style-animations', 'interactive-web', 'long-form', 'games', 'freeform', 'skills', 'chorono-render', 'style-animations/small-wins', 'style-animations/live-from-studio-04', 'style-animations/night-service', 'style-animations/word-in-balance', 'style-animations/price-of-the-everyday', 'one-bar-every-beat', 'three-dot-loading', 'editable-title-card', 'interactive-motion-crew']) {
    assert.ok(publicUrls.includes(`${canonicalOrigin}/animations/${path}`), `/animations/${path}: missing sitemap entry`)
    assert.ok(library.includes(`href="/animations/${path}"`), `/animations/${path}: missing library link`)
  }
  assert.ok(!publicUrls.some(url => new URL(url).pathname.startsWith('/animations/2d-3d-compositing')), 'Image-only compositing concepts stay out of the public sitemap')
} else {
  assert.equal(addedUrls.length, 0, 'Unreleased docs/library pages stay out of the public sitemap')
}
for (const url of [...publishedRenderPaths.map(path => new URL(path, canonicalOrigin).href), ...addedUrls]) {
  const location = new URL(url)
  assert.equal(location.origin, canonicalOrigin)
  assert.ok(location.pathname.startsWith('/docs') || location.pathname.startsWith('/animations') || publishedRenderPaths.includes(location.pathname))
  assert.ok(!location.search && !location.pathname.endsWith('/download'))
  const html = await (await fetchChecked(location.pathname, /text\/html/)).text()
  checkSiteShell(html, location.pathname)
  const links = [...html.matchAll(/<link\b[^>]*>/g)].map(([tag]) => attributes(tag))
  assert.equal(links.find(link => link.rel === 'canonical')?.href, url)
  const noindex = /<meta[^>]*name="robots"[^>]*content="[^"]*noindex/.test(html)
  const expectsNoindex = !featureReleased && publishedRenderPaths.includes(location.pathname)
  assert.equal(noindex, expectsNoindex, `${url}: robots must match the public content environment`)
}
console.log('PASS robots.txt and sitemap.xml: public pages only, correct origin and content types')

for (const expected of [{ id: newYearCardId, duration: 7200, layers: 102, tracks: 98 }, { id: christmasTreeId, duration: 7200, layers: 270, tracks: 141 }, { id: santaExampleId, duration: 8000, layers: 274, tracks: 130 }, { id: countdownId, duration: 12800, layers: 123, tracks: 238 }, { id: 'ideas-in-motion', duration: 6000, layers: 7, tracks: 9 }, ...Object.values(useCases), { id: 'progress-bar', duration: 6000, layers: 5, tracks: 3 }, { id: 'success-confirmation', duration: 4000, layers: 5, tracks: 6 }, { id: 'codex-loading-loop', duration: 4000, layers: 4, tracks: 3, width: 1024, height: 768 }]) {
const projectResponse = await fetchChecked(`/examples/${expected.id}.chorono.json`, /application\/json/)
const project = await projectResponse.json()
const exported = await (await fetchChecked(`/examples/${expected.id}.runtime.json`, /application\/json/)).json()
assert.deepEqual(exported.warnings, [], 'Runtime export must have no unresolved diagnostics')
assert.equal(project.composition.width, expected.width ?? 1200)
assert.equal(project.composition.height, expected.height ?? 675)
assert.equal(project.composition.durationMs, expected.duration)
assert.equal(project.layers.length, expected.layers)
assert.equal(project.timelines.length, 1)
assert.equal(project.timelines[0].tracks.length, expected.tracks)
assert.deepEqual(exported.runtime.composition, project.composition)
assert.deepEqual(exported.runtime.timelines, project.timelines, 'Preview must play the downloadable project timeline')
const layerIds = new Set(project.layers.map(layer => layer.id))
assert.equal(layerIds.size, project.layers.length, 'Editable layers must have unique IDs')
assert.ok(project.layers.every(layer => layer.name?.length > 3), 'Editable layers need meaningful names')
for (const track of project.timelines[0].tracks) {
  assert.ok(layerIds.has(track.target.split('.')[1]), 'Every animation track must target an existing editable layer')
  assert.ok(track.keyframes.every((key, index, all) => key.timeMs >= 0 && key.timeMs <= expected.duration && (!index || key.timeMs >= all[index - 1].timeMs)), 'Keyframes must remain within the scene and in order')
}
if (expected.id === countdownId) {
  assert.equal(project.composition.frameRate, 30)
  assert.equal(project.timelines[0].loop, false)
  const opacity = name => {
    const layer = project.layers.find(layer => layer.name === name)
    return project.timelines[0].tracks.find(track => track.target === `layers.${layer.id}.opacity`).keyframes
  }
  for (let second = 0; second < 10; second++) {
    const keys = opacity(`Countdown / Number ${10 - second}`)
    assert.deepEqual(keys.slice(-2).map(key => [key.timeMs, key.value]), [[second * 1000, 1], [(second + 1) * 1000, 0]])
  }
  assert.equal(opacity('Finale / Editable year').find(key => key.value > 0).timeMs, 10000)
}
if (expected.id === santaExampleId) {
  assert.equal(project.composition.frameRate, 30)
  assert.equal(project.timelines[0].loop, false)
  const team = project.layers.find(layer => layer.name === 'Santa sleigh')
  const travel = project.timelines[0].tracks.find(track => track.target === `layers.${team.id}.transform.x`).keyframes
  assert.ok(travel[0].value <= -350 && travel.at(-1).value > project.composition.width, 'The sleigh starts and ends off canvas')
  assert.ok(travel.every((key, index) => index === 0 || key.value > travel[index - 1].value), 'The sleigh follows a continuous left-to-right flight')
  assert.equal(project.layers.find(layer => layer.name === 'Reindeer / Flight pose').parentId, team.id)
  const roofIndex = project.layers.findIndex(layer => layer.name === 'Foreground / Tall chalet / Solid gable')
  assert.ok(roofIndex > project.layers.indexOf(team), 'The chalet gable renders in front of the sleigh')
  const greeting = project.layers.filter(layer => ['Greeting / Merry', 'Greeting / Christmas'].includes(layer.name))
  assert.deepEqual(greeting.map(layer => layer.text.value), ['Merry', 'Christmas'])
  for (const line of greeting) {
    const fade = project.timelines[0].tracks.find(track => track.target === `layers.${line.id}.opacity`).keyframes
    assert.ok(project.layers.indexOf(line) < project.layers.indexOf(team), 'The greeting sits behind the sleigh')
    assert.ok(fade.at(-2).timeMs > 4170 && fade.at(-1).value === 1, 'The greeting appears after the moon crossing')
  }
}
if (expected.id === christmasTreeId) {
  assert.equal(project.composition.frameRate, 30)
  assert.equal(project.timelines[0].loop, false)
  const opacityKeys = id => project.timelines[0].tracks.find(track => track.target === `layers.${id}.opacity`).keyframes
  let lastLit = 0
  for (const [row, bulbs, start] of [['Lower', 9, 760], ['Middle', 8, 2050], ['Upper', 6, 3330]]) {
    const lights = project.layers.filter(layer => layer.name.startsWith(`${row} light `) && layer.name.endsWith(' / Lit bulb'))
    assert.equal(lights.length, bulbs)
    const switches = lights.map(layer => opacityKeys(layer.id))
    assert.equal(switches[0][1].timeMs, start)
    for (const keys of switches) {
      assert.deepEqual(keys.map(key => key.value), [0, 0, 1])
      assert.ok(keys[1].timeMs > lastLit, 'Each bulb switches on after the previous bulb')
      lastLit = keys[1].timeMs
    }
  }
  const star = project.layers.find(layer => layer.name === 'Star / Lit gold face')
  assert.equal(opacityKeys(star.id)[1].timeMs, 4540)
  assert.ok(opacityKeys(star.id)[1].timeMs > lastLit, 'The star turns on after the final bulb')
}
if (expected.id === newYearCardId) {
  assert.equal(project.timelines[0].loop, false)
  const [open, card, pocket, closed] = ['Envelope / Open flap', 'Card / Editable greeting', 'Envelope / Foreground pocket', 'Envelope / Closed flap and wax seal'].map(name => project.layers.find(layer => layer.name === name))
  const order = [open, card, pocket, closed].map(layer => project.layers.indexOf(layer))
  assert.ok(order[0] < order[1] && order[1] < order[2] && order[2] < order[3], 'The pocket covers the rising card and the flaps stay on their proper sides')
  const keys = (layer, path) => project.timelines[0].tracks.find(track => track.target === `layers.${layer.id}.${path}`).keyframes
  assert.deepEqual(keys(closed, 'opacity').map(key => [key.timeMs, key.value]), [[0, 1], [1360, 0]])
  assert.deepEqual(keys(open, 'opacity').map(key => [key.timeMs, key.value]), [[0, 0], [1360, 1]])
  const lift = keys(card, 'transform.y')
  assert.ok(lift[1].timeMs > 1360 && lift.at(-1).value < lift[0].value, 'The card rises after the flap starts to open')
  const message = project.layers.filter(layer => layer.parentId === card.id && layer.type === 'text')
  assert.deepEqual(message.map(layer => layer.text.value), ['Happy New Year', '2027'])
}
if (expected.id === 'progress-bar') {
  const fill = project.layers.find(layer => layer.name === 'Progress fill')
  const track = project.timelines[0].tracks.find(track => track.target === `layers.${fill.id}.transform.scaleX`)
  assert.equal(fill.transform.anchorX, 0, 'Fill must grow from the left edge')
  assert.equal(track.keyframes[0].value, 0)
  assert.equal(track.keyframes.at(-1).value, 1)
  assert.equal(project.timelines[0].loop, false)
}
if (expected.id === 'success-confirmation') {
  assert.equal(project.timelines[0].loop, false)
  for (const layer of project.layers.filter(layer => layer.name.startsWith('Check —'))) {
    const track = project.timelines[0].tracks.find(track => track.target === `layers.${layer.id}.transform.scaleX`)
    assert.equal(track.keyframes.at(-1).value, 1, 'Both checkmark strokes must finish')
    assert.ok(track.keyframes.at(-1).timeMs <= 1100, 'Checkmark must hold before the final caption')
  }
}
if (expected.id === 'codex-loading-loop') {
  assert.equal(project.timelines[0].loop, true)
  for (const track of project.timelines[0].tracks) assert.equal(track.keyframes[0].value, track.keyframes.at(-1).value, 'Loop endpoints must match')
}
assert.ok(!JSON.stringify(project).includes('blob:'), 'Portable example must not depend on local blob URLs')
console.log(`PASS ${expected.id}: portable project, matching runtime timeline, editable layers and valid keyframes`)
}

const manifest = await (await fetchChecked('/manifest.webmanifest', /(?:manifest\+json|application\/json)/)).json()
assert.equal(manifest.name, 'Chorono 2D & 3D Animation Studio')
for (const item of [...manifest.icons, { src: '/apple-touch-icon.png', sizes: '180x180' }, { src: '/opengraph-image.png', sizes: '1200x630' }, { src: '/guides/getting-started.png', sizes: '1200x675' }, { src: '/guides/agent-skills.png', sizes: '1200x675' }, { src: '/examples/ideas-in-motion.png', sizes: '1200x675' }, { src: '/examples/codex-loading-loop.png', sizes: '1024x768' }, ...['progress-bar', 'success-confirmation', 'heart-like', 'hamburger-menu'].map(id => ({ src: `/examples/${id}.png`, sizes: '1200x675' })), ...Object.values(useCases).map(item => ({ src: `/examples/${item.id}.png`, sizes: '1200x675' })), ...blogSlugs.filter(slug => !blogImages[slug]).map(slug => ({ src: `/blog/${slug}.png`, sizes: '1200x675' }))]) {
  const buffer = Buffer.from(await (await fetchChecked(item.src, /image\/png/)).arrayBuffer())
  assert.equal(buffer.subarray(1, 4).toString(), 'PNG', `${item.src}: PNG signature`)
  assert.equal(`${buffer.readUInt32BE(16)}x${buffer.readUInt32BE(20)}`, item.sizes, `${item.src}: dimensions`)
}
const ico = Buffer.from(await (await fetchChecked('/favicon.ico', /image\/(?:x-icon|vnd.microsoft.icon)/)).arrayBuffer())
assert.equal(ico.readUInt16LE(2), 1)
assert.equal(ico.readUInt16LE(4), 4)
await fetchChecked('/icon.svg', /image\/svg\+xml/)
console.log('PASS favicon, SVG, Apple/app icons, maskable icon and 1200×630 sharing image')
