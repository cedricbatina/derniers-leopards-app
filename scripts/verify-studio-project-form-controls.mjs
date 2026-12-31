import fs from 'node:fs'

const file = 'app/pages/studio/projects/index.vue'
const source = fs.readFileSync(file, 'utf8')

const checks = [
  ['create panel has a name', /aria-labelledby="create-project-title"/.test(source) && /id="create-project-title"/.test(source)],
  ['title field is labelled', /for="new-project-title"/.test(source) && /id="new-project-title"/.test(source)],
  ['slug field is labelled', /for="new-project-slug"/.test(source) && /id="new-project-slug"/.test(source)],
  ['status field is labelled', /for="new-project-status"/.test(source) && /id="new-project-status"/.test(source)],
  ['logline field is labelled', /for="new-project-logline"/.test(source) && /id="new-project-logline"/.test(source)],
  ['load error is announced', /role="alert"/.test(source)],
]

const failures = checks.filter(([, passed]) => !passed)
for (const [name, passed] of checks) console.log(`${passed ? 'PASS' : 'FAIL'} ${name}`)
if (failures.length) process.exitCode = 1
