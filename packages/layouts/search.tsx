'use client'

import { useState, type ReactNode } from 'react'
import type { Site } from './sites'
import { useSiteOrigin } from './sites'

type SearchEntry = {
  title: string
  path: string
  site: Site
  passages: { text: string, heading?: string, id?: string }[]
}

type SearchProps = {
  label: string
  searchUrl: string
  target?: Site
  autoFocus?: boolean
  children?: ReactNode
}

/** Magnifying glass for the header trigger and search fields. */
export function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="8" cy="8" r="5.5" />
      <path d="M12 12l5 5" />
    </svg>
  )
}

/** Keep root links and nested static exports on their canonical paths. */
export function pageUrl(path: string) {
  return path === '/' ? '/' : path + '/'
}

function search(entries: SearchEntry[], term: string) {
  const words = term.toLowerCase().split(/\s+/)
  return entries.flatMap(entry => {
    const page = (entry.title + ' ' + entry.path).toLowerCase()
    const passage = entry.passages.find(({ heading, text }) => {
      const content = ((heading ?? '') + ' ' + text).toLowerCase()
      return words.every(word => page.includes(word) || content.includes(word))
    })
    if (!passage) return []

    const fragment = passage.id ? '#' + passage.id : ''
    return [{ ...entry, href: pageUrl(entry.path) + fragment, heading: passage.heading }]
  })
}

/** Fetch the selected index on demand and restore the default links when cleared. */
export function Search({ label, searchUrl, target, autoFocus, children }: SearchProps) {
  const siteOrigin = useSiteOrigin()
  const origin = target ? siteOrigin(target) : ''
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState<SearchEntry[] | 'loading' | 'failed'>()
  const term = query.trim()
  const results = term && Array.isArray(index) ? search(index, term) : []

  async function loadIndex() {
    if (index && index !== 'failed') return
    setIndex('loading')
    try {
      const response = await fetch(searchUrl)
      if (!response.ok) throw Error('Search index unavailable')
      setIndex(await response.json())
    } catch {
      setIndex('failed')
    }
  }

  return (
    <>
      <label className="search">
        <SearchIcon />
        <input type="search" aria-label={label} placeholder={label} value={query} autoFocus={autoFocus}
          onChange={event => {
            setQuery(event.target.value)
            if (event.target.value.trim()) void loadIndex()
          }} />
      </label>
      {!term && children}
      {term && (
        <div className="results" aria-live="polite">
          {index === 'loading' && <p>Searching…</p>}
          {index === 'failed' && <p>Search unavailable. <button onClick={loadIndex}>Retry</button></p>}
          {Array.isArray(index) && !results.length && <p>No matching pages</p>}
          <ul>
            {results.map(result => {
              const href = result.site === target ? origin + result.href : result.href
              return (
                <li key={href}>
                  <a href={href}>
                    {target && <small>{result.site === 'dev' ? 'Developer' : 'Player'}</small>}
                    {result.title}
                    {result.heading && <span>{result.heading}</span>}
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </>
  )
}
