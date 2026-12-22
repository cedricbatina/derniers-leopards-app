import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const page = await readFile(new URL('../app/pages/explore/access.vue', import.meta.url), 'utf8')

assert.match(page, /<section class="space-y-6 sm:space-y-10" aria-labelledby="explore-access-title">/)
assert.match(page, /<h1 id="explore-access-title"/)
assert.equal((page.match(/<h2\b/g) || []).length, 5)
assert.equal((page.match(/<h3\b/g) || []).length, 3)
assert.doesNotMatch(page, /<div class="font-extrabold text-lg title-gradient">/)
assert.doesNotMatch(page, /<div class="font-extrabold title-gradient">/)

console.log('Explore access heading contract: PASS')
