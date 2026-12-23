<template>
  <section id="hero" ref="heroEl" class="hero">
    <div class="hero__stage" :class="{ 'is-done': stageCream }">
      <!-- hero__top = the image + title layers. On phones it's a normal 100svh block with the dome below it -->
      <div class="hero__top">
      <div class="hero__ring hero__ring--outer"></div>
      <div class="hero__ring hero__ring--inner"></div>

      <div ref="archEl" class="hero__arch">
        <img
          ref="imgEl"
          class="hero__img"
          :src="hero?.hero_bg?.url"
          :alt="hero?.hero_bg?.alt_text || hero?.hero_title || ''"
        />
        <div class="hero__shade"></div>
      </div>

      <div class="hero__content" v-html="hero?.hero"></div>
      </div><!-- /hero__top -->

      <!-- dome overlay: rises over the still-pinned image, same timeline, guaranteed sync -->
      <div ref="domeEl" class="hero__dome">
        <div class="hero__dome-inner">
          <div class="about__center">
            <p id="about" class="about__statement">
              <span v-for="(word, i) in statementWords" :key="i" class="about__word">{{ word }}&nbsp;</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const props = defineProps({
  hero: { type: Object, default: null },
  description: { type: Object, default: null },
})

const statementWords = computed(() => {
  const raw = props.description?.value
  if (!raw) return []
  const text = raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|\u00A0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return text ? text.split(' ') : []
})
const { $lenis } = useNuxtApp()
const introDone = useState('introDone', () => false)

const heroEl = ref(null)
const archEl = ref(null)
const imgEl = ref(null)
const domeEl = ref(null)
const stageCream = ref(false) // flips to true after the intro, so no green can leak at the bottom edge

let panDistance = 0
function measurePan() {
  if (!imgEl.value || !heroEl.value) return
  const frameHeight = heroEl.value.getBoundingClientRect().height
  const imgHeight = imgEl.value.getBoundingClientRect().height
  panDistance = Math.max(0, imgHeight - frameHeight)
}

let ctx
let wordsRevealed = false

function revealWords() {
  if (wordsRevealed) return

  wordsRevealed = true

  gsap.to('.about__word', {
    opacity: 1,
    y: 0,
    duration: 0.7,
    ease: 'power3.out',
    stagger: 0.05,
  })
}

/* ------------------------------------------------------------------
   RESPONSIVE: only the SHAPE sizes change per screen. The animation
   (timeline, durations, easing, scroll phases) is identical everywhere.
   Desktop values are exactly your originals.
   archX  = horizontal inset of the arch (vw)   archTop = how high it rises (% from top of the hero box)
   domeX  = horizontal inset of the dome (vw)   domeV   = vertical curve of the dome (vw)
   Keep these in sync with the CSS breakpoints below (rings + initial clip-path).
------------------------------------------------------------------- */
const SHAPES = {
  desktop: { archX: 34, archTop: 45, domeX: 25, domeV: 5 },  // >= 1200px
  tablet:  { archX: 24, archTop: 42, domeX: 16, domeV: 8 },  // 640 - 1199px
  phone:   { archX: 12, archTop: 40, domeX: 8,  domeV: 12 }, // < 640px
}
const w = typeof window !== 'undefined' ? window.innerWidth : 1280
const S = w >= 1200 ? SHAPES.desktop : w >= 640 ? SHAPES.tablet : SHAPES.phone
const IS_PINNED = w >= 1200
// Desktop keeps the original pinned scroll duration; smaller screens flow normally.
const SCROLL_END = '+=180%'
const archR = 50 - S.archX // half the arch width => round top, same as the original 16vw

const ARCH_HIDDEN = `inset(100% ${S.archX}vw 0% ${S.archX}vw round ${archR}vw ${archR}vw 0vw 0vw)`
const ARCH_RISEN  = `inset(${S.archTop}% ${S.archX}vw 0% ${S.archX}vw round ${archR}vw ${archR}vw 0vw 0vw)`
const ARCH_FULL   = 'inset(0% 0vw 0% 0vw round 0vw 0vw 0vw 0vw)'
const DOME_HIDDEN = `inset(100% ${S.domeX}vw 0% ${S.domeX}vw round 50vw 50vw 0vw 0vw / ${S.domeV}vw ${S.domeV}vw 0vw 0vw)`
const DOME_FULL   = 'inset(0% 0vw 0% 0vw round 0vw 0vw 0vw 0vw)'

const stopScroll = (e) => e.preventDefault()
const stopKeys = (e) => {
  const keys = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ']
  if (keys.includes(e.key)) e.preventDefault()
}
function lockScroll() {
  $lenis?.stop()
  window.addEventListener('wheel', stopScroll, { passive: false })
  window.addEventListener('touchmove', stopScroll, { passive: false })
  window.addEventListener('keydown', stopKeys)
}
function unlockScroll() {
  $lenis?.start()
  window.removeEventListener('wheel', stopScroll)
  window.removeEventListener('touchmove', stopScroll)
  window.removeEventListener('keydown', stopKeys)
}

const route = useRoute()

onMounted(() => {
  const hasHash = Boolean(route.hash && route.hash !== '#hero')
  if (!hasHash) {
    window.scrollTo(0, 0)
    lockScroll()
  } else {
    introDone.value = true
  }

  const startAnimations = () => {
    measurePan()

    ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          unlockScroll()
          introDone.value = true
          stageCream.value = true // arch is full-screen now, so the green behind it is never needed again
        },
      })

      tl.fromTo(archEl.value, { clipPath: ARCH_HIDDEN }, {
        clipPath: ARCH_RISEN, duration: 1.4, ease: 'power3.out',
      }, 0.3)
        .fromTo('.hero__ring', { yPercent: 100 }, {
          yPercent: 0, duration: 1.4, ease: 'power3.out', stagger: 0.12,
        }, 0.3)
        .fromTo(imgEl.value, { scale: 0.65 }, { scale: 0.7, duration: 1.4, ease: 'power3.out' }, 0.3)
        .fromTo(archEl.value, { clipPath: ARCH_RISEN }, {
          clipPath: ARCH_FULL, duration: 1.6, ease: 'power3.inOut', immediateRender: false,
        }, '+=0.4')
        .to(imgEl.value, { scale: 1, duration: 1.6, ease: 'power3.inOut' }, '<')
        .to('.hero__ring', { opacity: 0, duration: 0.5 }, '<')
        .from('.hero__content > *', { y: 40, opacity: 0, duration: 0.9, ease: 'power2.out', stagger: 0.15 }, '-=0.5')

      if (!IS_PINNED) {
        // Smaller screens use normal document flow instead of a long pinned scroll.
        // The cream section "pops up": after a small scroll it rises from below the photo with a
        // soft scale/fade, and its words then fade in one by one.
        gsap.set(domeEl.value, { opacity: 0, y: 90, scale: 0.94, transformOrigin: '50% 100%' })
        ScrollTrigger.create({
          trigger: heroEl.value.querySelector('.hero__top'),
          start: 'bottom 85%', // once the photo has scrolled up by ~15% of the screen
          once: true,
          onEnter: () => {
            gsap.to(domeEl.value, { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'power3.out' })
            gsap.delayedCall(0.35, revealWords)
          },
        })
        return
      }

      // ONE ScrollTrigger drives every phase below, in strict order — nothing to fall out of sync
      ScrollTrigger.create({
        trigger: heroEl.value,
        start: 'top top',
        end: SCROLL_END,
        pin: true,
        pinSpacing: true,
        scrub: true,
        animation: gsap.timeline()
          .to(imgEl.value, { y: -panDistance, ease: 'none', duration: 0.9 }, 0)
          .to('.hero__shade', { opacity: 0.75, ease: 'none', duration: 0.9 }, 0)
          .to('.hero__content', { yPercent: -150, ease: 'none', duration: 0.6 }, 0)
          .fromTo(domeEl.value,
            { clipPath: DOME_HIDDEN },
            { clipPath: DOME_FULL, ease: 'none', duration: 0.8, immediateRender: false },
            1.3
          )
          // the whole statement fades and scales in together, once the dome is fully open
          .call(revealWords, [], 1.55),
      })
    }, heroEl.value)
  }

  if (imgEl.value?.complete && imgEl.value.naturalWidth > 0) {
    startAnimations()
  } else {
    imgEl.value?.addEventListener('load', startAnimations, { once: true })
  }
})

onBeforeUnmount(() => {
  ctx && ctx.revert()
  unlockScroll()
})
</script>

<style scoped>
/* svh = visible height on phones with the URL bar showing; vh is the fallback */
.hero { width: 100%; height: 100vh; height: 100svh; }
.hero__stage { position: relative; width: 100%; height: 100vh; height: 100svh; overflow: hidden; background: var(--color-green); }
.hero__top { position: absolute; inset: 0; } /* no z-index on purpose: layers inside still stack with the dome */
.hero__stage.is-done { background: var(--color-cream); } /* after the intro, no green can show at the edge */

/* ---- arch: initial clip-path + rings, per breakpoint (phone first) ---- */
.hero__arch {
  position: absolute; inset: 0; z-index: 2;
  clip-path: inset(100vh 12vw 0vh 12vw round 38vw 38vw 0vw 0vw);
  will-change: clip-path;
}
.hero__ring {
  position: absolute; bottom: 0; z-index: 1;
  border: 1px solid rgba(255,255,255,0.18); border-bottom: none;
  border-radius: 999px 999px 0 0;
}
.hero__ring--inner { left: calc(12vw - 1.2rem); right: calc(12vw - 1.2rem); height: calc(60vh + 1.2rem); }
.hero__ring--outer { left: calc(12vw - 2.6rem); right: calc(12vw - 2.6rem); height: calc(60vh + 2.6rem); }

@media (min-width: 640px) {
  .hero__arch { clip-path: inset(100vh 24vw 0vh 24vw round 26vw 26vw 0vw 0vw); }
  .hero__ring--inner { left: calc(24vw - 1.2rem); right: calc(24vw - 1.2rem); height: calc(58vh + 1.2rem); }
  .hero__ring--outer { left: calc(24vw - 2.6rem); right: calc(24vw - 2.6rem); height: calc(58vh + 2.6rem); }
}
@media (min-width: 1200px) {
  .hero__arch { clip-path: inset(100vh 34vw 0vh 34vw round 16vw 16vw 0vw 0vw); }
  .hero__ring--inner { left: calc(34vw - 1.2rem); right: calc(34vw - 1.2rem); height: calc(55vh + 1.2rem); }
  .hero__ring--outer { left: calc(34vw - 2.6rem); right: calc(34vw - 2.6rem); height: calc(55vh + 2.6rem); }
}

.hero__img {
  position: absolute; top: 0; left: 0;
  display: block;
  transform-origin: 50% 0%;
  /* phone + tablet: image simply fills the whole screen (sides get cropped) */
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}
@media (min-width: 1200px) {
  /* desktop: your original behaviour (natural height, can pan on scroll) */
  .hero__img { height: auto; min-height: 100%; }
}
.hero__shade { position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,0.45), transparent 55%); }

.hero__content {
  position: absolute; inset: 0; z-index: 3;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  text-align: center; color: #fff; pointer-events: none;
  padding: 0 1rem;
}
.hero__content :deep(h1) { font-family: var(--font-heading); font-weight: 500; font-size: clamp(3rem, 12vw, 10rem); line-height: 0.9; }
.hero__content :deep(p) {
  margin-top: clamp(1.25rem, 3vh, 2.5rem);
  font-family: var(--font-script);
  font-size: clamp(1.6rem, 4vw, 2.7rem);
  font-weight: 400;
  line-height: 1;
  color: #fff;
}

/* the dome overlay — same pinned box, so it can never desync from the photo above */
.hero__dome {
  position: absolute;
  inset: 0;
  z-index: 4;
  background: var(--color-cream);
  clip-path: inset(100vh 0vw 0vh 0vw round 50vw 50vw 0vw 0vw / 10vw 10vw 0vw 0vw);
  will-change: clip-path;
  overflow: hidden;
}
.hero__dome-inner { padding: clamp(4.5rem, 16vh, 12rem) clamp(1.25rem, 6vw, 6rem) 3rem; }

.about__center {
  width: 100%;
  max-width: none;
  margin: 0 auto;
  padding: 0 4vw;
  text-align: center;
}

.about__statement {
  width: 100%;
  max-width: 1500px;
  margin: 0 auto;

  font-family: var(--font-heading);
  font-size: clamp(1.35rem, 6vw, 2.2rem); /* phone */
  line-height: 1.3;
  letter-spacing: -0.01em;

  color: var(--color-gold);
}
@media (min-width: 640px) and (max-width: 1199px) {
  .hero__stage { background: var(--color-cream); }

  .hero,
  .hero__stage { height: auto; }

  .hero__top {
    position: relative;
    inset: auto;
    height: 100vh;
    height: 100svh;
    background: var(--color-green);
  }

  .hero__dome {
    position: relative;
    inset: auto;
    clip-path: none;
    will-change: auto;
    overflow: visible;
    margin-top: -2rem;
    border-radius: 2rem 2rem 0 0;
  }

  .hero__dome-inner { padding: 3rem clamp(1.5rem, 6vw, 4rem); }
}
@media (min-width: 640px) {
  .about__statement { font-size: clamp(1.8rem, 4.2vw, 3rem); line-height: 1.27; letter-spacing: -0.02em; } /* tablet */
}
@media (min-width: 1200px) {
  .about__statement { font-size: clamp(2.5rem, 4vw, 5.3rem); } /* desktop (original) */
}

/* phones held sideways: very little height, so tighten */
@media (max-height: 480px) and (orientation: landscape) {
  .hero__dome-inner { padding-top: 3rem; padding-bottom: 1rem; }
  .about__statement { font-size: clamp(1.1rem, 2.6vw, 1.6rem); line-height: 1.25; }
  .hero__content :deep(h1) { font-size: clamp(2.2rem, 9vh, 4rem); }
  .hero__content :deep(p) { margin-top: 0.75rem; }
}

/* =====================================================================
   MOBILE VIEW (phones, up to 639px)

   Home screen first, then the cream paragraph section, then the map:
     1. the photo hero fills the screen (same arch intro, title up in the sky)
     2. the cream block follows as a normal section (curved top), exactly as in the design
   There is no pin and no long scroll. Nothing has a fixed height except the photo screen,
   so the cream block is always exactly as tall as its paragraph on every phone.
   ===================================================================== */
@media (max-width: 639px) {
  .hero__stage { background: var(--color-cream); }

  .hero,
  .hero__stage { height: auto; }

  /* 1. home screen: the photo layers become a normal one-screen block */
  .hero__top {
    position: relative;
    inset: auto;
    height: 100vh;
    height: 100svh;
    background: var(--color-green);   /* the green the arch rises out of during the intro */
  }
  .hero__arch { clip-path: inset(100% 12vw 0% 12vw round 38vw 38vw 0vw 0vw); }
  .hero__ring--inner { height: calc(60% + 1.2rem); }
  .hero__ring--outer { height: calc(60% + 2.6rem); }
  .hero__img { object-position: 32% center; }

  /* title + tagline sit up in the sky */
  .hero__content {
    justify-content: flex-start;
    padding-top: 22vh;
    padding-top: 22svh;
  }
  .hero__content :deep(h1) {
    font-size: clamp(2.8rem, 15vw, 4.5rem);
    line-height: 0.95;
  }
  .hero__content :deep(p) {
    margin-top: 1.25rem;
    font-size: 1.7rem;
  }

  /* 2. cream section: normal flow, curved top tucked over the bottom of the photo */
  .hero__dome {
    position: relative;
    inset: auto;
    clip-path: none;
    will-change: auto;
    overflow: visible;
    margin-top: -2rem;
    border-radius: 2rem 2rem 0 0;
  }
  .hero__dome-inner { padding: 3rem 1.25rem 2rem; }
  .about__center { padding: 0; }
  .about__statement {
    max-width: 34rem;
    font-size: clamp(1.5rem, 7.25vw, 2.2rem);  /* ~28.5px on a 393px phone */
    line-height: 1.35;
    letter-spacing: -0.02em;
    overflow-wrap: break-word;
  }
}

/* ============ SMALL PHONES (iPhone SE, older Androids, up to 380px) ============ */
@media (max-width: 380px) {
  .hero__content :deep(h1) { font-size: 2.6rem; }
  .hero__content :deep(p) { font-size: 1.5rem; }
  .about__statement { font-size: 1.5rem; }
}

/* ============ SHORT PHONE SCREENS (portrait, under 700px tall) ============ */
@media (max-width: 639px) and (max-height: 700px) {
  .hero__content { padding-top: 16vh; padding-top: 16svh; }
}

.about__word {
  display: inline-block;
  opacity: 0;
  transform: translateY(15px);
}

/* GSAP wraps the pinned hero in a .pin-spacer; make it cream too so no gap can show through */
:global(.pin-spacer) { background: var(--color-cream); }
</style>