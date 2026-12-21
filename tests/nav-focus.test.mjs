import { readFile } from 'node:fs/promises'

const layout = await readFile(new URL('../app/layouts/default.vue', import.meta.url), 'utf8')
const nav = layout.match(/<nav[\\s\\S]*?<\\/nav>/)?.[0]

if (!nav) throw new Error('Primary navigation is missing')

const links = [...nav.matchAll(/<NuxtLink[\\s\\S]*?class="([^"]+)"[\\s\\S]*?>/g)]
if (links.length !== 7) throw new Error(`Expected 7 primary navigation links, got ${links.length}`)

for (const [, classes] of links) {
  if (!classes.split(/\\s+/).includes('focus-ring')) {
    throw new Error(`Primary navigation link lacks visible focus styling: ${classes}`)
  }
}

console.log('Sonekeno primary navigation focus contract passed.')
