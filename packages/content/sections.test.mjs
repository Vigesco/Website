import assert from 'node:assert/strict'
import { test } from 'node:test'
import { audienceSwitch, guideSection } from './sections.mjs'

test('each mod owns its index and nested guides, even when names overlap', () => {
  for (const site of ['gg', 'dev']) {
    const core = guideSection(site, '/mod/core')
    assert.ok(core)
    assert.equal(guideSection(site, '/mod/core/setup/server'), core)
    assert.notEqual(guideSection(site, '/mod/core-tools/setup'), core)
    assert.notEqual(guideSection(site, '/core'), core)
    assert.equal(guideSection(site, '/mod'), null)
  }
})

test('general guides exclude the landing page and blog while keeping developer and pack indexes', () => {
  const guides = guideSection('gg', '/guide/getting-started')
  assert.ok(guides)
  assert.equal(guideSection('gg', '/guide/install'), guides)
  assert.equal(guideSection('gg', '/modding'), guides)
  for (const path of ['/', '/blog', '/blog/2026-12-13-news']) {
    assert.equal(guideSection('gg', path), null)
  }
  assert.equal(guideSection('dev', '/'), guideSection('dev', '/contributing'))
  assert.equal(guideSection('pack', '/'), guideSection('pack', '/27'))
})

test('switching from a nested guide opens the same mod for the other audience', () => {
  const sources = { gg: [{ mount: 'mod/core' }], dev: [{ mount: 'mod/core' }] }
  const enabled = { '/mod/core': true }
  const section = guideSection('gg', '/mod/core/setup')
  assert.deepEqual(audienceSwitch('gg', section, enabled, sources), { target: 'dev', path: '/mod/core/' })
  assert.deepEqual(audienceSwitch('dev', section, enabled, sources), { target: 'gg', path: '/mod/core/' })
  assert.equal(audienceSwitch('gg', section, { '/mod/core': false }, sources), undefined)
  assert.equal(audienceSwitch('gg', section, enabled, { dev: [{ mount: 'mod/core-tools' }] }), undefined)
})

test('general guides can opt in despite having different homepages', () => {
  assert.equal(audienceSwitch('gg', 'guides', {}, {}), undefined)
  assert.deepEqual(audienceSwitch('gg', 'guides', { guides: true }, {}), { target: 'dev', path: '/' })
  assert.deepEqual(audienceSwitch('dev', 'guides', { guides: true }, {}), {
    target: 'gg', path: '/guide/getting-started/',
  })
})
