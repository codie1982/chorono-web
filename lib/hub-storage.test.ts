import { expect, test } from 'vitest'
import { assetQuery, quotaSummary, storageSize } from './hub-storage'

test('quota uses decimal units and separates upload reservations from stored data', () => {
  expect(storageSize(1_000_000_000)).toBe('1 GB')
  expect(quotaSummary({ usedBytes: 40, reservedBytes: 10, availableBytes: 50, limitBytes: 100 }))
    .toEqual({ used: 40, reserved: 10, blocked: false, message: '50 B available' })
})

test('zero and reduced quotas stay bounded and explain why uploads are blocked', () => {
  expect(quotaSummary({ usedBytes: 0, reservedBytes: 0, availableBytes: 0, limitBytes: 0 }))
    .toMatchObject({ used: 0, reserved: 0, blocked: true, message: 'Cloud uploads disabled' })
  expect(quotaSummary({ usedBytes: 150, reservedBytes: 10, availableBytes: 0, limitBytes: 100 }))
    .toEqual({ used: 100, reserved: 0, blocked: true, message: '50 B over quota' })
})

test('asset filters stay in scope and layout and account identifiers are never forwarded', () => {
  const view = assetQuery({ q: 'Sky & sea', kind: 'images', layout: 'list', sort: 'size', page: '2', userId: 'other' })
  expect(view.resource).toBe('search/assets?kind=images&q=Sky+%26+sea&sort=size&page=2&limit=25')
  expect(view.url({ page: '3' })).toContain('layout=list')
  expect(assetQuery({ page: '400', kind: 'invalid' }).resource).toBe('search/assets?sort=created&page=1&limit=25')
  expect(assetQuery({ q: 'one two three four five six seven eight nine' }).error).toBeTruthy()
  expect(assetQuery({ projectId: 'invalid' }).error).toBeTruthy()
})
