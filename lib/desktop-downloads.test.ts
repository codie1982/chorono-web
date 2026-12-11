import { describe, expect, it } from 'vitest'
import { readDesktopDownloads } from './desktop-downloads'

const base = 'https://cdn.chorono.com/releases/0.6.1/'
const windows = { target: 'windows-x64', version: '0.6.1', url: base + 'Chorono-Editor-0.6.1-windows-x64.zip' }
const linux = { target: 'linux-x64', version: '0.6.1', url: base + 'Chorono-Editor-0.6.1-ubuntu-x64.deb' }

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
