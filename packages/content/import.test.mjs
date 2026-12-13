import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { collect } from './import.mjs'

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'docs-test-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const local = join(root, 'site')
  mkdirSync(local)
  writeFileSync(join(local, 'index.md'), '# Guides')
  return local
}

test('imports only the selected audience, nests routes and escapes raw HTML', t => {
  const local = fixture(t)
  writeFileSync(join(local, '27.md'), '# Fallback')
  const repo = join(local, '..', 'repo')
  const directory = 'docs/pack'
  const folder = join(repo, directory)
  mkdirSync(join(folder, 'play'), { recursive: true })
  writeFileSync(join(repo, 'private.md'), '# Unrelated')
  writeFileSync(join(folder, 'index.md'), '# Pack\n\n[Read](play/start.md#tips)')
  writeFileSync(join(folder, 'play/start.md'), '# Play\n\n## Tips\n\n<script>alert(1)</script>\n\n## Tips')
  const git = (...args) => execFileSync('git', args, { cwd: repo })
  git('init', '-q', '-b', 'main')
  git('add', '.')
  git('-c', 'user.name=Test', '-c', 'user.email=test@example.org', 'commit', '-qm', 'docs')
  const source = { directory, mount: '27', ref: 'main' }
  const pages = collect(local, [source], () => repo)
  assert.deepEqual(pages.map(p => p.path), ['/', '/27', '/27/play/start'])
  assert.match(pages[1].html, /href="\/27\/play\/start\/#tips"/)
  assert.doesNotMatch(pages[2].html, /<script>/)
  assert.deepEqual(pages[2].headings.map(h => h.id), ['tips', 'tips-2'])
  const missing = { ...source, directory: 'docs/other' }
  assert.throws(() => collect(local, [missing], () => repo))
  assert.equal(collect(local, [{...missing, optional: true}], () => repo)[1].title, 'Fallback')
})

test('rejects missing titles, dangling Markdown links and duplicate routes', t => {
  const local = fixture(t)
  const file = join(local, 'guide.md')
  writeFileSync(file, 'Untitled')
  assert.throws(() => collect(local, []), /title/)
  writeFileSync(file, '# Guide\n\n[Missing](other.md)')
  assert.throws(() => collect(local, []), /Broken link/)
  mkdirSync(join(local, 'guide'))
  writeFileSync(join(local, 'guide/index.md'), '# Duplicate')
  assert.throws(() => collect(local, []), /Duplicate route/)
})

test('uses visible heading text and checks section links across and within pages', t => {
  const local = fixture(t)
  const index = join(local, 'index.md')
  writeFileSync(join(local, 'guide.md'), '# Start **here**\n\n## Run `just` with [help](index.md)\n\n[Again](#run-just-with-help)')
  writeFileSync(index, '# Home\n\n[Read](guide.md#run-just-with-help)')
  const guide = collect(local, [])[1]
  assert.equal(guide.title, 'Start here')
  assert.deepEqual(guide.headings, [{ text: 'Run just with help', id: 'run-just-with-help', level: 'h2' }])
  for (const target of ['guide.md#removed', '#absent', '../../index.md']) {
    writeFileSync(index, '# Home\n\n[Read](' + target + ')')
    assert.throws(() => collect(local, []), /Broken link/)
  }
  writeFileSync(index, '# Home\n\n![Example](shot.png)')
  assert.throws(() => collect(local, []), /HTTPS/)
})

test('reads unpublished changes without Git and fails on a missing local source', t => {
  const local = fixture(t)
  const checkout = join(local, '..', 'working-copy')
  const source = { mount: 'core', directory: 'docs/players', checkout, optional: true }
  const offline = () => assert.fail('contacted remote')
  assert.throws(() => collect(local, [source], offline), /ENOENT/)
  const directory = join(checkout, source.directory)
  mkdirSync(directory, { recursive: true })
  writeFileSync(join(directory, 'index.md'), '# Uncommitted')
  assert.equal(collect(local, [source], offline)[1].title, 'Uncommitted')
  writeFileSync(join(directory, 'index.md'), '# Revised')
  assert.equal(collect(local, [source], offline)[1].title, 'Revised')
})

test('keeps mod guides separate from top-level pages with the same name', t => {
  const local = fixture(t)
  mkdirSync(join(local, 'mod'))
  writeFileSync(join(local, 'core.md'), '# General')
  writeFileSync(join(local, 'mod/core.md'), '# Fallback')
  const checkout = join(local, '..', 'repo')
  const source = { mount: 'mod/core', directory: 'docs/players', checkout }
  const folder = join(checkout, source.directory)
  mkdirSync(folder, { recursive: true })
  writeFileSync(join(folder, 'index.md'), '# Core\n\n[Setup](setup.md)')
  writeFileSync(join(folder, 'setup.md'), '# Setup')

  const pages = collect(local, [source])
  assert.deepEqual(pages.map(p => [p.path, p.title]), [
    ['/', 'Guides'],
    ['/core', 'General'],
    ['/mod/core', 'Core'],
    ['/mod/core/setup', 'Setup'],
  ])
  assert.match(pages[2].html, /href="\/mod\/core\/setup\/"/)
  for (const mount of ['mod/../core', 'mod//core', '/mod/core']) {
    assert.throws(() => collect(local, [{ ...source, mount }]), /Invalid mount/)
  }
})

test('indexes visible Markdown and code under the corresponding heading anchor', t => {
  const local = fixture(t)
  writeFileSync(join(local, 'index.md'), [
    '# Home', '', 'See [our **guide**](index.md).', '',
    '## Setup', '', 'Open the `config` folder.', '',
    '## Setup', '', '```', 'enabled = true', '```',
  ].join('\n'))
  const [page] = collect(local, [])
  assert.deepEqual(page.passages.map(p => [p.id, p.text.trim()]), [
    [undefined, 'See our guide.'],
    ['setup', 'Open the config folder.'],
    ['setup-2', 'enabled = true'],
  ])
})
