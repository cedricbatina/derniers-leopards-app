<script setup>
definePageMeta({ middleware: ['auth'] })

import { computed, reactive, ref, watchEffect } from 'vue'
import { useLocalePath, useRequestHeaders } from '#imports'

const localePath = useLocalePath()
const { t } = useI18n()
const route = useRoute()
const slug = computed(() => String(route.params.slug || ''))

const { data, pending, refresh, error } = await useFetch(() => `/api/projects/${slug.value}`, {
  $fetch: apiFetch,
  credentials: 'include',
  headers: useRequestHeaders(['cookie']),
})

const { data: booksData, pending: booksPending, error: booksError } = await useFetch(() => `/api/projects/${slug.value}/books`, {
  $fetch: apiFetch,
  credentials: 'include',
  headers: useRequestHeaders(['cookie']),
})

const { data: charactersData, pending: charactersPending, error: charactersError } = await useFetch(() => `/api/projects/${slug.value}/characters`, {
  $fetch: apiFetch,
  credentials: 'include',
  headers: useRequestHeaders(['cookie']),
})

const { data: scenesData, pending: scenesPending, error: scenesError } = await useFetch(() => `/api/projects/${slug.value}/scenes`, {
  $fetch: apiFetch,
  credentials: 'include',
  headers: useRequestHeaders(['cookie']),
})

const { data: timelineData, pending: timelinePending, error: timelineError } = await useFetch(() => `/api/projects/${slug.value}/timeline`, {
  $fetch: apiFetch,
  credentials: 'include',
  headers: useRequestHeaders(['cookie']),
})

const booksCount = computed(() => booksData.value?.books?.length || 0)
const narrativeSpaceAriaLabel = ({ label, hint, count, pending, available }) => t(
  pending
    ? 'studio.project.narrativeSpaceLoading'
    : available
      ? 'studio.project.narrativeSpaceAria'
      : 'studio.project.narrativeSpaceUnavailable',
  { label, count, hint },
)

const narrativeSpaces = computed(() => [
  {
    key: 'books',
    icon: 'mdi:bookshelf',
    count: booksCount.value,
    pending: booksPending.value,
    available: !booksPending.value && !booksError.value && Array.isArray(booksData.value?.books),
    to: `/studio/projects/${slug.value}/books`,
    label: t('studio.project.books'),
    hint: t('studio.project.booksHint'),
    ariaLabel: narrativeSpaceAriaLabel({ label: t('studio.project.books'), count: booksCount.value, hint: t('studio.project.booksHint'), pending: booksPending.value, available: !booksPending.value && !booksError.value && Array.isArray(booksData.value?.books) }),
  },
  {
    key: 'characters',
    icon: 'mdi:account-group-outline',
    count: charactersData.value?.characters?.length || 0,
    pending: charactersPending.value,
    available: !charactersPending.value && !charactersError.value && Array.isArray(charactersData.value?.characters),
    to: `/studio/projects/${slug.value}/characters`,
    label: t('domain.character.plural'),
    hint: t('studio.project.charactersHint'),
    ariaLabel: narrativeSpaceAriaLabel({ label: t('domain.character.plural'), count: charactersData.value?.characters?.length || 0, hint: t('studio.project.charactersHint'), pending: charactersPending.value, available: !charactersPending.value && !charactersError.value && Array.isArray(charactersData.value?.characters) }),
  },
  {
    key: 'scenes',
    icon: 'mdi:movie-open-outline',
    count: scenesData.value?.scenes?.length || 0,
    pending: scenesPending.value,
    available: !scenesPending.value && !scenesError.value && Array.isArray(scenesData.value?.scenes),
    to: `/studio/projects/${slug.value}/scenes`,
    label: t('domain.scene.plural'),
    hint: t('studio.project.scenesHint'),
    ariaLabel: narrativeSpaceAriaLabel({ label: t('domain.scene.plural'), count: scenesData.value?.scenes?.length || 0, hint: t('studio.project.scenesHint'), pending: scenesPending.value, available: !scenesPending.value && !scenesError.value && Array.isArray(scenesData.value?.scenes) }),
  },
  {
    key: 'timeline',
    icon: 'mdi:timeline-text-outline',
    count: timelineData.value?.events?.length || 0,
    pending: timelinePending.value,
    available: !timelinePending.value && !timelineError.value && Array.isArray(timelineData.value?.events),
    to: `/studio/projects/${slug.value}/timeline`,
    label: t('domain.timeline.plural'),
    hint: t('studio.project.timelineHint'),
    ariaLabel: narrativeSpaceAriaLabel({ label: t('domain.timeline.plural'), count: timelineData.value?.events?.length || 0, hint: t('studio.project.timelineHint'), pending: timelinePending.value, available: !timelinePending.value && !timelineError.value && Array.isArray(timelineData.value?.events) }),
  },
])
const narrativeSpacesLoading = computed(() => narrativeSpaces.value.some(space => space.pending))
const narrativeSpacesSummary = computed(() => narrativeSpaces.value
  .map(space => `${space.label}: ${space.available ? space.count : "—"}`)
  .join(', '))
const canManage = computed(() => data.value?.project?.can_manage === true)

const nextAction = computed(() => {
  if (!canManage.value || error.value || !narrativeSpaces.value.every(space => space.available)) return null
  return narrativeSpaces.value.find(space => space.count === 0) || null
})

const saving = ref(false)
const deleting = ref(false)

const form = reactive({
  title: '',
  title_en: '',
  title_pt: '',
  logline: '',
  pitch: '',
  status: 'active',
})

watchEffect(() => {
  const p = data.value?.project
  if (!p) return
  form.title = p.title || ''
  form.title_en = p.title_en || ''
  form.title_pt = p.title_pt || ''
  form.logline = p.logline || ''
  form.pitch = p.pitch || ''
  form.status = p.status || 'active'
})

async function save () {
  saving.value = true
  try {
    await apiFetch(`/api/projects/${slug.value}`, {
      method: 'PUT',
      body: {
        title: form.title,
        title_en: form.title_en || null,
        title_pt: form.title_pt || null,
        logline: form.logline || null,
        pitch: form.pitch || null,
        status: form.status,
      },
    })
    await refresh()
  } finally {
    saving.value = false
  }
}

async function removeProject () {
  if (!confirm(t('studio.project.deleteConfirm'))) return
  deleting.value = true
  try {
    await apiFetch(`/api/projects/${slug.value}`, { method: 'DELETE' })
    await navigateTo(localePath('/studio/projects'))
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <div class="page space-y-4">
    <NuxtLink class="text-sm text-muted hover:opacity-100" :to="localePath('/studio/projects')">
      ← {{ t('studio.project.backToProjects') }}
    </NuxtLink>

    <div class="flex items-start justify-between gap-3">
      <div>
        <h1 class="text-xl font-semibold">{{ t('studio.project.title') }}</h1>
        <p class="text-sm text-muted">{{ t('studio.project.slugImmutable') }} <span class="font-mono">{{ slug }}</span></p>
        <p v-if="!canManage" class="text-sm text-muted mt-1">{{ t('studio.project.readOnly') }}</p>
      </div>

      <div v-if="canManage" class="flex gap-2">
        <button class="btn btn-primary focus-ring" :disabled="saving || pending" :aria-busy="saving" @click="save">
          <Icon name="mdi:content-save-outline" aria-hidden="true" />
          {{ t('common.save') }}
        </button>

        <button class="btn btn-ghost focus-ring" :disabled="deleting" :aria-busy="deleting" @click="removeProject">
          <Icon name="mdi:trash-can-outline" aria-hidden="true" />
          {{ t('common.delete') }}
        </button>
      </div>
    </div>

    <div v-if="error" class="card">
      <div class="card-body text-sm">
        {{ t('common.error') }}: {{ error?.statusMessage || error }}
      </div>
    </div>

    <div v-else class="card">
      <div class="card-body grid gap-3 md:grid-cols-2">
        <div>
          <label class="text-xs text-muted" for="project-title">{{ t('studio.project.defaultTitle') }}</label>
          <input id="project-title" v-model="form.title" class="input w-full" :disabled="!canManage" />
        </div>

        <div>
          <label class="text-xs text-muted" for="project-status">{{ t('studio.project.status') }}</label>
          <select id="project-status" v-model="form.status" class="input w-full" :disabled="!canManage">
            <option value="draft">draft</option>
            <option value="active">active</option>
            <option value="archived">archived</option>
          </select>
        </div>

        <div>
          <label class="text-xs text-muted" for="project-title-en">{{ t('studio.project.englishTitle') }}</label>
          <input id="project-title-en" v-model="form.title_en" class="input w-full" :disabled="!canManage" />
        </div>

        <div>
          <label class="text-xs text-muted" for="project-title-pt">{{ t('studio.project.portugueseTitle') }}</label>
          <input id="project-title-pt" v-model="form.title_pt" class="input w-full" :disabled="!canManage" />
        </div>

        <div class="md:col-span-2">
          <label class="text-xs text-muted" for="project-logline">{{ t('studio.project.logline') }}</label>
          <input id="project-logline" v-model="form.logline" class="input w-full" :disabled="!canManage" />
        </div>

        <div class="md:col-span-2">
          <label class="text-xs text-muted" for="project-pitch">{{ t('studio.project.pitch') }}</label>
          <textarea id="project-pitch" v-model="form.pitch" class="input w-full min-h-28" :disabled="!canManage" />
        </div>
      </div>
    </div>

    <section class="card overflow-hidden" aria-labelledby="narrative-spaces-heading">
      <div class="card-body flex flex-col gap-1 border-b border-border sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="narrative-spaces-heading" class="font-extrabold tracking-tight">{{ t('studio.project.narrativeSpaces') }}</h2>
          <p class="text-sm text-muted">{{ t('studio.project.narrativeSpacesHint') }}</p>
        </div>
      </div>

      <div
        class="grid divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4"
        :aria-busy="narrativeSpacesLoading"
      >
        <NuxtLink
          v-for="space in narrativeSpaces"
          :key="space.key"
          class="group p-4 focus-ring hover:bg-surface2 transition-colors"
          :aria-label="space.ariaLabel"
          :to="localePath(space.to)"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="rounded-lg bg-primary/10 p-2 text-primary">
              <Icon :name="space.icon" class="text-xl" aria-hidden="true" />
            </div>
            <span class="text-2xl font-extrabold tabular-nums">
              <Icon v-if="space.pending" name="mdi:loading" class="animate-spin motion-reduce:animate-none text-base text-muted" aria-hidden="true" />
              <template v-else>{{ space.available ? space.count : "—" }}</template>
            </span>
          </div>
          <div class="mt-5 font-bold group-hover:text-primary">{{ space.label }}</div>
          <p class="mt-1 text-xs text-muted">{{ space.hint }}</p>
        </NuxtLink>
      </div>
      <p class="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {{ narrativeSpacesLoading ? t('studio.project.narrativeSpacesLoading') : narrativeSpacesSummary }}
      </p>
    </section>

    <section v-if="nextAction" class="card border-primary/20">
      <NuxtLink class="card-body flex items-center gap-3 focus-ring hover:bg-surface2" :to="localePath(nextAction.to)">
        <Icon :name="nextAction.icon" class="text-2xl text-primary" aria-hidden="true" />
        <div class="flex-1">
          <h2 class="font-bold">{{ nextAction.label }}</h2>
          <p class="text-sm text-muted">{{ nextAction.hint }}</p>
        </div>
        <Icon name="mdi:arrow-right" aria-hidden="true" />
      </NuxtLink>
    </section>

    <section aria-labelledby="workspace-shortcuts-heading">
      <h2 id="workspace-shortcuts-heading" class="sr-only">{{ t('studio.project.workspaceShortcuts') }}</h2>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <template v-if="booksCount > 0">
        <NuxtLink class="card focus-ring transition-colors hover:bg-surface2" aria-describedby="workspace-books-hint" :to="localePath(`/studio/projects/${slug}/books`)">
          <div class="card-body">
            <div class="font-extrabold">{{ t('studio.project.books') }}</div>
            <div id="workspace-books-hint" class="text-xs text-muted mt-1">{{ t('studio.project.booksHint') }}</div>
          </div>
        </NuxtLink>
      </template>

      <NuxtLink class="card focus-ring transition-colors hover:bg-surface2" aria-describedby="workspace-characters-hint" :to="localePath(`/studio/projects/${slug}/characters`)">
        <div class="card-body">
          <div class="font-extrabold">{{ t('domain.character.plural') }}</div>
          <div id="workspace-characters-hint" class="text-xs text-muted mt-1">{{ t('studio.project.charactersHint') }}</div>
        </div>
      </NuxtLink>

      <NuxtLink class="card focus-ring transition-colors hover:bg-surface2" aria-describedby="workspace-scenes-hint" :to="localePath(`/studio/projects/${slug}/scenes`)">
        <div class="card-body">
          <div class="font-extrabold">{{ t('domain.scene.plural') }}</div>
          <div id="workspace-scenes-hint" class="text-xs text-muted mt-1">{{ t('studio.project.scenesHint') }}</div>
        </div>
      </NuxtLink>

      <NuxtLink class="card focus-ring transition-colors hover:bg-surface2" aria-describedby="workspace-timeline-hint" :to="localePath(`/studio/projects/${slug}/timeline`)">
        <div class="card-body">
          <div class="font-extrabold">{{ t('domain.timeline.plural') }}</div>
          <div id="workspace-timeline-hint" class="text-xs text-muted mt-1">{{ t('studio.project.timelineHint') }}</div>
        </div>
      </NuxtLink>

      <NuxtLink class="card focus-ring transition-colors hover:bg-surface2" aria-describedby="workspace-glossary-hint" :to="localePath(`/studio/projects/${slug}/glossary`)">
        <div class="card-body">
          <div class="font-extrabold">{{ t('studio.project.glossary') }}</div>
          <div id="workspace-glossary-hint" class="text-xs text-muted mt-1">{{ t('studio.project.glossaryHint') }}</div>
        </div>
      </NuxtLink>

      <NuxtLink class="card focus-ring transition-colors hover:bg-surface2" aria-describedby="workspace-todos-hint" :to="localePath(`/studio/projects/${slug}/todos`)">
        <div class="card-body">
          <div class="font-extrabold">{{ $t('domain.todo.plural') }}</div>
          <div id="workspace-todos-hint" class="text-xs text-muted mt-1">{{ $t('domain.todo.projectTodos') }}</div>
        </div>
      </NuxtLink>
      </div>
    </section>
  </div>
</template>
