import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const page = await readFile(new URL('../app/pages/explore/writing/index.vue', import.meta.url), 'utf8')

assert.match(page, /useSeoMeta/)
assert.match(page, /application\/ld\+json/)
assert.match(page, /to: '\/studio\/projects'/)
assert.match(page, /to: '\/explore\/structuring'/)
assert.match(page, /to: '\/explore\/access'/)
assert.match(page, /v-for="step in steps"/)
assert.match(page, /focus-ring/)

console.log('Explore writing page contract: PASS')
