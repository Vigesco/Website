import type { Site } from './sites'

export type SearchEntry = {
  title: string
  path: string
  site: Site
  passages: { text: string, heading?: string, id?: string }[]
}

/** Keep root links and nested static exports on their canonical paths. */
export function pageUrl(path: string) {
  return path === '/' ? '/' : path + '/'
}

/** Prefer a precise heading match. Link to the page when terms span multiple sections. */
export function search(entries: SearchEntry[], term: string) {
  const words = term.toLowerCase().split(/\s+/)
  return entries.flatMap(entry => {
    const page = (entry.title + ' ' + entry.path).toLowerCase()
    const remaining = words.filter(word => !page.includes(word))
    const passages = entry.passages.map(({ heading, text }) => ((heading ?? '') + ' ' + text).toLowerCase())
    const match = passages.findIndex(content => remaining.every(word => content.includes(word)))
    if (match === -1 && !remaining.every(word => passages.some(content => content.includes(word)))) return []

    const passage = entry.passages[match]
    const fragment = passage?.id ? '#' + passage.id : ''
    return [{ ...entry, href: pageUrl(entry.path) + fragment, heading: passage?.heading }]
  })
}
