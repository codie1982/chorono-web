import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const size = { width: 1200, height: 630 }
export const alt = 'Chorono Editor · Free 2D & 3D Animation Studio'
export const contentType = 'image/png'

export default async function DownloadCard() {
  const screenshot = await readFile(join(process.cwd(), 'public/hero/editor-captures/modeling-workspace.jpg'))
  const mark = await readFile(join(process.cwd(), 'public/icons/chorono-192.png'))
  return new ImageResponse(
    <div style={{ display: 'flex', width: '100%', height: '100%', overflow: 'hidden', position: 'relative', background: '#160f0c', color: '#fff7f2' }}>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '64px 0 64px 65px', width: 540 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, fontWeight: 700, letterSpacing: 4 }}>
          <img src={`data:image/png;base64,${mark.toString('base64')}`} width={55} height={55} style={{ borderRadius: 13 }} />
          CHORONO
        </div>
        <span style={{ fontSize: 80, fontWeight: 800, letterSpacing: -5, lineHeight: 1.02, marginTop: 35 }}>2D &amp; 3D</span>
        <span style={{ fontSize: 55, fontWeight: 800, letterSpacing: -3, lineHeight: 1.1, marginTop: 6 }}>Animation Studio</span>
        <span style={{ color: '#e4c4b4', fontSize: 26, marginTop: 27 }}>Free and open source</span>
        <span style={{ color: '#ffad87', fontSize: 22, marginTop: 54 }}>chorono.com/download</span>
      </div>
      <div style={{ display: 'flex', position: 'absolute', left: 570, top: 112, height: 406, width: 650, borderRadius: 18, overflow: 'hidden', border: '2px solid #8f5b46' }}>
        <img src={`data:image/jpeg;base64,${screenshot.toString('base64')}`} width={650} height={406} />
      </div>
    </div>,
    size,
  )
}
