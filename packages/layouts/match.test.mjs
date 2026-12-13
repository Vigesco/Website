import assert from 'node:assert/strict'
import { test } from 'node:test'
import { search } from './match.ts'

const guide = {
  site: 'gg', path: '/guide/getting-started', title: 'Getting started',
  passages: [
    { id: 'install', heading: 'Before you install', text: 'Check your mod loader.' },
    { id: 'backup', heading: 'Backups', text: 'Back up your saves.' },
  ],
}

test('opens the matching heading when it contains all terms outside the title', () => {
  const [hit] = search([guide], 'getting BACKUPS saves')
  assert.equal(hit.href, '/guide/getting-started/#backup')
  assert.equal(hit.heading, 'Backups')
})

test('terms can span sections of one page but cannot span pages', () => {
  const [hit] = search([guide], 'mod loader saves')
  assert.equal(hit.href, '/guide/getting-started/')
  assert.equal(hit.heading, undefined)
  const split = guide.passages.map(passage => ({ ...guide, passages: [passage] }))
  assert.deepEqual(search(split, 'mod loader saves'), [])
})
