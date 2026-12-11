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

## Homepage custom events

| Event | Trigger | Parameter | Does not prove |
| --- | --- | --- | --- |
| `github_star_click` | Header Star on GitHub link activation | `cta_location=header` | A star was added |
| `editor_download_click` | Install CTA activation or desktop package request | `download_stage`, `page_path`, `cta_location`, `download_method`, optional content, destination, version, platform and source fields | Transfer or installation completed |
| `content_open` | Release notes, workspace, example, guide or blog link activation | `page_path`, `cta_location`, `content_type`, `content_id`, `destination_path` | Destination fully loaded |
| `agent_skills_click` | Hero agent skills link activation | `cta_location=hero` | Skills installed |
| `android_sdk_click` | Android implementation link activation | `cta_location=integration` | SDK installed |
| `code_copy` | Clipboard write succeeds | `snippet_name` (code panel title) | Code executed |

These are event counts, not unique people. Other links currently rely on GA's configured automatic measurement; this is not site-wide custom link coverage. Loading the public GitHub count emits no custom event. We do not infer visibility, user identity or completed stars from that request.

The homepage install CTA sends `editor_download_click` with `download_stage=install_click`, `page_path=/`,
`cta_location=hero`, `content_type=home`, `content_id=home`,
`destination_path=/download`, `download_target=windows-x64` and
`download_method=automatic`. It includes the displayed version when available.
The request from the download page sends `editor_download_click` with `download_stage=package_request` and the version
of the selected file. For same-tab navigation, it also includes
`source_page_path`, `source_cta_location`, `source_content_type` and
`source_content_id`. The site clears the short-lived attribution after use.
Package selection and the Windows retry link record `download_method=manual` from the download page.
Use `download_stage` to count install button clicks and package requests separately.

`content_open` identifies the destination content. For example, a release notes
click sends its version as `content_id` and its page as `destination_path`.
Install events identify the source content. Custom path fields contain the
pathname only.

`lib/analytics.ts` owns event names and dispatch; `components/LandingPage.tsx` calls it only from activation handlers or after a successful clipboard write. Missing/blocked analytics is a no-op and transport errors do not interrupt navigation or copying.

## Migration

- `github_star_view` is retired. Historical values meant successful count loads, not views, clicks or stars. Exclude it from conversion reports; old rows are not rewritten.
- `button_click` with `button_name=github_star_intent`, `hero_agent_skills` or `android_implementation_link` is replaced by the corresponding explicit events above. Do not emit both schemas.
- Historical `hero_editor_button_click` and `editor_setup_click` correspond to `editor_download_click` with `download_stage=install_click`. `copied_code` became `code_copy`.
- Unused legacy event names/helpers were removed. This app has no other callers.
- GA enhanced measurement may also emit `click` for an outbound link. Do not sum generic `click` and a custom click event as separate visitors/actions. Automatic `page_view`, `session_start`, `first_visit`, `user_engagement` and configured `scroll` remain independent.
- These source changes do not change GA Admin settings or historical key-event flags. Do not label a click as a completed star or completed install.

## Verification and reporting

Run `npm test` and `npm run build`. With a test GA property, inspect Realtime/DebugView: opening/reloading the homepage must not emit `github_star_view` or any custom click event. Activate each instrumented CTA once; expect one corresponding custom event. Successful copying emits `code_copy`; a rejected clipboard write must not. Enhanced-measurement events can appear separately.

Register event-scoped custom dimensions for the fields used in reports, such as
`download_stage`, `cta_location`, `content_type`, `content_id`, `source_page_path`,
`download_method`, `download_target` and `editor_version`. Use GA4’s built-in
page dimensions for the page where an event occurred. Compare install CTA
activations and package requests by source page and version. Evaluate GitHub
star growth separately from click counts.

Official reference: https://developers.google.com/analytics/devguides/collection/ga4/events
