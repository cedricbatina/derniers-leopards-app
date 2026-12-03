import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const page = await readFile(new URL('../app/pages/explore/writing/index.vue', import.meta.url), 'utf8')

assert.match(page, /useSeoMeta/)
assert.match(page, /application\/ld\+json/)
assert.match(page, /const ogImage/)
assert.match(page, /ogImage: \(\) => ogImage\.value/)
assert.match(page, /twitterImage: \(\) => ogImage\.value/)
assert.match(page, /to: '\/studio\/projects'/)
assert.match(page, /to: '\/explore\/structuring'/)
assert.match(page, /to: '\/explore\/access'/)
assert.match(page, /<ol class="grid gap-4 lg:grid-cols-3 writing-steps"/)
assert.match(page, /v-for="\(step, index\) in steps"/)
assert.match(page, /writing-step-number/)
assert.match(page, /focus-ring/)

console.log('Explore writing page contract: PASS')
