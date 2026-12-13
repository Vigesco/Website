/** Pages with the same section share a guide sidebar. Standalone pages have none. */
export function guideSection(site, path) {
  if (site === 'pack') return 'packs'
  if (site === 'gg' && path === '/') return null

  const [, segment, mod] = path.split('/')
  if (segment === 'blog') return null
  if (segment === 'mod') return mod ? '/mod/' + mod : null
  return 'guides'
}

/** Switch at section roots because the two audiences can have different subpages. */
export function audienceSwitch(site, section, enabled, sources) {
  if (site !== 'gg' && site !== 'dev') return
  if (!section || !enabled[section]) return

  const target = site === 'gg' ? 'dev' : 'gg'
  if (section === 'guides') {
    return { target, path: target === 'gg' ? '/guide/getting-started/' : '/' }
  }

  const hasTarget = sources[target].some(source => '/' + source.mount === section)
  if (hasTarget) return { target, path: section + '/' }
}
