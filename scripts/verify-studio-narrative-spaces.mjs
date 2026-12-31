import { readFile } from 'node:fs/promises'

const componentPath = new URL('../app/pages/studio/projects/[slug]/index.vue', import.meta.url)
const component = await readFile(componentPath, 'utf8')

const expectedSpaces = [
  ['books', '/books'],
  ['characters', '/characters'],
  ['scenes', '/scenes'],
  ['timeline', '/timeline'],
]

for (const [key, path] of expectedSpaces) {
  if (!component.includes(`key: '${key}'`)) {
    throw new Error(`Missing narrative space: ${key}`)
  }
  if (!component.includes(`/${'studio/projects/${slug.value}'}${path}`)) {
    throw new Error(`Missing scoped route for ${key}`)
  }
}

if (!component.includes('aria-labelledby="narrative-spaces-heading"')) {
  throw new Error('Narrative spaces section needs an accessible label')
}

if (!component.includes('aria-labelledby="workspace-shortcuts-heading"') || !component.includes("t('studio.project.workspaceShortcuts')")) {
  throw new Error('Workspace shortcuts need a localized accessible heading')
}

if (!component.includes('data.value?.project?.can_manage === true')) {
  throw new Error('Project management controls must deny access until the API confirms it')
}

if (!component.includes(':aria-label="space.ariaLabel"')) {
  throw new Error('Narrative space links need descriptive accessible names')
}

const spaceStates = [
  ['books', 'booksCount.value', 'booksPending.value', 'booksError.value', 'booksData.value?.books'],
  ['characters', 'charactersData.value?.characters?.length || 0', 'charactersPending.value', 'charactersError.value', 'charactersData.value?.characters'],
  ['scenes', 'scenesData.value?.scenes?.length || 0', 'scenesPending.value', 'scenesError.value', 'scenesData.value?.scenes'],
  ['timeline', 'timelineData.value?.events?.length || 0', 'timelinePending.value', 'timelineError.value', 'timelineData.value?.events'],
]

for (const [key, count, pending, error, collection] of spaceStates) {
  if (!component.includes(`count: ${count}`)) {
    throw new Error(`Narrative space must expose a real count for ${key}`)
  }
  if (!component.includes(`pending: ${pending}`)) {
    throw new Error(`Narrative space must expose loading state for ${key}`)
  }
  if (!component.includes(`!${pending} && !${error} && Array.isArray(${collection})`)) {
    throw new Error(`Narrative space must fail closed on API errors for ${key}`)
  }
}

if (!component.includes('space.available ? space.count : "—"')) {
  throw new Error('Narrative spaces must show a real count only when data is available')
}

if (!component.includes("'studio.project.narrativeSpaceLoading'") || !component.includes("'studio.project.narrativeSpaceUnavailable'")) {
  throw new Error('Narrative space links must distinguish loading and unavailable counts')
}

if (component.includes(':aria-label="space.available ? space.ariaLabel : space.label"')) {
  throw new Error('Narrative space links must keep their descriptive accessible names when counts are unavailable')
}

if (!component.includes('!canManage.value || error.value || !narrativeSpaces.value.every(space => space.available)')) {
  throw new Error('Next narrative action must fail closed for read-only, project-error, or unavailable spaces')
}

if (!component.includes('return narrativeSpaces.value.find(space => space.count === 0) || null')) {
  throw new Error('Next narrative action must target a genuinely empty available space')
}

if (!component.includes(':aria-busy="narrativeSpacesLoading"')) {
  throw new Error('Narrative spaces need to expose their loading state')
}

if (!component.includes('motion-reduce:animate-none')) {
  throw new Error('Narrative space loading indicator must respect reduced motion')
}

if (!component.includes('role="status" aria-live="polite" aria-atomic="true"')) {
  throw new Error('Narrative spaces need to announce loading and resolved counts')
}

const shortcutFocusClass = 'class="card focus-ring transition-colors hover:bg-surface2"'
if ((component.match(new RegExp(shortcutFocusClass, 'g')) || []).length !== 6) {
  throw new Error('Workspace shortcuts must expose visible keyboard focus states')
}

const shortcutDescriptions = ['books', 'characters', 'scenes', 'timeline', 'glossary', 'todos']
for (const shortcut of shortcutDescriptions) {
  const hintId = `workspace-${shortcut}-hint`
  if (!component.includes(`aria-describedby="${hintId}"`) || !component.includes(`id="${hintId}"`)) {
    throw new Error(`Workspace shortcut needs an associated description: ${shortcut}`)
  }
}

const readOnlyFields = [
  'form.title',
  'form.status',
  'form.title_en',
  'form.title_pt',
  'form.logline',
  'form.pitch',
]

for (const field of readOnlyFields) {
  const fieldPattern = new RegExp(`v-model="${field}"[^>]*:disabled="!canManage"`)
  if (!fieldPattern.test(component)) {
    throw new Error(`Read-only project field must be disabled: ${field}`)
  }
}

const labeledFields = [
  ['project-title', 'form.title'],
  ['project-status', 'form.status'],
  ['project-title-en', 'form.title_en'],
  ['project-title-pt', 'form.title_pt'],
  ['project-logline', 'form.logline'],
  ['project-pitch', 'form.pitch'],
]

for (const [id, model] of labeledFields) {
  if (!component.includes(`for="${id}"`) || !component.includes(`id="${id}" v-model="${model}"`)) {
    throw new Error(`Project field needs an explicit label association: ${model}`)
  }
}

for (const locale of ['fr', 'en', 'pt']) {
  const localePath = new URL(`../i18n/locales/${locale}.json`, import.meta.url)
  const messages = JSON.parse(await readFile(localePath, 'utf8'))
  const project = messages?.studio?.project
  if (!project?.narrativeSpaces || !project?.narrativeSpacesHint || !project?.narrativeSpaceAria || !project?.narrativeSpaceLoading || !project?.narrativeSpaceUnavailable || !project?.narrativeSpacesLoading) {
    throw new Error(`Missing narrative spaces copy in ${locale}`)
  }
}

console.log('Studio narrative spaces verification passed.')
