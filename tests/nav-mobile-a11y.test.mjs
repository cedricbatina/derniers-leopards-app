import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const root = new URL('../', import.meta.url)

const component = await readFile(new URL('app/components/NavMobile.vue', root), 'utf8')

assert.match(component, /:aria-label="t\('nav\.menu'\)"/)
assert.match(component, /:aria-expanded="open \? 'true' : 'false'"/)
assert.match(component, /aria-controls="mobile-navigation"/)
assert.match(component, /aria-haspopup="true"/)
assert.match(component, /id="mobile-navigation"/)
assert.match(component, /@keydown\.esc="open=false"/)

for (const locale of ['fr', 'en', 'pt']) {
  const messages = JSON.parse(await readFile(new URL(`i18n/locales/${locale}.json`, root), 'utf8'))
  assert.equal(typeof messages.nav?.menu, 'string', `${locale} nav.menu is required`)
  assert.notEqual(messages.nav.menu.trim(), '', `${locale} nav.menu must not be empty`)
}

console.log('nav-mobile-a11y: PASS')
