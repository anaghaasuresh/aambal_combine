<script setup lang="ts">
const props = defineProps({
  topColor: { type: String, default: "var(--color-cream)" },
  gap: { type: String, default: "clamp(120px, 22vh, 300px)" },
  debug: { type: Boolean, default: false },
  resortmap: { type: Object, default: null },
});

const aerialMap = computed(() => props.resortmap?.resortmap?.url ?? "");
const cloudImgs = computed(() => (props.resortmap?.cloud_img ?? []).map((c: any) => c.url));

const CLOUDS = [
  { i: 2, w: 110, edge: 30, dur: 220, delay: -150, o: 1,    flip: true  },
  { i: 0, w: 95,  edge: 24, dur: 190, delay: -40,  o: 1,    flip: false },
  { i: 1, w: 90,  edge: 38, dur: 200, delay: -110, o: 0.95, flip: true  },
  { i: 2, w: 80,  edge: 20, dur: 170, delay: -90,  o: 1,    flip: false },
  { i: 0, w: 85,  edge: 44, dur: 230, delay: -60,  o: 0.9,  flip: true  },
  { i: 1, w: 70,  edge: 28, dur: 160, delay: -20,  o: 1,    flip: false },
  { i: 2, w: 75,  edge: 34, dur: 180, delay: -130, o: 0.95, flip: true  },
  { i: 0, w: 60,  edge: 16, dur: 150, delay: -70,  o: 1,    flip: false },
  { i: 1, w: 55,  edge: 40, dur: 140, delay: -100, o: 0.85, flip: true  },
];

type Feature = {
  id: string;
  label: string;
  category: string;
  description: string;
  image: string;
  x: number;
  y: number;
  num: string;
};

const PIN_COORDS: Record<string, { x: number; y: number }> = {
  "01": { x: 57, y: 63 },
  "02": { x: 47, y: 56 },
  "03": { x: 66, y: 52 },
  "04": { x: 48, y: 80 },
  "05": { x: 40, y: 87 },
  "06": { x: 20, y: 38 },
};

const FEATURES = computed<Feature[]>(() =>
  (props.resortmap?.map_box ?? []).map((item: any) => {
    const coords = PIN_COORDS[item.number] ?? { x: 50, y: 50 };
    return {
      id: item.number || item.title,
      label: item.title,
      category: item.pill_label,
      description: item.description,
      image: item.cardbg?.url ?? "",
      x: coords.x,
      y: coords.y,
      num: item.number,
    };
  })
);

const activePin = ref<string | null>(null);
const stageEl = ref<HTMLElement | null>(null);
const scrollerEl = ref<HTMLElement | null>(null);

function pinCardSide(f: Feature) {
  const alignLeft = f.x > 60;
  const alignTop = f.y > 65;
  if (alignLeft) return { right: "-8px" };
  if (alignTop) return { left: "50%", transform: "translateX(-50%)" };
  return { left: "-8px" };
}

/* Mouse: hover opens/closes. Touch/pen: tap toggles (there is no hover on phones). */
function onPinEnter(e: PointerEvent, id: string) {
  if (e.pointerType === "mouse") activePin.value = id;
}
function onPinLeave(e: PointerEvent) {
  if (e.pointerType === "mouse") activePin.value = null;
}
function onPinClick(e: MouseEvent, id: string) {
  const type = (e as PointerEvent).pointerType;
  if (type && type !== "mouse") activePin.value = activePin.value === id ? null : id;
  else activePin.value = id;
}

function onStageClick(e: MouseEvent) {
  // tapping empty map closes the open card
  if (!(e.target as HTMLElement).closest(".pin-wrap")) activePin.value = null;

  if (!props.debug || !stageEl.value) return;
  const canvas = stageEl.value.querySelector(".canvas") as HTMLElement | null;
  if (!canvas) return;
  const r = canvas.getBoundingClientRect(); // canvas, so it stays correct when scrolled on mobile
  const x = (((e.clientX - r.left) / r.width) * 100).toFixed(1);
  const y = (((e.clientY - r.top) / r.height) * 100).toFixed(1);
  console.log(`x: ${x}, y: ${y}`);
}

/* pin this section so the next one slides over it */
const rootEl = ref<HTMLElement | null>(null);
let ro: ResizeObserver | null = null;

function updatePinTop() {
  if (!rootEl.value) return;
  const top = Math.min(0, window.innerHeight - rootEl.value.offsetHeight);
  rootEl.value.style.setProperty("--pin-top", `${top}px`);
}

/* mobile: start the horizontal pan centred on the resort */
function centreScroller() {
  const el = scrollerEl.value;
  if (!el || el.scrollWidth <= el.clientWidth) return;
  el.scrollLeft = el.scrollWidth * 0.5 - el.clientWidth / 2;
}

onMounted(() => {
  updatePinTop();
  centreScroller();
  ro = new ResizeObserver(updatePinTop);
  if (rootEl.value) ro.observe(rootEl.value);
  window.addEventListener("resize", updatePinTop);
});

onBeforeUnmount(() => {
  ro?.disconnect();
  window.removeEventListener("resize", updatePinTop);
});
</script>

<template>
  <section ref="rootEl" class="reveal-map" :style="{ '--top': topColor }">
    <div ref="stageEl" class="stage" @click="onStageClick">
      <!-- scroller: static on desktop, swipeable on mobile -->
      <div ref="scrollerEl" class="scroller">
        <div class="canvas">
          <img :src="aerialMap" alt="Resort aerial map" class="aerial" draggable="false" />
          <div class="shade" />

          <div class="cloud-layer" aria-hidden="true">
            <img
              v-for="(c, n) in CLOUDS"
              :key="n"
              :src="cloudImgs[c.i]"
              alt=""
              class="cloud"
              draggable="false"
              :style="{
                '--w': c.w + 'vw',
                '--flip': c.flip ? -1 : 1,
                width: c.w + 'vw',
                top: c.edge + '%',
                opacity: c.o,
                animationDuration: c.dur + 's',
                animationDelay: c.delay + 's',
              }"
            />
          </div>

          <div class="fade-top" />

          <div class="pins">
            <div
              v-for="f in FEATURES"
              :key="f.id"
              class="pin-wrap"
              :style="{ left: f.x + '%', top: f.y + '%' }"
              @pointerenter="onPinEnter($event, f.id)"
              @pointerleave="onPinLeave($event)"
            >
              <button
                class="pin-btn"
                :aria-label="`View ${f.label}`"
                :aria-pressed="activePin === f.id"
                @click="onPinClick($event, f.id)"
              >
                <span class="pin-dot" :class="{ active: activePin === f.id }">
                  <svg width="14" height="17" viewBox="0 0 14 17" fill="none">
                    <path d="M7 0C3.134 0 0 3.134 0 7C0 12.25 7 17 7 17C7 17 14 12.25 14 7C14 3.134 10.866 0 7 0ZM7 9.5C5.619 9.5 4.5 8.381 4.5 7C4.5 5.619 5.619 4.5 7 4.5C8.381 4.5 9.5 5.619 9.5 7C9.5 8.381 8.381 9.5 7 9.5Z" fill="currentColor" />
                  </svg>
                </span>
                <span class="pin-stem" />
                <span class="pin-foot" />
              </button>

              <!-- desktop: floating card. mobile: becomes a bottom sheet (see CSS) -->
              <div v-if="activePin === f.id" class="pin-card" :style="pinCardSide(f)">
                <button class="card-close" aria-label="Close" @click.stop="activePin = null">×</button>
                <div class="card-image">
                  <img :src="f.image" :alt="f.label" />
                  <div class="card-shade" />
                  <span class="card-category">{{ f.category }}</span>
                </div>
                <div class="card-body">
                  <div class="card-text">
                    <h3>{{ f.label }}</h3>
                    <p>{{ f.description }}</p>
                  </div>
                  <span class="card-num">{{ f.num }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="label label--right">
        <p><span class="only-desktop">Hover pins to explore</span><span class="only-mobile">Swipe &amp; tap pins</span></p>
      </div>
      <div class="label label--left"><p>Resort Map</p></div>
    </div>
  </section>
</template>

<style scoped>
.reveal-map {
  --bg: var(--color-cream, #f4efe6);
  --ink: var(--color-green, #24382c);
  --gold: var(--color-gold, #d4900f);
  --gold-deep: color-mix(in srgb, var(--gold) 78%, #000);
  --font-heading-stack: var(--font-heading, Georgia, serif);
  --canvas-w: 100%;      /* mobile overrides this */
  --travel: 100vw;       /* how far clouds drift: the canvas width */

  position: sticky;
  top: var(--pin-top, 0px);
  z-index: 0;
  margin-top: -2px;
  padding-top: var(--gap);
  background: var(--top);
  width: 100%;
}
.reveal-map * { box-sizing: border-box; }

.stage {
  position: relative;
  width: 100%;
  overflow: hidden;
  background: var(--top);
}

/* desktop: no scrolling, image fills the width exactly as before */
.scroller { width: 100%; overflow: hidden; }
.canvas { position: relative; width: var(--canvas-w); }

.only-mobile { display: none; }

.aerial { position: relative; display: block; width: 100%; height: auto; }

.shade {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(to top, color-mix(in srgb, var(--ink) 55%, transparent) 0%, transparent 35%);
}

.cloud-layer { position: absolute; inset: 0; z-index: 20; overflow: hidden; pointer-events: none; }
.cloud {
  position: absolute;
  left: 0;
  height: auto;
  max-width: none;
  user-select: none;
  pointer-events: none;
  will-change: transform;
  animation: drift linear infinite;
}
@keyframes drift {
  from { transform: translate3d(-100%, -100%, 0) scale(var(--flip), -1); }
  to   { transform: translate3d(var(--travel), -100%, 0) scale(var(--flip), -1); }
}

.fade-top {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 22%;
  z-index: 25;
  pointer-events: none;
  background: linear-gradient(
    to bottom,
    var(--top) 0%,
    color-mix(in srgb, var(--top) 75%, transparent) 30%,
    color-mix(in srgb, var(--top) 25%, transparent) 70%,
    transparent 100%
  );
}

.pins { position: absolute; inset: 0; z-index: 30; }
.pin-wrap { position: absolute; }
.pin-btn {
  position: absolute;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  transform: translate(-50%, -100%);
  background: none;
  border: 0;
  cursor: pointer;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
}
/* bigger invisible tap target (≥44px) without changing the look */
.pin-btn::before {
  content: "";
  position: absolute;
  inset: -0.4rem -0.6rem -0.2rem;
}
.pin-dot {
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 50%;
  box-shadow: 0 0.6rem 1.4rem color-mix(in srgb, var(--ink) 35%, transparent);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--bg);
  background: var(--ink);
  transition: transform 300ms, background 300ms, color 300ms;
}
.pin-dot.active { background: var(--gold); color: var(--ink); transform: scale(1.25); }
.pin-btn:focus-visible { outline: 2px solid var(--gold); outline-offset: 4px; border-radius: 50%; }
.pin-stem { width: 1px; height: 1rem; background: var(--ink); }
.pin-foot { width: 0.5rem; height: 0.5rem; border-radius: 50%; background: var(--gold); }

.pin-card {
  position: absolute;
  z-index: 40;
  width: 18rem;
  bottom: calc(100% + 20px);
  border-radius: 1rem;
  overflow: hidden;
  background: var(--bg);
  border: 1px solid color-mix(in srgb, var(--gold) 45%, transparent);
  box-shadow: 0 1.5rem 4rem color-mix(in srgb, var(--ink) 30%, transparent);
}
.card-close { display: none; }
.card-image { position: relative; height: 10rem; overflow: hidden; }
.card-image img { width: 100%; height: 100%; object-fit: cover; display: block; }
.card-shade { position: absolute; inset: 0; background: linear-gradient(to top, color-mix(in srgb, var(--ink) 55%, transparent), transparent 60%); }
.card-category {
  position: absolute;
  top: 0.75rem; left: 0.75rem;
  font-size: 0.56rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  padding: 0.3rem 0.6rem;
  border-radius: 999px;
  background: var(--ink);
  color: var(--gold);
}
.card-body { padding: 1.1rem 1.25rem; display: flex; align-items: flex-start; justify-content: space-between; gap: 0.75rem; }
.card-body h3 { margin: 0 0 0.4rem; font-family: var(--font-heading-stack); font-weight: 500; font-size: 1.3rem; line-height: 1.1; color: var(--ink); }
.card-body p { margin: 0; font-size: 0.72rem; line-height: 1.5; color: color-mix(in srgb, var(--ink) 75%, transparent); }
.card-num { font-family: var(--font-heading-stack); font-size: 1.9rem; line-height: 1; color: var(--gold); opacity: 0.6; flex-shrink: 0; }

.label { position: absolute; bottom: 2rem; z-index: 40; pointer-events: none; }
.label p {
  margin: 0;
  font-family: var(--font-heading-stack);
  font-size: 0.7rem;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: var(--bg);
  text-shadow: 0 1px 8px color-mix(in srgb, var(--ink) 60%, transparent);
}
.label--right { right: 2.5rem; text-align: right; }
.label--left { left: 2.5rem; }

/* ───────── MOBILE ─────────
   The photo is wider than the screen (a 4:3 landscape shrunk to 375px is too
   small to read or tap), so the map becomes a swipeable panorama. Pins live
   inside the same wrapper as the photo, so their % positions stay correct. */
@media (max-width: 768px) {
  .reveal-map {
    --canvas-w: 230vw;
    --travel: 230vw;
  }

  .scroller {
    overflow-x: auto;
    overflow-y: hidden;
    overscroll-behavior-x: contain;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }
  .scroller::-webkit-scrollbar { display: none; }

  .only-desktop { display: none; }
  .only-mobile { display: inline; }

  .label { bottom: 1rem; }
  .label--right { right: 1rem; }
  .label--left { left: 1rem; }
  .label p { font-size: 0.6rem; letter-spacing: 0.2em; }

  /* the card becomes a bottom sheet pinned to the screen, so it is never clipped
     or pushed off-screen by the pan. !important beats the inline desktop offsets. */
  .pin-card {
    position: fixed;
    left: 0.75rem !important;
    right: 0.75rem !important;
    bottom: calc(0.75rem + env(safe-area-inset-bottom, 0px)) !important;
    width: auto;
    max-width: 26rem;
    margin-inline: auto;
    transform: none !important;
    z-index: 100;
    display: grid;
    grid-template-columns: 7.5rem 1fr;
    animation: sheet-in 220ms ease-out;
  }
  .card-image { height: 100%; min-height: 8rem; }
  .card-body { padding: 0.9rem 2.2rem 0.9rem 1rem; }
  .card-body h3 { font-size: 1.15rem; }
  .card-body p { font-size: 0.75rem; }
  .card-num { display: none; }

  .card-close {
    display: flex;
    align-items: center;
    justify-content: center;
    position: absolute;
    top: 0.25rem; right: 0.25rem;
    width: 2.25rem; height: 2.25rem;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--ink);
    font-size: 1.5rem;
    line-height: 1;
    z-index: 2;
  }
}

@keyframes sheet-in {
  from { opacity: 0; translate: 0 12px; }
  to   { opacity: 1; translate: 0 0; }
}

@media (prefers-reduced-motion: reduce) {
  .cloud { animation: none; transform: translate3d(0, -100%, 0) scale(var(--flip), -1); }
  .pin-card { animation: none; }
}
</style>