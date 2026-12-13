import { guideSection } from './sections.mjs'

function searchEntry(page, site) {
  const passages = page.passages.map(({ text, ...heading }) => ({
    ...heading,
    text: text.replace(/\s+/g, ' ').trim(),
  }))
  return { title: page.title, path: page.path, passages, site }
}

/** Keep each index local to a section. Only paired mods share search across sites. */
export function searchIndexes(site, pages, otherPages) {
  const siteEntries = pages.map(page => searchEntry(page, site))
  const indexes = new Map([['site', siteEntries]])
  const paired = new Set()
  const target = site === 'gg' ? 'dev' : 'gg'
  for (const [index, page] of pages.entries()) {
    const { section, audienceSwitch } = page
    if (!section) continue
    if (!indexes.has(section)) indexes.set(section, [])
    indexes.get(section).push(siteEntries[index])
    if (section.startsWith('/mod/') && audienceSwitch) paired.add(section)
  }
  for (const page of otherPages) {
    const section = guideSection(target, page.path)
    if (paired.has(section)) indexes.get(section).push(searchEntry(page, target))
  }
  return indexes
}
