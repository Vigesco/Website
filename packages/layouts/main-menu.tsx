'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import sources from '../content/sources.json'
import { Search, SearchIcon } from './search'
import { useSiteOrigin, type Site } from './sites'

type Panel = 'Mods' | 'Packs' | 'Search'
type Destination = { title: string, mount: string, site: Site }

function modLinks(preferred: 'gg' | 'dev') {
  const links = new Map<string, Destination>()
  for (const site of ['gg', 'dev'] as const) {
    for (const { title, mount } of sources[site]) {
      if (!mount.startsWith('mod/')) continue
      if (!links.has(mount) || site === preferred) links.set(mount, { title, mount, site })
    }
  }
  return [...links.values()]
}

const packs: Destination[] = sources.pack.map(({ title, mount }) => ({ title, mount, site: 'pack' }))

/** Keep mod links in the current audience and use the owning site for shared destinations. */
export function MainMenu({ site }: { site: Site }) {
  const origin = useSiteOrigin()
  const path = usePathname()
  const nav = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const trigger = useRef<HTMLElement>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [panel, setPanel] = useState<Panel | null>(null)
  const audience = site === 'dev' ? 'dev' : 'gg'

  function href(target: Site, route: string) {
    return target === site ? route : origin(target) + route
  }

  function close() {
    setPanel(null)
    setMobileOpen(false)
  }

  useEffect(() => {
    if (!panel && !mobileOpen) return
    function dismiss(event: Event) {
      if (event.target instanceof Node && !nav.current?.contains(event.target)) close()
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [panel, mobileOpen])

  function toggle(name: Panel, button: HTMLButtonElement) {
    trigger.current = button
    setPanel(panel === name ? null : name)
    if (name === 'Search') setMobileOpen(false)
  }

  function dropdown(name: 'Mods' | 'Packs', links: Destination[]) {
    const expanded = panel === name
    const active = name === 'Mods' ? path.startsWith('/mod/') : site === 'pack'
    const directory = name === 'Mods' ? href(audience, '/mod/') : href('pack', '/')
    const label = (
      <>
        {name}
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path d="m2 5 5 5 5-5" stroke="currentColor" strokeWidth="1.75" fill="none" />
        </svg>
      </>
    )

    function open(link: HTMLAnchorElement) {
      trigger.current = link
      setPanel(name)
    }

    return (
      <div className="menu-group"
        onPointerLeave={event => {
          if (event.pointerType === 'mouse' && expanded && !mobileOpen) setPanel(null)
        }}
        onBlur={event => {
          if (expanded && !event.currentTarget.contains(event.relatedTarget)) setPanel(null)
        }}>
        <a className="directory-link" href={directory} aria-expanded={expanded} aria-controls={name}
          aria-current={active ? 'location' : undefined}
          onPointerEnter={event => {
            if (event.pointerType === 'mouse' && panel !== 'Search') open(event.currentTarget)
          }}
          onFocus={event => {
            if (event.currentTarget.matches(':focus-visible')) open(event.currentTarget)
          }}>
          {label}
        </a>
        <button aria-expanded={expanded} aria-controls={name} className={active ? 'selected' : undefined}
          onClick={event => toggle(name, event.currentTarget)}>
          {label}
        </button>
        <div id={name} className="menu-panel" hidden={!expanded}>
          <a className="all-link" href={directory}>{name === 'Mods' ? 'All mods' : 'All packs'}</a>
          {links.map(link => (
            <a key={link.mount} href={href(link.site, '/' + link.mount + '/')}>{link.title}</a>
          ))}
        </div>
      </div>
    )
  }

  const start = audience === 'dev' ? '/' : '/guide/getting-started/'
  return (
    <nav className="main-menu" aria-label="Main" ref={nav}
      onClick={event => {
        if (event.target instanceof Element && event.target.closest('a')) close()
      }}
      onKeyDown={event => {
        if (event.key !== 'Escape') return
        if (panel) {
          trigger.current?.focus()
          setPanel(null)
        } else if (mobileOpen) {
          close()
          menuButton.current?.focus()
        }
      }}>
      <button className="menu-toggle" ref={menuButton} aria-label="Menu" aria-controls="site-links"
        aria-expanded={mobileOpen} onClick={() => {
          setPanel(null)
          setMobileOpen(!mobileOpen)
        }}>
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <path d={mobileOpen ? 'M5 5l14 14M19 5 5 19' : 'M2 5h20M2 12h20M2 19h20'} stroke="currentColor" strokeWidth="2" />
        </svg>
      </button>
      <div id="site-links" className="site-links" data-open={mobileOpen}>
        <a href={href(audience, start)} aria-current={site === audience && path === start ? 'page' : undefined}>
          Getting Started
        </a>
        {dropdown('Mods', modLinks(audience))}
        {dropdown('Packs', packs)}
        <a href={href('gg', '/blog/')} aria-current={path.startsWith('/blog/') ? 'location' : undefined}>Blog</a>
      </div>
      <button className="menu-search" aria-label="Search" aria-expanded={panel === 'Search'}
        onClick={event => toggle('Search', event.currentTarget)}>
        <SearchIcon />
      </button>
      {panel === 'Search' && (
        <div className="menu-panel site-search" role="search">
          <Search label="Search this site" searchUrl="/search/site.generated.json" autoFocus />
        </div>
      )}
    </nav>
  )
}
