import { writeFileSync } from 'node:fs'
import { basename, isAbsolute } from 'node:path'
import { addBlog } from './blog.mjs'
import { collect } from './import.mjs'
import sources from './sources.json' with { type: 'json' }

const site = basename(process.cwd())
const inputs = sources[site].map(source => {
  const key = 'VIGESCO_' + source.repo.toUpperCase().replaceAll('-', '_') + '_DIR'
  const checkout = process.env[key]
  if (!checkout) return source
  if (!isAbsolute(checkout)) throw Error(`${key} must be an absolute path`)
  console.log(`Reading unpublished ${source.directory} via ${key}=${checkout}`)
  return { ...source, checkout }
})

const pages = collect('content', inputs)
if (site === 'gg') addBlog(pages)
writeFileSync('pages.generated.json', JSON.stringify(pages))
