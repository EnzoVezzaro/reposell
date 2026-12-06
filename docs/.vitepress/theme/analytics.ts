// PostHog product analytics for reposell.dev (project 762673).
// Browser-only; manual page views on route change; no autocapture, no replay.
// Event properties never carry PII (no repo names, tokens, or user input).
import posthog from 'posthog-js'

const POSTHOG_KEY = 'phc_oA9YRYsvPM4TWSAfaGwHzKeXJPsEEQKGunhTkzqALPyt'
const POSTHOG_HOST = 'https://us.i.posthog.com'

let ready = false
let lastPage = ''

export function initAnalytics(): void {
  if (ready || typeof window === 'undefined' || window.location.origin !== 'https://reposell.dev') return
  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    capture_pageview: false,
    capture_pageleave: true,
    autocapture: false,
    disable_session_recording: true,
    disable_surveys: true,
    cross_subdomain_cookie: false,
    before_send: (event) => {
      if (!event?.properties) return event
      const properties = { ...event.properties, agentix_project_id: 'reposell', environment: 'production' }
      for (const key of ['$current_url', '$referrer', '$initial_current_url', '$initial_referrer']) {
        const value = properties[key]
        if (typeof value === 'string') properties[key] = value.split(/[?#]/u)[0]
      }
      return { ...event, properties }
    },
    persistence: 'localStorage+cookie',
  })
  ready = true
}

export function track(event: string, properties: Record<string, string | number | boolean> = {}): void {
  if (!ready) return
  posthog.capture(event, properties)
}

export function trackPageview(): void {
  if (!ready) return
  const { origin, pathname } = window.location
  if (pathname === lastPage) return
  lastPage = pathname
  track('$pageview', { $current_url: origin + pathname })
}
