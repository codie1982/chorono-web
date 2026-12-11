import { describe, expect, it } from 'vitest'
import { DESKTOP_PACKAGES, detectDesktopPackage, packageUrl, readDesktopDownloads } from './desktop-downloads'

describe('desktop download recommendation', () => {
  const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'
  const windows = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
  const linux = 'Mozilla/5.0 (X11; Linux x86_64)'

  it('uses Mac architecture hints even with the same frozen user agent', () => {
    expect(detectDesktopPackage(mac, { platform: 'macOS', architecture: 'arm', bitness: '64' })?.id).toBe('mac-arm64')
    expect(detectDesktopPackage(mac, { platform: 'macOS', architecture: 'x86', bitness: '64' })?.id).toBe('mac-x64')
    expect(detectDesktopPackage(mac)).toBeUndefined()
  })

  it('recognizes Windows and Linux x64 and excludes mobile and unsupported CPUs', () => {
    expect(detectDesktopPackage(windows)?.id).toBe('windows-x64')
    expect(detectDesktopPackage(linux)?.id).toBe('ubuntu-x64')
    expect(detectDesktopPackage(windows, { architecture: 'arm', bitness: '64' })).toBeUndefined()
    expect(detectDesktopPackage('Mozilla/5.0 (X11; CrOS x86_64)')).toBeUndefined()
    expect(detectDesktopPackage('Mozilla/5.0 (Linux; Android 15; x86_64)')).toBeUndefined()
  })

  it('points to four distinct HTTPS CDN packages', () => {
    const urls = DESKTOP_PACKAGES.map(packageUrl)
    expect(new Set(urls).size).toBe(4)
    expect(urls.every(url => url.startsWith('https://cdn.chorono.com/releases/0.6.0/'))).toBe(true)
  })

  it('maps published versions per platform and accepts only the exact CDN download URL', () => {
    const url = 'https://cdn.chorono.com/releases/0.6.1/Chorono-Editor-0.6.1-ubuntu-x64.deb'
    expect(readDesktopDownloads({ data: { downloads: [
      { target: 'linux-x64', version: '0.6.1', url },
      { target: 'mac-arm64', version: '0.6.2', url: 'https://untrusted.example/editor.zip' },
    ] } })).toEqual([{ id: 'ubuntu-x64', version: '0.6.1', url }])
    expect(readDesktopDownloads({ data: { downloads: [] } })).toEqual([])
  })
})
