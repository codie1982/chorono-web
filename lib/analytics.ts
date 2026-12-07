import type { DesktopPackageId } from './desktop-downloads'
import type { RenderTopic } from './render-guides'

/** Names of explicit website interactions reported to GA4. */
export const events = {
  githubStar: 'github_star_click',
  editorSetup: 'editor_setup_click',
  editorDownload: 'editor_download_click',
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
export function trackAction(action: Exclude<keyof typeof events, 'codeCopy' | 'editorDownload'>, location: string) {
  trackInteraction(events[action], { cta_location: location }, location)
}

export type DownloadPlacement = 'recommended' | 'package_list'

/** Record the selected desktop installer on the public site. A rapid repeat
 * for the same version, target and placement is counted as one click. */
export function trackEditorDownload(target: DesktopPackageId, version: string, url: string, placement: DownloadPlacement) {
  if (typeof window === 'undefined' || !['www.chorono.com', 'chorono.com'].includes(window.location?.hostname)) return
  trackInteraction(events.editorDownload, {
    download_target: target,
    editor_version: version,
    link_url: url.split(/[?#]/)[0],
    cta_location: placement,
  }, JSON.stringify([target, version, placement]))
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
