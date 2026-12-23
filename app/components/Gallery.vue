<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'

const props = defineProps({
  gallery: { type: Object, default: null },
})

const title = computed(() =>
  (props.gallery?.title ?? '').replace(/<[^>]*>/g, '').trim()
)

const images = computed(() =>
  (props.gallery?.aambal_photos ?? []).map((p) => ({
    src: p.url,
    alt: p.alt_text || 'Aambal Resort',
  }))
)

const DUR = 600
const DELAY = 3000
const STAGGER = 0
const END = DUR * 1.2 + STAGGER * 2 + 80

const total = computed(() => images.value.length || 1)
const index = ref(0)
const galleryEl = ref(null)

const wrap = (n) => (n + total.value) % total.value
const targetFor = (name, i) => (name === 'left' ? wrap(i - 1) : name === 'right' ? wrap(i + 1) : i)

let uid = 0
const makeLayer = (i, open) => ({ id: ++uid, i, open })

const slots = reactive([
  { name: 'left',   delay: 0,           layers: [makeLayer(wrap(-1), true)] },
  { name: 'center', delay: STAGGER,     layers: [makeLayer(0, true)] },
  { name: 'right',  delay: STAGGER * 2, layers: [makeLayer(1, true)] },
])

let busy = false
let timer = null
let reduceMotion = false

const loaded = {}

function ensureLoaded(src) {
  if (!loaded[src]) {
    loaded[src] = new Promise((resolve) => {
      const img = new Image()
      img.onload = () => (img.decode ? img.decode().then(resolve, resolve) : resolve())
      img.onerror = resolve
      img.src = src
    })
  }
  return loaded[src]
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()))

async function go(step) {
  if (busy || !images.value.length) return
  busy = true
  index.value = wrap(index.value + step)

  if (reduceMotion) {
    slots.forEach((s) => (s.layers = [makeLayer(targetFor(s.name, index.value), true)]))
    busy = false
    return
  }

  slots.forEach((s) => s.layers.push(makeLayer(targetFor(s.name, index.value), false)))
  await nextTick()

  await Promise.all(
    slots.map((s) => {
      const img = images.value[s.layers[s.layers.length - 1].i]
      return img ? ensureLoaded(img.src) : Promise.resolve()
    })
  )

  if (galleryEl.value) void galleryEl.value.offsetWidth
  await nextFrame()
  slots.forEach((s) => (s.layers[s.layers.length - 1].open = true))

  setTimeout(() => {
    slots.forEach((s) => s.layers.splice(0, s.layers.length - 1))
    busy = false
  }, END)
}

function prev() { go(-1); restartAutoplay() }
function next() { go(1); restartAutoplay() }
function goTo(i) {
  if (i === index.value) return
  go(i - index.value) // wrap() inside go() keeps this in range
  restartAutoplay()
}

function stopAutoplay() {
  clearInterval(timer)
  timer = null
}

function restartAutoplay() {
  stopAutoplay()
  if (reduceMotion) return
  timer = setInterval(() => go(1), DELAY)
}

/* ───────── swipe (phones) ─────────
   Swipe left = next photo, swipe right = previous. A mostly-vertical drag is ignored
   so the page still scrolls normally. */
let touchX = 0
let touchY = 0

function onTouchStart(e) {
  const t = e.changedTouches[0]
  touchX = t.clientX
  touchY = t.clientY
  stopAutoplay() // don't change the photo under someone's finger
}

function onTouchEnd(e) {
  const t = e.changedTouches[0]
  const dx = t.clientX - touchX
  const dy = t.clientY - touchY
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    dx < 0 ? next() : prev()
  } else {
    restartAutoplay()
  }
}

watch(
  () => images.value.length,
  (len) => {
    if (!len) return
    index.value = 0
    slots.forEach((s) => {
      s.layers = [makeLayer(targetFor(s.name, 0), true)]
    })
  }
)

onMounted(() => {
  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  images.value.forEach((image) => ensureLoaded(image.src))
  restartAutoplay()
})

onBeforeUnmount(stopAutoplay)
</script>

<template>
  <section id="gallery" class="showcase">
    <h2 class="showcase__title">{{ title }}</h2>

    <div
      ref="galleryEl"
      class="gallery"
      aria-roledescription="carousel"
      aria-label="Photo gallery"
      @touchstart.passive="onTouchStart"
      @touchend.passive="onTouchEnd"
    >
      <div
        v-for="slot in slots"
        :key="slot.name"
        class="slot"
        :class="['slot--' + slot.name, { 'is-clickable': slot.name !== 'center' }]"
        :aria-hidden="slot.name === 'center' ? null : 'true'"
        @click="slot.name === 'left' ? prev() : slot.name === 'right' ? next() : null"
      >
        <div
          v-for="layer in slot.layers"
          :key="layer.id"
          class="layer"
          :class="{ 'is-open': layer.open }"
          :style="{ '--delay': slot.delay + 'ms' }"
        >
          <img
            v-if="images[layer.i]"
            :src="images[layer.i].src"
            :alt="slot.name === 'center' ? images[layer.i].alt : ''"
            draggable="false"
          >
        </div>
      </div>
    </div>

    <!-- Mobile pagination (the arrows below are hidden on phones) -->
    <div class="pagination" role="group" aria-label="Choose photo">
      <button
        v-for="(image, n) in images"
        :key="n"
        type="button"
        class="pagination__dot"
        :class="{ 'is-active': n === index }"
        :aria-label="`Photo ${n + 1} of ${total}`"
        :aria-current="n === index ? 'true' : null"
        @click="goTo(n)"
      ><span /></button>
    </div>

    <div class="controls">
      <button class="controls__btn" type="button" aria-label="Previous photo" @click="prev">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8" /></svg>
      </button>

      <div class="controls__count" aria-live="polite">{{ index + 1 }} / {{ total }}</div>

      <button class="controls__btn" type="button" aria-label="Next photo" @click="next">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8" /></svg>
      </button>
    </div>
  </section>
</template>

<style scoped>
/* Top corners mirror the bottom corners of the activities section.
   Same cream, same curve size, same negative overlap. */
.showcase {
  --ink: #0d0d0d;
  --pill: #efeeeb;

  --curve: clamp(60px, 9vw, 130px);

  --cw: 47.6;
  --sw: 23.8;
  --gap: 2.4;
  --center-ratio: 1.5;
  --side-ratio: 1.017;
  --stage-ratio: 3.15;
  --side-top: 4;

  /* Corner radius of the photos, in % of the gallery width (cqw) */
  --r: 2;

  --dur: 0.6s;
  --ease: cubic-bezier(0.77, 0, 0.175, 1);

  position: relative;
  z-index: 2;
  margin-top: calc(-1 * var(--curve));
  border-radius: var(--curve) var(--curve) 0 0;

  padding: clamp(140px, 20vh, 240px) 0 clamp(200px, 20vh, 240px);
  overflow: hidden;
  background: var(--color-cream, #f3e9dc);
  color: var(--ink);
}

/* PRIMARY: Cormorant Garamond */
.showcase__title {
  max-width: 14em;
  margin: 0 auto clamp(48px, 7vw, 96px);
  padding: 0 20px;
  text-align: center;
  font-family: var(--font-heading, Georgia, serif);
  font-weight: 600;
  font-size: clamp(2.5rem, 6vw, 5rem);
  line-height: 1.1;
  letter-spacing: -0.01em;
  color: #12382a;
}

.gallery {
  position: relative;
  width: 100%;
  aspect-ratio: var(--stage-ratio);
  container-type: inline-size;
}

.slot {
  position: absolute;
  top: 0;
  overflow: hidden;
  background: whitesmoke;
  border-radius: calc(var(--r) * 1cqw);
  isolation: isolate; /* keeps the rounded clip working in Safari while the image scales */
}

.slot--left,
.slot--right {
  top: calc(var(--side-top) * 1cqw);
  width: calc(var(--sw) * 1cqw);
  height: calc(var(--sw) / var(--side-ratio) * 1cqw);
}

.slot--left  { left: 0; }

.slot--right { left: calc((100 - var(--sw)) * 1cqw); }

.slot--center {
  left: calc((var(--sw) + var(--gap)) * 1cqw);
  width: calc(var(--cw) * 1cqw);
  height: calc(var(--cw) / var(--center-ratio) * 1cqw);
  z-index: 2;
}

.slot.is-clickable { cursor: pointer; }

.layer {
  position: absolute;
  inset: 0;
  overflow: hidden;
  clip-path: inset(0 100% 0 0);
  transition: clip-path var(--dur) var(--ease) var(--delay, 0ms);
}

.layer.is-open {
  clip-path: inset(0 0 0 0);
}

.layer img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  user-select: none;
  transform: scale(1.25);
  transition: transform calc(var(--dur) * 1.2) var(--ease) var(--delay, 0ms);
}

.layer.is-open img {
  transform: scale(1);
}

.controls {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  margin-top: 48px;
}

.controls__btn,
.controls__count {
  display: grid;
  place-items: center;
  height: 60px;
  border: 0;
  border-radius: 999px;
  background: var(--pill);
  color: var(--ink);
}

.controls__btn {
  width: 60px;
  padding: 0;
  cursor: pointer;
  transition: background 0.2s;
}

.controls__btn:hover { background: #e3e1dc; }

.controls__btn svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.controls__btn:focus-visible { outline: 3px solid #2a5bd7; outline-offset: 3px; }

/* SECONDARY: Proza Libre */
.controls__count {
  min-width: 108px;
  padding: 0 24px;
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 18px;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}

/* pagination is phone-only */
.pagination { display: none; }

/* ───────── MOBILE: one slide only ─────────
   The side photos are hidden and the centre photo fills the width.
   The slider logic is unchanged; the hidden slots simply aren't shown. */
@media (max-width: 700px) {
  .showcase {
    --r: 4;
    padding: 110px 0 37px;
  }

  .gallery {
    aspect-ratio: auto;          /* height now comes from the photo itself */
    touch-action: pan-y;         /* vertical scroll stays native; horizontal swipes go to the carousel */
  }

  .slot--left,
  .slot--right { display: none; }

  .slot--center {
    position: relative;
    left: auto;
    width: calc(100% - 40px);    /* 20px breathing room each side */
    height: auto;
    margin: 0 auto;
    aspect-ratio: 4 / 5;         /* portrait-leaning frame suits phones; use 1 / 1 or 4 / 3 if you prefer */
    border-radius: 20px;
  }

  /* arrows + counter give way to pagination dots */
  .controls { display: none; }

  .pagination {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 20px;
  }

  /* the button is the 44px tap target; the span inside is the visible dot */
  .pagination__dot {
    display: grid;
    place-items: center;
    width: 28px;
    height: 44px;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  .pagination__dot span {
    display: block;
    width: 8px;
    height: 8px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--ink) 25%, transparent);
    transition: width 0.3s var(--ease), background 0.3s;
  }

  .pagination__dot.is-active span {
    width: 24px;                 /* active page stretches into a pill */
    background: #12382a;
  }

  .pagination__dot:focus-visible { outline: 3px solid #2a5bd7; outline-offset: -4px; border-radius: 999px; }
}

@media (prefers-reduced-motion: reduce) {
  .layer,
  .layer img,
  .pagination__dot span { transition: none; }
}
</style>  
