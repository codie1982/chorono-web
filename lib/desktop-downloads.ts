import { apiV1 } from './chorono-api'

const cdn = 'https://cdn.chorono.com/releases'
const earlyAccessVersion = '0.6.0'

export const desktopPackages = [
  { id: 'windows-x64', target: 'windows-x64', label: 'Windows', platform: '64-bit', format: 'ZIP', suffix: 'windows-x64.zip' },
  { id: 'ubuntu-x64', target: 'linux-x64', label: 'Ubuntu', platform: '64-bit', format: 'DEB', suffix: 'ubuntu-x64.deb' },
] as const

type Platform = typeof desktopPackages[number]
export type DesktopDownload = {
  id: Platform['id']
  version: string
  url: string
  releaseNotesPath?: string
}

export function isDesktopVersion(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 80 && /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/.test(value)
}

export function packageUrl(platform: Platform, version: string) {
  return `${cdn}/${version}/Chorono-Editor-${version}-${platform.suffix}`
}

const earlyAccess = desktopPackages.map(platform => ({
  id: platform.id,
  version: earlyAccessVersion,
  url: packageUrl(platform, earlyAccessVersion),
  releaseNotesPath: '/docs/releases/0.6.0',
}))

/** Accept only public links for the selected desktop formats, never arbitrary redirects. */
export function readDesktopDownloads(body: unknown): DesktopDownload[] {
  const entries = (body as { data?: { downloads?: unknown } } | null)?.data?.downloads
  if (!Array.isArray(entries)) return []

  return desktopPackages.flatMap(platform => {
    const release = entries.find(entry => entry?.target === platform.target)
    const version = release?.version
    if (!isDesktopVersion(version)) return []
    const url = packageUrl(platform, version)
    if (release.url !== url) return []
    const path = release.releaseNotesPath
    const releaseNotesPath = typeof path === 'string' && /^\/(?:docs\/releases\/[0-9.]+|blog\/[a-z0-9]+(?:-[a-z0-9]+)*)$/.test(path)
      ? path
      : version === earlyAccessVersion ? earlyAccess[0].releaseNotesPath : undefined
    return [{ id: platform.id, version, url, releaseNotesPath }]
  })
}

/** Prefer the published package and verify availability of any legacy fallback. */
export async function getDesktopDownloads({ fresh = false } = {}): Promise<DesktopDownload[]> {
  let published: DesktopDownload[] = []
  try {
    const response = await fetch(new URL('editor/downloads', apiV1), {
      redirect: 'error',
      ...(fresh ? { cache: 'no-store' } : { next: { revalidate: 60 } }),
      signal: AbortSignal.timeout(3000),
    })
    if (response.ok) published = readDesktopDownloads(await response.json())
  } catch {
    // Check the availability of the original package if the catalog is offline.
  }
  const packages = await Promise.all(earlyAccess.map(async legacy => {
    const current = published.find(download => download.id === legacy.id)
    if (current) return current
    try {
      const response = await fetch(legacy.url, {
        method: 'HEAD', next: { revalidate: 60 }, signal: AbortSignal.timeout(3500),
      })
      if (response.ok) return legacy
    } catch {
      // An unavailable legacy package has no download link.
    }
  }))
  return packages.filter((download): download is DesktopDownload => download !== undefined)
}
