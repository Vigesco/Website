import { existsSync, mkdirSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { basename, isAbsolute, join } from 'node:path'
import { addBlog } from './blog.mjs'
import { collect, loadPages } from './import.mjs'
import { audienceSwitch, guideSection } from './sections.mjs'
import { searchIndexes } from './search.mjs'
import audiences from './audiences.json' with { type: 'json' }
import sources from './sources.json' with { type: 'json' }

const site = basename(process.cwd())

function resolveSource(source) {
  const key = 'VIGESCO_' + source.repo.toUpperCase().replaceAll('-', '_') + '_DIR'
  const checkout = process.env[key]
  if (!checkout) return source
  if (!isAbsolute(checkout)) throw Error(`${key} must be an absolute path`)
  console.log(`Reading unpublished ${source.directory} via ${key}=${checkout}`)
  return { ...source, checkout }
}

function pairedPages(pages) {
  const mounts = new Set(pages
    .filter(page => page.audienceSwitch && page.section.startsWith('/mod/'))
    .map(page => page.section.slice(1)))
  if (!mounts.size) return []

  const target = site === 'gg' ? 'dev' : 'gg'
  const inputs = sources[target]
    .filter(source => mounts.has(source.mount))
    .map(resolveSource)
    // Local previews may contain only the current audience's unpublished docs.
    .filter(source => !source.checkout || existsSync(join(source.checkout, source.directory)))
  return loadPages(join('..', target, 'content'), inputs).values()
}

const pages = collect('content', sources[site].map(resolveSource))
for (const page of pages) {
  page.section = guideSection(site, page.path)
  page.audienceSwitch = audienceSwitch(site, page.section, audiences, sources)
}
if (site === 'gg') addBlog(pages)

const directory = 'public/search'
mkdirSync(directory, { recursive: true })
const stale = new Set(readdirSync(directory).filter(name => name.endsWith('.generated.json')))
const urls = new Map()
for (const [section, entries] of searchIndexes(site, pages, pairedPages(pages))) {
  const name = section.replace('/mod/', 'mod-') + '.generated.json'
  writeFileSync(join(directory, name), JSON.stringify(entries))
  stale.delete(name)
  urls.set(section, '/search/' + name)
}
for (const name of stale) unlinkSync(join(directory, name))

const output = pages.map(({ passages, ...page }) => ({ ...page, searchUrl: urls.get(page.section) }))
writeFileSync('pages.generated.json', JSON.stringify(output))
