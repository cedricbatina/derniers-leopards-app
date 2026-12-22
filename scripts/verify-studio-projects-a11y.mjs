import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const page = await readFile(new URL('../app/pages/studio/projects/index.vue', import.meta.url), 'utf8')

for (const id of ['studio-project-search', 'studio-project-status', 'studio-project-trash']) {
  assert.match(page, new RegExp(`id=\\"${id}\\"`), `missing control id: ${id}`)
}

assert.match(page, /for=\"studio-project-search\"/)
assert.match(page, /for=\"studio-project-status\"/)
assert.match(page, /role=\"status\" aria-live=\"polite\" aria-atomic=\"true\"/)

console.log('studio-projects-a11y: PASS')
