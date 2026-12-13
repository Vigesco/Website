'use client'

import { usePathname } from 'next/navigation'
import { useSiteOrigin } from './sites'
import { pageUrl } from './match'
import { Search } from './search'
import type { Page } from './pages'

type Entry = Pick<Page, 'path' | 'title'>
type NavigationProps = {
  entries: Entry[]
  searchUrl: string
  audienceSwitch?: Page['audienceSwitch']
}

function AudienceSelector({ target, path }: NonNullable<Page['audienceSwitch']>) {
  return (
    <div className="audience" role="group" aria-label="Documentation audience">
      {(['gg', 'dev'] as const).map(site => {
        const label = site === 'gg' ? 'Player' : 'Developer'
        if (site === target) return <a key={site} href={path}>{label}</a>
        return <span key={site} aria-current="true">{label}</span>
      })}
    </div>
  )
}

/** Keep sidebar links and search scoped to the current guide section. */
export function Navigation({ entries, searchUrl, audienceSwitch }: NavigationProps) {
  const current = usePathname().replace(/\/$/, '') || '/'
  const siteOrigin = useSiteOrigin()
  const paired = audienceSwitch?.path.startsWith('/mod/')
  const scope = entries.find(entry => pageUrl(entry.path) === audienceSwitch?.path)?.title
  const label = paired && scope ? 'Search ' + scope : 'Search guides'

  return (
    <nav className="guides" aria-label="Guides">
      {audienceSwitch && (
        <AudienceSelector target={audienceSwitch.target} path={siteOrigin(audienceSwitch.target) + audienceSwitch.path} />
      )}
      <Search label={label} searchUrl={searchUrl} target={paired ? audienceSwitch?.target : undefined}>
        <ul>
          {entries.map(entry => (
            <li key={entry.path}>
              <a href={pageUrl(entry.path)} aria-current={entry.path === current ? 'page' : undefined}>
                {entry.title}
              </a>
            </li>
          ))}
        </ul>
      </Search>
    </nav>
  )
}
