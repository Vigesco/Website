'use client'

import { usePathname } from 'next/navigation'
import { useState } from 'react'
import type { Page } from './pages'

type Entry = Pick<Page, 'path' | 'title' | 'headings'>

export function Navigation({ entries }: { entries: Entry[] }) {
  const current = usePathname().replace(/\/$/, '') || '/'
  const [query, setQuery] = useState('')
  const term = query.trim().toLowerCase()
  const results = entries.filter(entry =>
    [entry.title, entry.path, ...entry.headings.map(h => h.text)]
      .some(value => value.toLowerCase().includes(term))
  )

  return (
    <nav className="guides" aria-label="Guides">
      <label className="search">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="8" cy="8" r="5.5" />
          <path d="M12 12l5 5" />
        </svg>
        <input type="search" aria-label="Filter by guide title, path or heading" placeholder="Filter guides"
          value={query} onChange={event => setQuery(event.target.value)} />
      </label>
      <ul>
        {results.map(entry => (
          <li key={entry.path}>
            <a href={entry.path === '/' ? '/' : entry.path + '/'}
              aria-current={entry.path === current ? 'page'
                : entry.path === '/blog' && current.startsWith('/blog/') ? 'location' : undefined}>
              {entry.title}
              {entry.path.split('/').length > 2 && <small>{entry.path}</small>}
            </a>
          </li>
        ))}
      </ul>
      {!results.length && <p role="status">No matching guides</p>}
    </nav>
  )
}
