import { execFileSync } from 'node:child_process'
import { existsSync, lstatSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, posix } from 'node:path'
import MarkdownIt from 'markdown-it'

const markdown = new MarkdownIt({ html: false })
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function route(file) {
  const parts = file.slice(0, -3).split('/')
  if (!parts.every(part => slug.test(part))) throw Error(`Invalid page path: ${file}`)
  if (parts.at(-1) === 'index') parts.pop()
  return '/' + parts.join('/')
}

function visibleText(token) {
  return token.children.map(child => {
    if (child.type === 'image') return visibleText(child)
    if (child.type === 'softbreak' || child.type === 'hardbreak') return ' '
    return child.content
  }).join('').trim()
}

function compile(file, source, mount) {
  const tokens = markdown.parse(source, {})
  const title = tokens[0]?.tag === 'h1' && visibleText(tokens[1])
  if (!title) throw Error(`${file} needs a leading # title`)
  const body = tokens.slice(3)
  const headings = []
  const passages = [{ text: '' }]
  const links = []
  for (const [index, token] of body.entries()) {
    if (token.type === 'heading_open') {
      if (token.tag === 'h1') throw Error(`Duplicate title in ${file}`)
      const text = visibleText(body[index + 1])
      const base = text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section'
      let id = base
      for (let n = 2; headings.some(h => h.id === id); n++) id = base + '-' + n
      token.attrSet('id', id)
      headings.push({ id, text, level: token.tag })
      passages.push({ id, heading: text, text: '' })
    } else if (token.type === 'inline' && body[index - 1]?.type !== 'heading_open') {
      passages.at(-1).text += visibleText(token) + ' '
    } else if (token.type === 'fence' || token.type === 'code_block') {
      passages.at(-1).text += token.content + ' '
    }
    for (const child of token.children ?? []) {
      if (child.type === 'image' && !/^https:\/\//i.test(child.attrGet('src'))) {
        throw Error(`Images in ${file} require absolute HTTPS URLs`)
      }
      if (child.type !== 'link_open') continue
      const href = child.attrGet('href')
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) continue
      const [path, hash] = href.split(/#(.*)/s)
      if (path && !path.endsWith('.md')) {
        if (path.startsWith('/')) continue
        throw Error(`Broken link in ${file}: ${href} (expected .md)`)
      }
      const target = !path ? file : path.startsWith('/')
        ? posix.normalize(path).slice(1)
        : posix.join(posix.dirname(file), path)
      if (target.startsWith('../') || (mount && !path.startsWith('/') && !target.startsWith(mount))) {
        throw Error(`Broken link outside docs in ${file}: ${href}`)
      }
      const url = route(target)
      links.push({ url, fragment: decodeURIComponent(hash || '') })
      if (path) child.attrSet('href', url + (url === '/' ? '' : '/') + (hash ? '#' + hash : ''))
    }
  }
  const html = markdown.renderer.render(body, markdown.options, {})
  const summary = body[0]?.type === 'paragraph_open' ? visibleText(body[1]) : undefined
  return { title, html, headings, links, path: route(file), summary, passages }
}

function readTree(directory, prefix = '', mount = prefix) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = join(directory, entry.name)
    if (entry.isDirectory()) return readTree(file, prefix + entry.name + '/', mount)
    if (!entry.isFile() || !entry.name.endsWith('.md')) return []
    return [compile(prefix + entry.name, readFileSync(file, 'utf8'), mount)]
  })
}

function repositoryPages(root, { repo, directory, mount, optional }) {
  let folder = root
  for (const part of directory.split('/')) {
    folder = join(folder, part)
    if (!existsSync(folder) && optional) {
      console.warn(`Using local pages until ${repo}/${directory} exists`)
      return []
    }
    if (!lstatSync(folder).isDirectory()) throw Error(`Invalid directory: ${folder}`)
  }
  const pages = readTree(folder, mount + '/')
  if (!pages.some(page => page.path === '/' + mount)) throw Error(`Missing ${repo}/${directory}/index.md`)
  return pages
}

function fetchPages(source, remote) {
  const { repo, directory, ref } = source
  const tmp = mkdtempSync(join(tmpdir(), 'vigesco-'))
  const git = (...args) => execFileSync('git', args, {
    cwd: tmp, timeout: 90000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  }).toString().trim()
  try {
    git('clone', '--quiet', '--depth=1', '--filter=blob:none', '--no-checkout', '--branch', ref, '--', remote, '.')
    git('sparse-checkout', 'set', '--no-cone', '/' + directory + '/')
    git('checkout', '--quiet', '--detach', 'HEAD')
    console.log(`${repo} @ ${git('rev-parse', 'HEAD')} / ${directory}`)
    return repositoryPages(tmp, source)
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
}

/** Merge imported pages and local introductions before checking site-wide links. */
export function loadPages(local, sources, remote = repo => `https://github.com/Vigesco/${repo}.git`) {
  const pages = new Map()
  function add(page) {
    if (pages.has(page.path)) throw Error(`Duplicate route: ${page.path}`)
    pages.set(page.path, page)
  }
  for (const source of sources) {
    if (!source.mount.split('/').every(part => slug.test(part))) throw Error('Invalid mount')
    if (!source.directory.split('/').every(part => slug.test(part))) {
      throw Error(`Invalid source directory: ${source.directory}`)
    }
    const imported = source.checkout
      ? repositoryPages(source.checkout, { ...source, optional: false })
      : fetchPages(source, remote(source.repo))
    for (const page of imported) add(page)
  }
  for (const page of readTree(local)) {
    // A repository's index replaces its temporary introduction.
    if (pages.has(page.path) && sources.some(s => '/' + s.mount === page.path)) continue
    add(page)
  }
  return pages
}

/** Resolve and validate the full set of pages for a published site. */
export function collect(local, sources, remote) {
  const pages = loadPages(local, sources, remote)
  if (!pages.has('/')) throw Error('Missing home page')
  for (const page of pages.values()) {
    for (const { url, fragment } of page.links) {
      const target = pages.get(url)
      if (!target || (fragment && !target.headings.some(h => h.id === fragment))) {
        throw Error(`Broken link from ${page.path} to ${url}${fragment ? '#' + fragment : ''}`)
      }
    }
  }
  return [...pages.values()].sort((a, b) => a.path.localeCompare(b.path, 'en'))
}
