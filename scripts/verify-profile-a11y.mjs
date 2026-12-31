import assert from 'node:assert/strict'
import fs from 'node:fs'

const source = fs.readFileSync(new URL('../app/pages/profile/index.vue', import.meta.url), 'utf8')

const controls = [
  ['profile-display-name', 'editForm.display_name'],
  ['profile-first-name', 'editForm.first_name'],
  ['profile-last-name', 'editForm.last_name'],
  ['profile-bio', 'editForm.bio'],
  ['profile-website', 'editForm.website'],
  ['profile-locale', 'editForm.locale'],
  ['profile-timezone', 'editForm.timezone'],
]

for (const [id, model] of controls) {
  assert.match(source, new RegExp(`for="${id}"`), `label for ${id}`)
  assert.match(source, new RegExp(`id="${id}"[\\s\\S]*?${model}`), `control ${id}`)
}

assert.match(source, /role="region" aria-labelledby="profile-edit-heading"/)
assert.match(source, /id="profile-edit-heading"/)
assert.match(source, /role="status" aria-live="polite"/)
assert.match(source, /:aria-busy="saving"/)
assert.match(source, /role="alert"/)
assert.match(source, /saveError\.value = err\?\.data\?\.message/)

console.log(`profile-a11y: PASS (${controls.length + 6} assertions)`)
