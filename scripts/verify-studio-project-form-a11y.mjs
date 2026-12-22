import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const component = await readFile(new URL('../app/pages/studio/projects/[slug]/index.vue', import.meta.url), 'utf8')

for (const id of ['project-title', 'project-status', 'project-title-en', 'project-title-pt', 'project-logline', 'project-pitch']) {
  assert.match(component, new RegExp(`for=\\"${id}\\"`), `${id} must have an associated label`)
  assert.match(component, new RegExp(`id=\\"${id}\\"`), `${id} must expose the labelled control id`)
}

assert.match(component, /:aria-busy=\\"saving\\"/, 'save action must expose its busy state')
assert.match(component, /:aria-busy=\\"deleting\\"/, 'delete action must expose its busy state')

console.log('studio-project-form-a11y: PASS')
