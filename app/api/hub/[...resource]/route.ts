import { accountRequest, hubDeleteBinding } from '@/lib/web-account'
import { validDeleteBody } from '@/lib/hub-sync'
import { findShowcaseProject } from '@/lib/animation-library/showcase'
import { assetLimit } from '@/lib/hub'

export const dynamic = 'force-dynamic'

type Context = { params: { resource: string[] } }
const uuid = '[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}'
const libraryResource = /^library\/([a-z0-9-]{1,100})\/([a-z0-9-]{1,100})$/
const rules = {
  GET: new RegExp('^(?:agreements|dashboard|library|projects/storage|projects(?:/' + uuid + '(?:/assets/' + uuid + ')?)?)$', 'i'),
  DELETE: new RegExp('^projects/' + uuid + '(?:/assets/' + uuid + ')?$', 'i'),
  POST: new RegExp('^(?:agreements|projects/revisions|projects/' + uuid + '/(?:folders|assets))$', 'i'),
  PUT: libraryResource,
  PATCH: new RegExp('^projects/' + uuid + '(?:/items)?$', 'i'),
}

const privateHeaders = {
  'Cache-Control': 'private, no-store',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
}
const error = (status: number, message: string) => Response.json({ message }, { status, headers: privateHeaders })

async function proxy(request: Request, { params }: Context) {
  const method = request.method as keyof typeof rules
  const resource = params.resource.join('/')
  if (!rules[method]?.test(resource)) return error(404, 'This Hub resource does not exist.')
  const url = new URL(request.url)
  const raw = method === 'POST' && resource.endsWith('/assets')
  const contentType = raw ? 'application/octet-stream' : 'application/json'
  try {
    let body: ArrayBuffer | undefined
    if (method !== 'GET') {
      const origin = process.env.CHORONO_WEB_ORIGIN || url.origin
      if (request.headers.get('origin') !== origin) return error(403, 'This action must be sent from Chorono Hub.')
      if (request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase() !== contentType) {
        return error(415, 'This file or request format is unsupported.')
      }
      if (method === 'DELETE') {
        const binding = hubDeleteBinding(request.headers.get('cookie'))
        if (!binding || request.headers.get('x-hub-session') !== binding) {
          return error(401, 'Your session changed. Reload the dashboard before deleting.')
        }
      }
      const limit = raw ? assetLimit : method === 'DELETE' ? 256 : 16_384
      if (Number(request.headers.get('content-length')) > limit) return error(413, 'The request is too large.')
      if (!request.body) return error(400, 'The request is empty.')
      const reader = request.body.getReader()
      const parts: Uint8Array[] = []
      let size = 0
      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        size += value.byteLength
        if (size > limit) {
          await reader.cancel()
          return error(413, raw ? 'The upload part is too large.' : 'The request is too large.')
        }
        parts.push(value)
      }
      const result = new Uint8Array(size)
      let offset = 0
      for (const part of parts) {
        result.set(part, offset)
        offset += part.byteLength
      }
      body = result.buffer
      if (method === 'DELETE' && !validDeleteBody(body, params.resource[params.resource.length - 1])) {
        return error(400, 'Confirm the selected item and its project revision.')
      }
    }
    if (method === 'PUT') {
      let value: unknown
      try { value = JSON.parse(new TextDecoder().decode(body)) } catch {
        return error(400, 'Choose a valid animation version.')
      }
      const variant = value && typeof value === 'object' && 'variant' in value ? value.variant : undefined
      if (typeof variant !== 'string' || !/^[a-z0-9-]{1,100}$/.test(variant))
        return error(400, 'Choose a valid animation version.')
      const [, collection, slug] = libraryResource.exec(resource)!
      const legacy = variant === 'portrait' ? findShowcaseProject(collection, slug) : undefined
      const legacyPortrait = legacy?.kind === 'skill' && Boolean(legacy.example.portrait)
      body = new TextEncoder().encode(JSON.stringify({ variant, legacyPortrait })).buffer
    }
    const query = raw || method === 'GET' ? url.search : ''
    const upstream = await accountRequest('hub/' + resource + query, request.headers.get('cookie'), method, body, null, contentType)
    const responseHeaders = new Headers(privateHeaders)
    for (const key of ['Content-Type', 'Content-Disposition', 'Content-Security-Policy']) {
      const value = upstream.headers.get(key)
      if (value) responseHeaders.set(key, value)
    }
    if (method === 'GET' && upstream.ok) {
      responseHeaders.set('Cache-Control', 'private, no-store, no-transform')
      if (url.searchParams.has('part')) {
        const bytes = await upstream.arrayBuffer()
        responseHeaders.set('Content-Length', String(bytes.byteLength))
        return new Response(bytes, { status: upstream.status, headers: responseHeaders })
      }
      const length = upstream.headers.get('Content-Length')
      if (length && !upstream.headers.has('Content-Encoding')) responseHeaders.set('Content-Length', length)
    }
    return new Response(upstream.status === 204 ? null : upstream.body, { status: upstream.status, headers: responseHeaders })
  } catch {
    return error(503, 'Chorono Hub is temporarily unavailable.')
  }
}

export { proxy as GET, proxy as POST, proxy as PATCH, proxy as PUT, proxy as DELETE }
