import { afterEach, describe, expect, it, vi } from 'vitest'
import { getDesktopDownloads, readDesktopDownloads } from './desktop-downloads'

const base = 'https://cdn.chorono.com/releases/0.6.1/'
const windows = { target: 'windows-x64', version: '0.6.1', url: base + 'Chorono-Editor-0.6.1-windows-x64.zip' }
const linux = { target: 'linux-x64', version: '0.6.1', url: base + 'Chorono-Editor-0.6.1-ubuntu-x64.deb' }

afterEach(() => vi.unstubAllGlobals())

describe('published downloads', () => {
  it('uses the published package version with Windows first and Ubuntu second', () => {
    expect(readDesktopDownloads({ data: { downloads: [linux, windows] } })).toEqual([
      { id: 'windows-x64', version: '0.6.1', url: windows.url },
      { id: 'ubuntu-x64', version: '0.6.1', url: linux.url },
    ])
  })

  it('omits incorrect package URLs and attaches only a supported release notes path', () => {
    const replacement = { ...windows, url: windows.url.replace('0.6.1/', '0.6.0/') }
    const note = { ...linux, releaseNotesPath: '/blog/chorono-0-6-1' }
    expect(readDesktopDownloads({ data: { downloads: [replacement, note] } })).toEqual([
      { id: 'ubuntu-x64', version: '0.6.1', url: linux.url, releaseNotesPath: note.releaseNotesPath },
    ])
  })
})

describe('legacy download availability', () => {
  it('loads fresh CMS releases and hides a missing fallback package', async () => {
    const request = vi.fn()
      .mockResolvedValueOnce(Response.json({ data: { downloads: [windows] } }))
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
    vi.stubGlobal('fetch', request)

    const downloads = await getDesktopDownloads({ fresh: true })
    expect(downloads).toEqual([{ id: 'windows-x64', version: windows.version, url: windows.url }])
    expect(request).toHaveBeenCalledTimes(2)
    expect(request).toHaveBeenNthCalledWith(1, expect.any(URL), expect.objectContaining({ cache: 'no-store' }))
    expect(request).toHaveBeenNthCalledWith(2, expect.stringContaining('0.6.0-ubuntu-x64.deb'), expect.objectContaining({ method: 'HEAD' }))
  })

  it('keeps a verified legacy package available if the release catalog is offline', async () => {
    const request = vi.fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(new Response(null))
      .mockRejectedValueOnce(new Error('offline'))
    vi.stubGlobal('fetch', request)

    expect(await getDesktopDownloads()).toEqual([expect.objectContaining({ id: 'windows-x64', version: '0.6.0' })])
    expect(request).toHaveBeenNthCalledWith(1, expect.any(URL), expect.objectContaining({ next: { revalidate: 60 } }))
  })
})
