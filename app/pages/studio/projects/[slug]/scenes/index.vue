<script setup>
definePageMeta({ middleware: ['auth'] })

import { computed, reactive, ref, watch } from 'vue'
import { useLocalePath, useRequestHeaders } from '#imports'
import { isNarrativeAccessDenied } from '~/utils/narrativeAccess'

const localePath = useLocalePath()
const { t } = useI18n()
const route = useRoute()

const projectSlug = computed(() => String(route.params.slug || ''))

const q = ref('')
const trashed = ref(false)
const chapterFilter = ref('')
const creating = ref(false)

const { data: chaptersData } = await useFetch(
  () => `/api/projects/${projectSlug.value}/chapters`,
  { $fetch: apiFetch, credentials: 'include', headers: useRequestHeaders(['cookie']) }
)

const chapterOptions = computed(() => chaptersData.value?.chapters || [])

const queryObj = computed(() => ({
  q: q.value?.trim() || undefined,
  trashed: trashed.value ? 1 : undefined,
  chapter_id: chapterFilter.value ? Number(chapterFilter.value) : undefined,
}))

const { data, pending, refresh, error } = await useFetch(
  () => `/api/projects/${projectSlug.value}/scenes`,
  { $fetch: apiFetch, query: queryObj, credentials: 'include', headers: useRequestHeaders(['cookie']) }
)

const canManage = computed(() => data.value?.can_manage !== false)

watch(
  () => error.value,
  async (err) => {
    if (!import.meta.client || !err || !isNarrativeAccessDenied(err)) return
    await navigateTo(
      { path: localePath({ name: 'access-denied' }), query: { reason: 'forbidden' } },
      { replace: true },
    )
  },
  { immediate: true },
)

const form = reactive({
  chapter_id: '',
  scene_no: '',
  title: '',
  slug: '',
  summary: '',
})

async function createScene() {
  if (!form.chapter_id) return
  creating.value = true
  try {
    await apiFetch(`/api/projects/${projectSlug.value}/scenes`, {
      method: 'POST',
      body: {
        chapter_id: Number(form.chapter_id),
        scene_no: form.scene_no ? Number(form.scene_no) : undefined,
        title: form.title || undefined,
        slug: form.slug || undefined,
        summary: form.summary || '',
      },
    })

    form.scene_no = ''
    form.title = ''
    form.slug = ''
    form.summary = ''
    await refresh()
  } finally {
    creating.value = false
  }
}

async function softDelete(s) {
  if (!confirm(t('studio.scenes.deleteConfirm', { title: s.title || s.slug }))) return
  await apiFetch(`/api/projects/${projectSlug.value}/scenes/${s.slug}`, {
    method: 'DELETE',
  })
  await refresh()
}

async function restore(s) {
  await apiFetch(`/api/projects/${projectSlug.value}/scenes/${s.slug}/restore`, {
    method: 'POST',
  })
  await refresh()
}

function sceneTo(s) {
  const base = `/studio/projects/${projectSlug.value}/scenes/${s.slug}`
  return trashed.value ? localePath(`${base}?trashed=1`) : localePath(base)
}

function chapterLabel(id, chapterNo, title, partNo) {
  const partPrefix = partNo ? `P${partNo} ` : ''
  const base = chapterNo !== null && chapterNo !== undefined ? `Ch ${chapterNo}` : `Ch #${id}`
  const prefix = `${partPrefix}${base}`
  return title ? `${prefix} — ${title}` : prefix
}
</script>

<template>
  <div class="page space-y-4">
    <NuxtLink
      class="text-sm text-muted hover:opacity-100"
      :to="localePath(`/studio/projects/${projectSlug}`)"
    >
      ← {{ t('studio.scenes.backToProject') }}
    </NuxtLink>

    <div class="flex items-start justify-between gap-3">
      <div>
        <h1 class="text-xl font-semibold">{{ t('domain.scene.plural') }}</h1>
        <p class="text-sm text-muted">{{ t('studio.scenes.subtitle') }}</p>
      </div>

      <label class="text-sm text-muted flex items-center gap-2 select-none">
        <input id="scenes-trashed" type="checkbox" v-model="trashed" />
        {{ t('common.trashed') }}
      </label>
    </div>

    <div v-if="canManage" class="card">
      <div class="card-body grid gap-3 md:grid-cols-6">
        <div class="md:col-span-2">
          <label for="scenes-search" class="text-xs text-muted">{{ t('common.search') }}</label>
          <input id="scenes-search" v-model="q" class="input w-full" :placeholder="t('studio.scenes.searchPlaceholder')" />
        </div>

        <div class="md:col-span-2">
          <label for="scenes-chapter-filter" class="text-xs text-muted">{{ t('studio.scenes.filterByChapter') }}</label>
          <select id="scenes-chapter-filter" v-model="chapterFilter" class="input w-full">
            <option value="">{{ t('studio.scenes.all') }}</option>
            <option v-for="c in chapterOptions" :key="c.id" :value="String(c.id)">
              {{ chapterLabel(c.id, c.chapter_no, c.title, c.part_no) }}
            </option>
          </select>
        </div>

        <div class="md:col-span-2">
          <label for="scenes-new-chapter" class="text-xs text-muted">{{ t('studio.scenes.newSceneChapter') }}</label>
          <select id="scenes-new-chapter" v-model="form.chapter_id" class="input w-full">
            <option value="">{{ t('studio.scenes.select') }}</option>
            <option v-for="c in chapterOptions" :key="c.id" :value="String(c.id)">
              {{ chapterLabel(c.id, c.chapter_no, c.title, c.part_no) }}
            </option>
          </select>
        </div>

        <div class="md:col-span-1">
          <label for="scenes-number" class="text-xs text-muted">{{ t('studio.scenes.number') }}</label>
          <input id="scenes-number" v-model="form.scene_no" class="input w-full" placeholder="1" />
        </div>

        <div class="md:col-span-2">
          <label for="scenes-title" class="text-xs text-muted">{{ t('studio.scenes.title') }}</label>
          <input id="scenes-title" v-model="form.title" class="input w-full" :placeholder="t('studio.scenes.titlePlaceholder')" />
        </div>

        <div class="md:col-span-2">
          <label for="scenes-slug" class="text-xs text-muted">{{ t('studio.scenes.slugOptional') }}</label>
          <input id="scenes-slug" v-model="form.slug" class="input w-full" placeholder="mbuila-desolation" />
        </div>

        <div class="md:col-span-6">
          <label for="scenes-summary" class="text-xs text-muted">{{ t('studio.scenes.summary') }}</label>
          <textarea id="scenes-summary" v-model="form.summary" class="input w-full min-h-24" :placeholder="t('studio.scenes.summaryPlaceholder')" />
        </div>

        <div class="md:col-span-6">
          <button class="btn btn-primary w-full focus-ring" :disabled="creating" @click="createScene">
            <Icon name="mdi:plus" aria-hidden="true" />
            {{ t('common.create') }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="error && !isNarrativeAccessDenied(error)" class="card" role="alert">
      <div class="card-body text-sm">{{ t('common.error') }}: {{ error?.statusMessage || error }}</div>
    </div>

    <div class="card overflow-hidden">
      <div class="card-body flex items-center justify-between" role="status" aria-live="polite" aria-atomic="true">
        <div class="text-sm text-muted">
          <span v-if="pending">{{ t('common.loading') }}</span>
          <span v-else>{{ t('studio.scenes.count', { count: data?.scenes?.length || 0 }) }}</span>
        </div>
      </div>

      <div class="divide-y divide-border">
        <NuxtLink
          v-for="s in (data?.scenes || [])"
          :key="s.slug"
          class="block p-4 hover:bg-surface2"
          :to="sceneTo(s)"
        >
          <div class="flex items-start justify-between gap-3">
            <div>
              <div class="font-extrabold">
                <span class="text-muted" v-if="s.chapter_no !== null && s.chapter_no !== undefined">
                  [Ch {{ s.chapter_no }}]
                </span>
                {{ s.title || s.slug }}
              </div>
              <div class="text-xs text-muted mt-1">{{ s.slug }}</div>
              <div v-if="s.summary" class="text-sm text-muted mt-1 line-clamp-2">{{ s.summary }}</div>
            </div>

            <div v-if="canManage" class="flex items-center gap-2">
              <span v-if="s.deleted_at" class="badge">{{ t('common.trashed') }}</span>

              <button
                v-if="!s.deleted_at"
                class="btn btn-ghost focus-ring"
                :aria-label="`${t('common.delete')}: ${s.title || s.slug}`"
                :title="t('common.delete')"
                @click.prevent.stop="softDelete(s)"
              >
                <Icon name="mdi:trash-can-outline" aria-hidden="true" />
              </button>

              <button
                v-else
                class="btn btn-ghost focus-ring"
                :aria-label="`${t('common.restore')}: ${s.title || s.slug}`"
                :title="t('common.restore')"
                @click.prevent.stop="restore(s)"
              >
                <Icon name="mdi:backup-restore" aria-hidden="true" />
              </button>
            </div>
          </div>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
