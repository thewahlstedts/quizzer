import { describe, expect, it } from 'vitest'
import { countUrl } from './analytics'

describe('countUrl', () => {
  it('sends a page view with GoatCounter parameters', () => {
    const url = new URL(countUrl('https://stats.example.com/count', { path: '/', title: 'Quizzer', referrer: 'https://a.example/x?y=1', screen: 390 }, 'abcde'))
    expect(url.origin + url.pathname).toBe('https://stats.example.com/count')
    expect(Object.fromEntries(url.searchParams)).toEqual({ p: '/', t: 'Quizzer', r: 'https://a.example/x?y=1', s: '390', rnd: 'abcde' })
  })

  it('marks events and leaves out empty fields', () => {
    const url = new URL(countUrl('https://stats.example.com/count', { path: 'solo-start-level-2', event: true }, 'r'))
    expect(Object.fromEntries(url.searchParams)).toEqual({ p: 'solo-start-level-2', e: 'true', rnd: 'r' })
  })

  it('never sends a query string (q), so Room codes stay out of the stats', () => {
    const url = new URL(countUrl('https://stats.example.com/count', { path: '/invite' }, 'r'))
    expect(url.searchParams.has('q')).toBe(false)
  })
})
