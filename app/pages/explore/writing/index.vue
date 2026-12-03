<script setup>
import { computed } from 'vue'
import { useI18n, useLocalePath, useRuntimeConfig, useSeoMeta, useHead } from '#imports'

const { t, locale } = useI18n()
const localePath = useLocalePath()
const config = useRuntimeConfig()
const canonicalPath = computed(() => localePath('/explore/writing'))
const canonicalUrl = computed(() => config.public?.SITE_URL ? new URL(canonicalPath.value, config.public.SITE_URL).toString() : canonicalPath.value)
const title = computed(() => `${t('explore.index.cards.writing.title')} — Sonekeno`)
const description = computed(() => t('explore.index.cards.writing.desc'))

useSeoMeta({ title: () => title.value, description: () => description.value, ogTitle: () => title.value, ogDescription: () => description.value, ogType: 'website', ogUrl: () => canonicalUrl.value, twitterCard: 'summary' })
useHead(() => ({
  link: [{ rel: 'canonical', href: canonicalUrl.value }],
  script: [{ type: 'application/ld+json', children: JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebPage', name: title.value, description: description.value, inLanguage: locale.value, url: canonicalUrl.value }) }],
}))

const steps = computed(() => [
  { key: 'one', to: '/studio/projects', icon: 'mdi:folder-outline', accent: 'accent-earth' },
  { key: 'two', to: '/explore/structuring', icon: 'mdi:layers-triple-outline', accent: 'accent-river' },
  { key: 'three', to: '/explore/access', icon: 'mdi:shield-lock-outline', accent: 'accent-copper' },
])
</script>

<template>
  <section class="space-y-6 sm:space-y-10">
    <div class="card card-hover card-accent accent-earth overflow-hidden">
      <div class="card-body writing-hero">
        <div class="space-y-4 sm:space-y-5">
          <p class="badge badge-accent w-fit"><Icon name="mdi:pencil-outline" aria-hidden="true" />{{ t('explore.index.cards.writing.title') }}</p>
          <h1 class="text-3xl sm:text-5xl font-extrabold tracking-tight title-gradient title-underline">{{ t('explore.workflow.title') }}</h1>
          <p class="text-subtle max-w-2xl">{{ t('explore.workflow.lead') }}</p>
          <div class="flex flex-wrap gap-2 pt-1">
            <NuxtLink :to="localePath('/register')" class="btn btn-primary focus-ring"><Icon name="mdi:account-plus" aria-hidden="true" />{{ t('explore.common.start') }}</NuxtLink>
            <NuxtLink :to="localePath('/explore')" class="btn btn-ghost focus-ring"><Icon name="mdi:compass-outline" aria-hidden="true" />{{ t('explore.common.backExplore') }}</NuxtLink>
          </div>
        </div>
        <div class="writing-marker" aria-hidden="true"><Icon name="mdi:book-open-page-variant-outline" /><span>01</span><span>02</span><span>03</span></div>
      </div>
    </div>

    <div class="grid gap-4 lg:grid-cols-3">
      <NuxtLink v-for="step in steps" :key="step.key" :to="localePath(step.to)" class="card-link focus-ring">
        <article class="card card-hover bg-surface2 card-accent h-full" :class="step.accent">
          <div class="card-body space-y-3">
            <div class="flex items-start justify-between gap-3"><span class="badge badge-accent w-fit"><Icon :name="step.icon" aria-hidden="true" />{{ t(`explore.workflow.steps.${step.key}.badge`) }}</span><Icon name="mdi:arrow-right" class="text-xl opacity-60" aria-hidden="true" /></div>
            <div><p class="text-xs text-muted m-0">{{ t(`explore.workflow.steps.${step.key}.kicker`) }}</p><h2 class="font-extrabold text-lg title-gradient">{{ t(`explore.workflow.steps.${step.key}.title`) }}</h2></div>
            <p class="text-sm text-muted">{{ t(`explore.workflow.steps.${step.key}.desc`) }}</p>
            <ul class="text-sm text-muted list-disc pl-5 space-y-1"><li v-for="index in 3" :key="index">{{ t(`explore.workflow.steps.${step.key}.bullets.${index - 1}`) }}</li></ul>
          </div>
        </article>
      </NuxtLink>
    </div>

    <div class="card card-hover card-accent accent-leopard overflow-hidden"><div class="card-body flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"><div class="space-y-1"><span class="badge badge-accent w-fit"><Icon name="mdi:rocket-launch-outline" aria-hidden="true" />{{ t('explore.workflow.bottom.badge') }}</span><h2 class="font-extrabold text-lg title-gradient">{{ t('explore.workflow.bottom.title') }}</h2><p class="text-sm text-muted">{{ t('explore.workflow.bottom.desc') }}</p></div><NuxtLink :to="localePath('/explore/workflow')" class="btn btn-primary focus-ring">{{ t('explore.workflow.bottom.ctaWorkflow') }}<Icon name="mdi:arrow-right" aria-hidden="true" /></NuxtLink></div></div>
  </section>
</template>

<style scoped>
.writing-hero { display: grid; gap: 2rem; }
.writing-marker { display: flex; align-items: center; gap: .65rem; color: rgb(var(--k-earth-1)); font-weight: 800; letter-spacing: .08em; }
.writing-marker :first-child { font-size: 3rem; margin-right: .4rem; }
.writing-marker span { border-bottom: 2px solid currentColor; padding-bottom: .25rem; }
.card-link { display: block; color: inherit; text-decoration: none; }
@media (min-width: 640px) { .writing-hero { grid-template-columns: minmax(0, 1fr) auto; align-items: end; } }
</style>
