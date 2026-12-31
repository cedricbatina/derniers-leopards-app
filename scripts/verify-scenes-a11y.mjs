import assert from 'node:assert/strict'
import fs from 'node:fs'

const source = fs.readFileSync(new URL('../app/pages/studio/projects/[slug]/scenes/index.vue', import.meta.url), 'utf8')

const controls = [
  'scenes-trashed',
  'scenes-search',
  'scenes-chapter-filter',
  'scenes-new-chapter',
  'scenes-number',
  'scenes-title',
  'scenes-slug',
  'scenes-summary',
]

for (const id of controls) {
  assert.match(source, new RegExp(`id="${id}"`), `control ${id}`)
}

for (const id of controls.slice(1)) {
  assert.match(source, new RegExp(`for="${id}"`), `label for ${id}`)
}

assert.match(source, /role="alert"/)
assert.match(source, /role="status" aria-live="polite" aria-atomic="true"/)
assert.match(source, /aria-label="`\$\{t\('common\.delete'\)\}/)
assert.match(source, /aria-label="`\$\{t\('common\.restore'\)\}/)

console.log(`scenes-a11y: PASS (${controls.length + 4} assertions)`)
