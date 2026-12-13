import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { addBlog } from './blog.mjs'
import { collect } from './import.mjs'

test('lists only posts, newest first, with plain text excerpts', t => {
  const site = mkdtempSync(join(tmpdir(), 'blog-test-'))
  t.after(() => rmSync(site, { recursive: true, force: true }))
  mkdirSync(join(site, 'blog'))
  writeFileSync(join(site, 'index.md'), '# Home')
  writeFileSync(join(site, 'blog/index.md'), '# Blog')
  writeFileSync(join(site, 'blog/2026-01-01-first.md'), '# First\n\nHello')
  writeFileSync(join(site, 'blog/2026-12-01-second.md'), '# Second\n\nSee **our** [home](../index.md).\n\nMore')
  const pages = collect(site, [])
  addBlog(pages)
  const { posts } = pages.find(page => page.path === '/blog')
  assert.deepEqual(posts.map(post => post.title), ['Second', 'First'])
  assert.equal(posts[0].summary, 'See our home.')
  assert.equal(pages.find(page => page.path === posts[0].path).date, '2026-12-01')
})

test('rejects invalid post dates and missing excerpts', () => {
  for (const path of ['/blog/undated', '/blog/2026-02-29-post', '/blog/2026-13-01-post']) {
    assert.throws(() => addBlog([{ path: '/blog' }, { path }]), /valid date/)
  }
  assert.throws(() => addBlog([{ path: '/blog' }, { path: '/blog/2026-12-01-post' }]), /paragraph/)
})
