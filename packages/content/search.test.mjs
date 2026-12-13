import { test } from 'node:test'
import assert from 'node:assert/strict'
import { searchIndexes } from './search.mjs'

test('only paired mods include the other audience and only within their own section', () => {
  const pages = [
    { section: '/mod/core', path: '/mod/core', audienceSwitch: { target: 'dev' }, passages: [] },
    { section: '/mod/core-tools', path: '/mod/core-tools', passages: [] },
    { section: 'guides', path: '/guide/start', passages: [] },
  ]
  const otherPages = ['/mod/core', '/mod/core/api', '/mod/core-tools/install', '/', '/blog']
    .map(path => ({ path, passages: [] }))
  const indexes = searchIndexes('gg', pages, otherPages)
  assert.deepEqual(indexes.get('/mod/core').map(entry => [entry.site, entry.path]), [
    ['gg', '/mod/core'],
    ['dev', '/mod/core'],
    ['dev', '/mod/core/api'],
  ])
  assert.equal(indexes.get('/mod/core-tools').length, 1)
  assert.equal(indexes.get('guides').length, 1)
})

test('header search includes standalone pages but excludes the opposite site', () => {
  const pages = [
    { section: null, path: '/blog/news', passages: [] },
    { section: '/mod/core', path: '/mod/core', audienceSwitch: { target: 'dev' }, passages: [] },
  ]
  const indexes = searchIndexes('gg', pages, [{ path: '/mod/core/api', passages: [] }])
  assert.deepEqual(indexes.get('site').map(entry => entry.path), ['/blog/news', '/mod/core'])
})
