import type { RenderTopic } from './render-guides'
import type { DesktopDownload } from './desktop-downloads'
import { WINDOWS_INSTALL_PATH } from './site'

/** Explicit homepage interactions. None confirms a GitHub star or installation. */
export const events = {
  githubStar: 'github_star_click',
  editorDownload: 'editor_download_click',
  contentOpen: 'content_open',
  agentSkills: 'agent_skills_click',
  animationExamples: 'animation_examples_click',
  androidSdk: 'android_sdk_click',
  codeCopy: 'code_copy',
} as const

/**
 * Sends one event to the existing Google tag. Does nothing during SSR or when
 * analytics is unavailable. Transport failure must never block the user action.
 * GA supplies timestamps; no visitor identifiers or code contents are included.
 */
function trackEvent(eventName: string, params: Record<string, string | number>) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return
  try {
    window.gtag('event', eventName, params)
  } catch {
    // Optional analytics must not turn a successful copy into a UI failure.
  }
}

const recentInteractions = new Map<string, number>()
const interactionCooldownMs = 2000
const installSourceKey = 'chorono:install-source'
const installSourceLifetimeMs = 60_000

type ContentType = 'home' | 'blog' | 'documentation' | 'agent_skills' | 'animation' | 'release' | 'download' | 'guide' | 'workspace'
type ContentContext = { type: ContentType; id: string; path: string }
type InstallSource = { pagePath: string; placement: string; at: number }

/** Keep analytics paths independent of link query strings and fragments. */
function pagePath(value: unknown): string | undefined {
  if (typeof value !== 'string') return
  const path = value.split(/[?#]/, 1)[0]
  if (path.length <= 100 && /^\/(?:[a-z0-9][a-z0-9.-]*(?:\/[a-z0-9][a-z0-9.-]*)*\/?)?$/.test(path)) return path
}

function currentPage(): string | undefined {
  if (typeof window !== 'undefined') return pagePath(window.location?.pathname)
}

function pageContent(path: string): Pick<ContentContext, 'type' | 'id'> {
  const [section, ...parts] = path.split('/').filter(Boolean)
  const id = parts.length ? parts.join('/') : section ?? 'home'
  if (!section) return { type: 'home', id }
  if (section === 'blog') return { type: 'blog', id }
  if (section === 'releases' || (section === 'docs' && parts[0] === 'releases')) return { type: 'release', id: parts[parts.length - 1] ?? id }
  if (section === 'docs') return { type: 'documentation', id }
  if (section === 'agent-skills') return { type: 'agent_skills', id }
  if (section === 'animations') return { type: 'animation', id }
  if (section === 'desktop' || section === 'download') return { type: 'download', id }
  return { type: 'guide', id }
}

/**
 * Limit rapid duplicate CTA/copy telemetry without delaying the actual action.
 * Keys contain only internal event/placement/snippet labels. Memory is bounded
 * to 64 entries per module lifetime; no storage, queue or retry is introduced.
 * Different actions/placements remain independent and a later repeat is allowed.
 */
function trackInteraction(eventName: string, params: Record<string, string | number>, context: string) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return
  const key = JSON.stringify([eventName, context])
  const now = Date.now()
  const previous = recentInteractions.get(key)
  if (previous !== undefined && now >= previous && now - previous < interactionCooldownMs) return
  if (!recentInteractions.has(key) && recentInteractions.size >= 64) {
    recentInteractions.delete(recentInteractions.keys().next().value!)
  }
  recentInteractions.set(key, now)
  trackEvent(eventName, params)
}

/** Records activation at the named placement, suppressing identical repeats within two seconds. */
export function trackAction(action: Exclude<keyof typeof events, 'codeCopy' | 'editorDownload'>, location: string, content?: ContentContext) {
  const path = currentPage()
  const destination = pagePath(content?.path)
  trackInteraction(events[action], {
    cta_location: location,
    ...(path ? { page_path: path } : {}),
    ...(content ? { content_type: content.type, content_id: content.id } : {}),
    ...(destination ? { destination_path: destination } : {}),
  }, JSON.stringify([path, location, content?.id, destination]))
}

/** Attribute an install CTA to the page and content where it was activated. */
export function trackInstallClick(placement: string, href: string, version?: string) {
  const path = currentPage()
  const destination = pagePath(href.startsWith('#') ? path : href)
  const autoDownload = href === WINDOWS_INSTALL_PATH
  if (typeof window === 'undefined') return
  if (autoDownload && path && typeof window.gtag === 'function') {
    try {
      const source: InstallSource = { pagePath: path, placement, at: Date.now() }
      window.sessionStorage.setItem(installSourceKey, JSON.stringify(source))
    } catch {
      // Storage is optional and is not part of the download flow.
    }
  }
  const content = path && pageContent(path)
  trackInteraction(events.editorDownload, {
    download_stage: 'install_click',
    cta_location: placement,
    ...(path && content ? { page_path: path, content_type: content.type, content_id: content.id } : {}),
    ...(destination ? { destination_path: destination } : {}),
    download_method: autoDownload ? 'automatic' : destination === '/download' || destination === '/desktop' ? 'choose_package' : 'setup_guide',
    ...(autoDownload ? { download_target: 'windows-x64' } : {}),
    ...(version ? { editor_version: version } : {}),
  }, JSON.stringify(['install_click', path, placement, destination, version]))
}

/** Read and clear the short-lived attribution for a same-tab automatic request. */
function consumeInstallSource(): InstallSource | undefined {
  try {
    const value = window.sessionStorage.getItem(installSourceKey)
    if (!value) return
    window.sessionStorage.removeItem(installSourceKey)
    const source: Partial<InstallSource> | null = JSON.parse(value)
    const path = pagePath(source?.pagePath)
    if (!source || !path || typeof source.placement !== 'string'
      || !/^[\w/-]{1,100}$/.test(source.placement) || typeof source.at !== 'number') return
    const age = Date.now() - source.at
    if (age >= 0 && age <= installSourceLifetimeMs) return { pagePath: path, placement: source.placement, at: source.at }
  } catch {
    // Private browsing and expired context still allow downloads.
  }
}

/** Record an explicit package request. A browser may still block the transfer. */
export function trackEditorDownload({ id, version, url }: DesktopDownload, placement: 'install_cta' | 'package_list' | 'retry_link') {
  if (typeof window === 'undefined' || !['www.chorono.com', 'chorono.com'].includes(window.location?.hostname)) return
  const path = currentPage()
  const automatic = placement === 'install_cta'
  const source = automatic ? consumeInstallSource() : undefined
  const sourceContent = source && pageContent(source.pagePath)
  trackInteraction(events.editorDownload, {
    download_stage: 'package_request',
    download_target: id,
    editor_version: version,
    link_url: url.split(/[?#]/, 1)[0],
    cta_location: placement,
    download_method: automatic ? 'automatic' : 'manual',
    ...(path ? { page_path: path } : {}),
    ...(source && sourceContent ? {
      source_page_path: source.pagePath,
      source_cta_location: source.placement,
      source_content_type: sourceContent.type,
      source_content_id: sourceContent.id,
    } : {}),
  }, ['package_request', id, version, placement].join(':'))
}

/** Records successful clipboard writes, at most once per snippet every two seconds. */
export function trackCodeCopy(snippetName: string) {
  trackInteraction(events.codeCopy, { snippet_name: snippetName }, snippetName)
}

/** Only reviewed public example labels and paths are sent, never query strings or projects. */
export function trackExampleAction(exampleId: string, action: 'play' | 'replay' | 'download' | 'like' | 'unlike' | 'open' | 'close', assetPath = `/examples/${exampleId}.chorono.json`) {
  if (typeof window === 'undefined' || !['www.chorono.com', 'chorono.com'].includes(window.location.hostname)) return
  const eventName = action === 'download' ? 'example_download_click' : action === 'play' || action === 'replay' ? 'example_play' : 'example_interaction'
  trackEvent(eventName, {
    example_id: exampleId,
    example_action: action,
    page_path: window.location.pathname,
    ...(action === 'download' ? { asset_path: assetPath.split(/[?#]/)[0] } : {}),
  })
}

type RenderAction = 'guide_open' | 'preview_open' | 'preview_view_selected' | 'preview_explored' | 'pilot_interest'
type RenderChoice = 'arrival' | 'living-room' | 'terrace' | 'client-review' | 'property-launch' | 'showroom' | 'hosting'

/** Records only explicit, bounded research actions on the production site. */
export function trackRenderResearch(action: RenderAction, topic: RenderTopic, choice?: RenderChoice) {
  if (typeof window === 'undefined' || !['www.chorono.com', 'chorono.com'].includes(window.location.hostname)) return
  trackInteraction('render_research', {
    render_action: action,
    render_topic: topic,
    ...(choice ? { render_choice: choice } : {}),
  }, JSON.stringify([action, topic, choice]))
}

/** Sends bounded animation milestones to the existing tag and a local integration event.
 * No queue/storage is created when the Google tag is absent. DOM listeners may inspect
 * the same payload via chorono:animation. Transport/listener failures do not block input.
 */
export function trackAnimationEvent(event: { name: string; params: Record<string, string | number> }) {
  if (typeof window === 'undefined') return
  trackEvent(event.name, event.params)
  try { window.dispatchEvent(new CustomEvent('chorono:animation', { detail: event })) } catch { /* Optional integration. */ }
}
