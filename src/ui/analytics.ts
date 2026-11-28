/**
 * Visitor stats: page views and a few game events, sent to a self-hosted GoatCounter.
 *
 * Off unless the build sets VITE_GOATCOUNTER_URL (the `/count` endpoint, e.g.
 * https://stats.example.com/count), so `npm run dev`, tests and forks send nothing.
 * We send GoatCounter's own count parameters ourselves instead of loading its count.js, because count.js
 * always sends `location.search`, which would put Room codes from invite links in the stats.
 * No cookies or browser storage: GoatCounter tells unique visits apart on the server.
 */

export interface Hit {
  /** Page path, or the event name when `event` is true. */
  path: string
  title?: string
  event?: boolean
  referrer?: string
  /** Screen width in CSS pixels. */
  screen?: number
}

/** GoatCounter's /count URL for a hit (the same parameters its count.js sends, minus `q`). */
export function countUrl(endpoint: string, hit: Hit, rnd: string): string {
  const params: Record<string, string> = { p: hit.path }
  if (hit.title) params.t = hit.title
  if (hit.referrer) params.r = hit.referrer
  if (hit.event) params.e = 'true'
  if (hit.screen) params.s = String(hit.screen)
  params.rnd = rnd // stops caches from swallowing repeat hits
  return `${endpoint}?${new URLSearchParams(params)}`
}

const ENDPOINT = (import.meta.env.VITE_GOATCOUNTER_URL as string | undefined)?.trim() ?? ''

function send(hit: Hit) {
  if (!ENDPOINT || typeof navigator === 'undefined') return
  // Automated browsers (our own Playwright runs included) aren't visitors.
  if (navigator.webdriver) return
  try {
    const url = countUrl(ENDPOINT, { ...hit, screen: window.screen?.width }, Math.random().toString(36).slice(2, 7))
    if (!navigator.sendBeacon?.(url)) void fetch(url, { method: 'POST', mode: 'no-cors', keepalive: true }).catch(() => {})
  } catch {
    // Stats must never break the game.
  }
}

/** Count this visit once, when the app opens. Invite links count as /invite, without the Room code. */
export function countVisit() {
  const invite = new URLSearchParams(location.search).has('room')
  send({ path: invite ? '/invite' : '/', title: document.title, referrer: document.referrer })
  if (window.matchMedia?.('(display-mode: standalone)').matches) countEvent('open-installed-app')
}

/** Count a game event, such as `solo-start-level-2`. Names are fixed strings; never put player input in them. */
export function countEvent(name: string) {
  send({ path: name, title: name, event: true })
}
