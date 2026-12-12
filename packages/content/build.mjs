import { writeFileSync } from 'node:fs'
import { basename } from 'node:path'
import { collect } from './import.mjs'
import sources from './sources.json' with { type: 'json' }

const site = basename(process.cwd())
const pages = collect('content', sources[site])
writeFileSync('pages.generated.json', JSON.stringify(pages))
