// Anonymous marketing and documentation analytics. Agentix project 762673.
import type { PostHog } from 'posthog-js'

const key = 'phc_oA9YRYsvPM4TWSAfaGwHzKeXJPsEEQKGunhTkzqALPyt'
const origin = 'https://reposell.dev'
const product = 'reposell'
const consentKey = 'agentix.analytics.' + product + '.v1'
const publicRoutes = new Set([
  '/',
  '/architecture/github-app',
  '/commands',
  '/commands/audit',
  '/commands/configure',
  '/commands/doctor',
  '/commands/init',
  '/commands/license',
  '/commands/listing',
  '/commands/listing-status',
  '/commands/release',
  '/commands/sell',
  '/commands/verify',
  '/configuration',
  '/configuration/env',
  '/configuration/schema',
  '/configuration/zero-config',
  '/development',
  '/development/adding-commands',
  '/development/adding-git-providers',
  '/development/adding-payment-providers',
  '/development/commands',
  '/development/setup',
  '/development/testing',
  '/development/testing-ci',
  '/guide',
  '/guide/architecture',
  '/guide/core-concepts',
  '/guide/crypto-identity',
  '/guide/git-abstraction',
  '/guide/init',
  '/guide/installation',
  '/guide/licensing-policy',
  '/guide/listing-setup',
  '/guide/payment-abstraction',
  '/guide/payment-setup',
  '/guide/payments',
  '/guide/quick-start',
  '/guide/reciprocity',
  '/guide/release-config',
  '/guide/zero-config',
  '/licensing',
  '/protocol',
  '/protocol/contributions',
  '/protocol/endpoints',
  '/protocol/gamification',
  '/protocol/listing-endpoint',
  '/protocol/listing-network',
  '/protocol/listing-registry',
  '/protocol/manifest-schema',
  '/protocol/release-model',
  '/protocol/sell-endpoint',
  '/protocol/signatures',
])

let client: PostHog | null = null
let loading = false
let lastPage = ''
let banner: HTMLElement | null = null

function publicPath(value: string): string | null {
  const path = value.replace(/\/index\.html$/u, '/').replace(/\.html$/u, '').replace(/\/+$/u, '') || '/'
  return publicRoutes.has(path) ? path : null
}

function currentPage(): string | null {
  if (typeof window === 'undefined' || location.origin !== origin) return null
  const query = new URLSearchParams(location.search)
  // The authentication callback forwards these fields to the marketing homepage.
  if (['code', 'state', 'error', 'error_description'].some((field) => query.has(field))) return null
  return publicPath(location.pathname)
}

function doNotTrack(): boolean {
  const msDoNotTrack = 'msDoNotTrack' in navigator ? navigator.msDoNotTrack : undefined
  const windowDoNotTrack = 'doNotTrack' in window ? window.doNotTrack : undefined
  return [navigator.doNotTrack, msDoNotTrack, windowDoNotTrack]
    .some((value) => value === '1' || value === 'yes')
}

function readConsent(): string | null {
  try { return localStorage.getItem(consentKey) } catch { return null }
}

function rememberConsent(value: 'granted' | 'denied'): void {
  try { localStorage.setItem(consentKey, value) } catch { /* applies for this visit only */ }
}

function cleanUrl(value: unknown, referrer: boolean): string {
  if (value === '$direct') return value
  if (typeof value !== 'string') return ''
  try {
    const url = new URL(value)
    if (!/^https?:$/u.test(url.protocol) || url.username || url.password) return ''
    if (url.origin !== origin) return referrer ? url.origin : ''
    const path = publicPath(url.pathname)
    return path ? url.origin + path : ''
  } catch {
    return ''
  }
}

function scrub(properties: Record<string, unknown>): Record<string, unknown> {
  const clean = { ...properties }
  for (const key of Object.keys(clean)) {
    const field = key.replace(/^\$?(?:initial_|session_entry_)?/u, '')
    if (/^(?:utm_|gad_source$|gclid$|gclsrc$|dclid$|gbraid$|wbraid$|fbclid$|msclkid$|twclid$|li_fat_id$|igshid$|ttclid$|rdt_cid$|epik$|qclid$|sccid$|mc_cid$|search_keyword$)/u.test(field)) {
      delete clean[key]
    } else if (/referrer$/u.test(key)) {
      clean[key] = cleanUrl(clean[key], true)
    } else if (/(?:url|pathname)$/u.test(key)) {
      const value = clean[key]
      clean[key] = field === 'pathname' && typeof value === 'string' ? publicPath(value) ?? '' : cleanUrl(value, false)
    } else if (['$set', '$set_once', '$initial_campaign_params', '$initial_referrer_info'].includes(key)) {
      delete clean[key]
    }
  }
  return clean
}

function permittedEvent(name: string): boolean {
  return name === '$pageview' || name === 'command_copied' || name === 'install_command_copied'
}

async function startAnalytics(): Promise<void> {
  if (client || loading || !currentPage() || doNotTrack()) return
  loading = true
  try {
    const { default: posthog } = await import('posthog-js')
    if (!currentPage() || doNotTrack()) return
    posthog.init(key, {
      api_host: 'https://us.i.posthog.com',
      person_profiles: 'identified_only',
      capture_pageview: false,
      capture_pageleave: false,
      autocapture: false,
      capture_dead_clicks: false,
      capture_performance: false,
      capture_heatmaps: false,
      disable_session_recording: true,
      disable_surveys: true,
      disable_web_experiments: true,
      respect_dnt: true,
      cross_subdomain_cookie: false,
      save_campaign_params: false,
      before_send(event) {
        if (!event || !currentPage() || doNotTrack() || !permittedEvent(event.event)) return null
        return {
          ...event,
          $set: undefined,
          $set_once: undefined,
          properties: { ...scrub(event.properties ?? {}), agentix_project_id: product, environment: 'production' },
        }
      },
    })
    client = posthog
    trackPageview()
  } catch {
    // A blocked analytics provider must not affect the site.
  } finally {
    loading = false
  }
}

function showBanner(): void {
  if (banner || !document.body) return
  banner = document.createElement('section')
  banner.className = 'agentix-consent'
  banner.setAttribute('aria-label', 'Optional analytics')
  banner.innerHTML = '<p>Allow anonymous analytics for visits and install-link interactions on our public pages?</p><div><button type="button" data-decline>No thanks</button><button type="button" data-allow>Allow analytics</button></div>'
  const choose = (choice: 'granted' | 'denied') => {
    rememberConsent(choice)
    banner?.remove()
    banner = null
    if (choice === 'granted') void startAnalytics()
  }
  banner.querySelector('[data-decline]')?.addEventListener('click', () => choose('denied'))
  banner.querySelector('[data-allow]')?.addEventListener('click', () => choose('granted'))
  document.body.append(banner)
}

export function trackPageview(): void {
  const path = currentPage()
  if (!path || doNotTrack()) {
    lastPage = ''
    banner?.remove()
    banner = null
    return
  }
  if (!client) {
    const consent = readConsent()
    if (consent === 'granted') void startAnalytics()
    else if (consent !== 'denied') showBanner()
    return
  }
  if (lastPage === path) return
  lastPage = path
  client.capture('$pageview', { $current_url: origin + path })
}

export function track(event: string, properties: Record<string, unknown> = {}): void {
  if (!client || !currentPage() || doNotTrack() || !permittedEvent(event) || event === '$pageview') return
  const manager = properties.package_manager
  if (event === 'install_command_copied' && typeof manager === 'string' && ['npm', 'pnpm', 'yarn', 'bun'].includes(manager)) {
    client.capture(event, { package_manager: manager })
  } else {
    client.capture(event)
  }
}
