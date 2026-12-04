# Analytics measurement contract

## Vercel Web Analytics page views

The public site's root layout mounts `@vercel/analytics/next` only for
`VERCEL_ENV=production`. Enable Web Analytics for the `chorono-web` Vercel
project and redeploy it; adding the package to a different project does not
measure this site. Preview and local builds do not mount the Vercel script.
Vercel Web Analytics and the existing Google tag are separate reporting systems;
do not add their page-view counts together.

The Google tag below remains the owner of the named custom interaction events.
This change does not migrate those events to Vercel.

Set `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX` for the intended environment. `app/layout.tsx` loads the existing Google tag. Keep this variable unset in local/preview builds unless using a dedicated test property.

## Site interaction events

| Event | Trigger | Parameter | Does not prove |
| --- | --- | --- | --- |
| `github_star_click` | Header Star on GitHub link activation | `cta_location=header` | A star was added |
| `editor_setup_click` | Homepage installation link activation | `cta_location=header`, `hero`, `hero-render`, `hero-motion`, `hero-model` or `hero-game` | Installation completed |
| `editor_setup_click` | Product page hero installation link activation | `cta_location=product-hero-<route slug>` | Installation completed |
| `editor_setup_click` | Blog installation link activation | `cta_location=blog-index`, `blog-<article slug>` for the article banner, or `blog-<article slug>-sidebar` or `blog-<article slug>-inline` | Installation completed |
| `animation_examples_click` | Hero Explore animations link activation | `cta_location=hero` | An example was played |
| `agent_skills_click` | Agent skills link activation | `cta_location=hero` | Skills installed |
| `android_sdk_click` | Android implementation link activation | `cta_location=integration` | SDK installed |
| `code_copy` | Clipboard write succeeds | `snippet_name` (code panel title) | Code executed |

These are event counts, not unique people. Other links currently rely on GA's configured automatic measurement; this is not site-wide custom link coverage. Loading the public GitHub count emits no custom event. We do not infer visibility, user identity or completed stars from that request.

`lib/analytics.ts` owns event names and dispatch. CTA handlers send events on activation. Missing or blocked analytics does not interrupt navigation or copying.

## Chorono Render architecture experiment

Use page views by landing page and traffic source as the denominator. In GA4, filter
the `render_research` event by `render_action` and break it down by
`render_topic` and `render_choice`. These parameters contain fixed content
labels. The experiment uses the existing Google tag and canonical production hosts.

| Action | Observable behavior |
| --- | --- |
| `guide_open` | An internal render guide link was activated |
| `preview_open` | A walkthrough link was activated |
| `preview_view_selected` | A visitor selected a new camera stop in this page visit |
| `preview_explored` | A visitor selected both stops beyond the default view |
| `pilot_interest` | A visitor shared one workflow preference from the pilot question |

Pilot interest measures an explicit preference. Count paid pilots and confirmed
leads separately. Compare by guide and channel, then inspect the selected
workflows. The demo uses rendered stills. It tests navigation and interest in
browser delivery before a live streaming prototype is available.

## Migration

- `github_star_view` is retired. Historical values meant successful count loads, not views, clicks or stars. Exclude it from conversion reports; old rows are not rewritten.
- `button_click` with `button_name=github_star_intent`, `hero_agent_skills` or `android_implementation_link` is replaced by the corresponding explicit events above. Do not emit both schemas.
- `hero_editor_button_click` becomes `editor_setup_click`; `copied_code` becomes `code_copy`.
- Homepage header installation clicks previously used `cta_location=hero`. New header clicks use `header`; `hero` now identifies the opening hero CTA.
- Unused legacy event names/helpers were removed. This app has no other callers.
- GA enhanced measurement may also emit `click` for an outbound link. Do not sum generic `click` and a custom click event as separate visitors/actions. Automatic `page_view`, `session_start`, `first_visit`, `user_engagement` and configured `scroll` remain independent.
- These source changes do not change GA Admin settings or historical key-event flags. Do not label a click as a completed star or completed install.

## Verification and reporting

Run `npm test` and `npm run build`. With a test GA property, inspect Realtime/DebugView: opening/reloading the homepage must not emit `github_star_view` or any custom click event. Activate each instrumented CTA once; expect one corresponding custom event. Successful copying emits `code_copy`; a rejected clipboard write must not. Enhanced-measurement events can appear separately.

Use event-scoped custom dimensions for `cta_location` and `snippet_name` if needed in reports. Evaluate GitHub star growth separately from click counts; total repository stars cannot identify which visitor converted.

Official reference: https://developers.google.com/analytics/devguides/collection/ga4/events
