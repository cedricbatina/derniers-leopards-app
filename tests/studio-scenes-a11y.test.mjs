import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'

const page = fs.readFileSync(
  new URL('../app/pages/studio/projects/[slug]/scenes/index.vue', import.meta.url),
  'utf8',
)

test('studio scenes form controls are explicitly labelled', () => {
  for (const id of [
    'scenes-trashed',
    'scenes-search',
    'scenes-chapter-filter',
    'scene-chapter',
    'scene-number',
    'scene-title',
    'scene-slug',
    'scene-summary',
  ]) {
    assert.match(page, new RegExp(`id=["']${id}["']`))
  }

  assert.match(page, /role="status" aria-live="polite"/)
  assert.match(page, /:disabled="creating" :aria-busy="creating"/)
  assert.match(page, /:aria-label="`\$\{t\('common\.delete'\)\}/)
  assert.match(page, /:aria-label="`\$\{t\('common\.restore'\)\}/)
})
