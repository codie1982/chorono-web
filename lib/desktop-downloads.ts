export const DESKTOP_VERSION = '0.6.0'
const release = 'https://cdn.chorono.com/releases/' + DESKTOP_VERSION

export const DESKTOP_PACKAGES = [
  { id: 'mac-arm64', label: 'macOS · Apple Silicon', suffix: 'mac-arm64.zip', detail: 'M-series Macs · ZIP' },
  { id: 'mac-x64', label: 'macOS · Intel', suffix: 'mac-x64.zip', detail: 'Intel Macs · ZIP' },
  { id: 'windows-x64', label: 'Windows · x64', suffix: 'windows-x64.zip', detail: 'Extract and open Chorono Editor.exe · ZIP' },
  { id: 'ubuntu-x64', label: 'Ubuntu · x64', suffix: 'ubuntu-x64.deb', detail: 'Install with Ubuntu’s package manager · DEB' },
] as const

type DesktopPackage = typeof DESKTOP_PACKAGES[number]
export type DesktopPackageId = DesktopPackage['id']
export const packageUrl = (item: DesktopPackage) => release + '/Chorono-Editor-' + DESKTOP_VERSION + '-' + item.suffix
export const checksumUrl = release + '/SHA256SUMS.txt'

export type DesktopDownload = { id: DesktopPackageId; version: string; url: string }

/** Accept only canonical CDN links for known platforms. Match the filename
 * to the release version returned by the published catalog. */
export function readDesktopDownloads(body: unknown): DesktopDownload[] {
  const entries = (body as { data?: { downloads?: unknown } } | null)?.data?.downloads
  if (!Array.isArray(entries)) return []
  return DESKTOP_PACKAGES.flatMap(platform => {
    const target = platform.id === 'ubuntu-x64' ? 'linux-x64' : platform.id
    const release = entries.find(entry => entry?.target === target)
    const version = release?.version
    if (typeof version !== 'string' || !/^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/.test(version)) return []
    const url = 'https://cdn.chorono.com/releases/' + version + '/Chorono-Editor-' + version + '-' + platform.suffix
    return release.url === url ? [{ id: platform.id, version, url }] : []
  })
}

type BrowserHints = { platform?: string; architecture?: string; bitness?: string; mobile?: boolean }

/** Recommend a package only with reliable desktop platform and CPU signals.
 * macOS browsers can report Intel on Apple Silicon when hints are absent. */
export function detectDesktopPackage(userAgent: string, hints: BrowserHints = {}): DesktopPackage | undefined {
  if (hints.mobile || /Android|iPhone|iPad|iPod|CrOS/i.test(userAgent)) return
  const platform = hints.platform?.toLowerCase() || (
    /Windows NT/i.test(userAgent) ? 'windows' : /Macintosh/i.test(userAgent) ? 'macos'
      : /Linux/i.test(userAgent) ? 'linux' : '')
  const architecture = hints.architecture?.toLowerCase()
  const arm64 = architecture === 'arm' && hints.bitness === '64' || !architecture && /\b(?:aarch64|arm64)\b/i.test(userAgent)
  const x64 = architecture === 'x86' && hints.bitness === '64' || !architecture &&
    !arm64 && /\b(?:Win64|WOW64|x86_64|x64|amd64)\b/i.test(userAgent)
  if (platform === 'macos' && arm64) return DESKTOP_PACKAGES[0]
  if (platform === 'macos' && x64) return DESKTOP_PACKAGES[1]
  if (platform === 'windows' && x64) return DESKTOP_PACKAGES[2]
  if (platform === 'linux' && x64) return DESKTOP_PACKAGES[3]
}
