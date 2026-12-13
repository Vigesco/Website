import { useSyncExternalStore } from 'react'

export const sites = {
  gg: { label: 'Players', domain: 'vigesco.gg', port: 3000 },
  dev: { label: 'Developers', domain: 'dev.vigesco.gg', port: 3001 },
  pack: { label: 'Modpacks', domain: 'pack.vigesco.gg', port: 3002 },
}

export type Site = keyof typeof sites

// The hostname doesn't change during a document's lifetime.
const subscribe = () => () => {}

/** Preserve the preview hostname when switching ports, including over Tailscale. */
export function useSiteOrigin() {
  const host = useSyncExternalStore(subscribe, () => location.hostname, () => 'localhost')
  return (site: Site) => {
    const { domain, port } = sites[site]
    if (process.env.NODE_ENV === 'development') return `http://${host}:${port}`
    return `https://${domain}`
  }
}
