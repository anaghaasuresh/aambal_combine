<template>
  <div>
    <HeroArch :hero="heroBlock" :description="descriptionBlock" />
    <ResortMap :resortmap="resortmapBlock" />
    <focus :focus="focusBlock" />
    <ActivitiesSlider :activities="activitiesBlock" />
    <WhyHere :why-here="whyHereBlock" />
    <Gallery :gallery="galleryBlock" />
    <placestovisit :places="placesBlock" />
    <review :reviews="reviewBlock" />
  </div>
</template>

<script setup lang="ts">
const { $api } = useNuxtApp()

const { data: homeRes } = await useAsyncData('aambal-home', () =>
  $api('single-types', 'aambal-home')
)

const blocks = computed(() => (homeRes.value as any)?.data?.content_blocks ?? [])

const findBlock = (key: string) =>
  blocks.value.find((b: any) => b.component_key === key)?.data

const heroBlock = computed(() => findBlock('hero-section'))
const descriptionBlock = computed(() => findBlock('description'))
const resortmapBlock = computed(() => findBlock('resortmap-section'))
const focusBlock = computed(() => findBlock('focus-section'))
const activitiesBlock = computed(() => findBlock('activities-slider'))
const whyHereBlock = computed(() => findBlock('why-here-section'))
const galleryBlock = computed(() => findBlock('gallery-section'))
const placesBlock = computed(() => findBlock('places-to-visit-section'))
const reviewBlock = computed(() => findBlock('review-section'))
</script>
