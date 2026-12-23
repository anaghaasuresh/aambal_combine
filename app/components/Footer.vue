<template>
  <footer ref="footerEl" class="footer">
    <div ref="footerInner" class="footer__inner">
      <!-- Centre content -->
      <div class="footer__center">
        <div class="address">
          <h2 class="address-title" data-anim="line" v-html="footer?.title"></h2>
        </div>

        <!-- Contact icons: each one is a real link -->
        <nav class="contact-row" data-anim="ctn" aria-label="Contact Aambal Resort">
          <template v-for="(item, i) in contacts" :key="item.key">
            <span v-if="i > 0" class="contact-divider" aria-hidden="true"></span>

            <a
              class="contact-link"
              :href="item.href"
              :aria-label="item.label"
              :title="item.label"
              :target="item.external ? '_blank' : undefined"
              :rel="item.external ? 'noopener noreferrer' : undefined"
              @click="onLinkClick($event, item)"
            >
              <Icon :icon="item.icon" aria-hidden="true" />
            </a>
          </template>
        </nav>

        <!-- KERALA, INDIA flanked by lines -->
        <div class="region" data-anim="ctn">
          <span class="region-line" aria-hidden="true"></span>
          <span class="region-text">{{ footer?.location_line }}</span>
          <span class="region-line" aria-hidden="true"></span>
        </div>
      </div>

      <!-- Bottom bar -->
      <div class="footer__bottom">
        <div data-anim="ctn" class="bottom-divider"></div>

        <div class="bottom-content">
          <div class="bottom-left" data-anim="line">
            <p class="legal-copy">{{ footer?.bottomline_copyright_labe }}</p>
            <div class="legal-links">
              <template v-for="(link, i) in footer?.privacy_policy ?? []" :key="i">
                <span v-if="i > 0" class="dot">&bull;</span>
                <a :href="link.url" class="legal-link">{{ link.label }}</a>
              </template>
            </div>
          </div>

          <div class="bottom-right" data-anim="line">
            <img
              v-if="footer?.logo?.url"
              :src="footer.logo.url"
              :alt="footer.logo.alt_text || 'Aambal Resort'"
              class="mini-lotus"
              @error="onImgError"
            />
            <span class="sep">|</span>
            <span class="loc-text">{{ footer?.bottom_line_location }}</span>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { Icon } from '@iconify/vue'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}


const props = defineProps({
  footer: { type: Object, default: null },
})

const ICON_MAP = {
  location: 'solar:map-point-linear',
  phone: 'solar:phone-bold',
  whatsapp: 'mdi:whatsapp',
  instagram: 'mdi:instagram',
  email: 'solar:letter-linear',
}

const contacts = computed(() =>
  (props.footer?.social_icons ?? []).map((item, i) => {
    const key = item.iconname || `social-${i}`
    const icon = key.includes(':') ? key : (ICON_MAP[key] || key)
    const href = item.iconurl || '#'
    const external = /^https?:\/\//i.test(href)
    return {
      key,
      icon,
      label: key,
      href,
      external,
    }
  })
)

const footerEl = ref(null)
const footerInner = ref(null)

// mailto: does nothing on desktops with no mail app set up, so on desktop
// the email icon opens Gmail's compose window instead. Phones keep mailto:.
function onLinkClick(e, item) {
  if (item.key !== 'email' && !item.href.startsWith('mailto:')) return
  if (window.matchMedia('(pointer: coarse)').matches) return
  e.preventDefault()
  const emailAddr = item.href.replace(/^mailto:/i, '')
  window.open(
    `https://mail.google.com/mail/?view=cm&fs=1&to=${emailAddr}`,
    '_blank',
    'noopener,noreferrer'
  )
}

function onImgError(e) {
  e.target.style.display = 'none'
}

let ctx = null

// 100% scroll-scrubbed animation, works both down and up
function setAnimationProgress(p) {
  const root = footerEl.value
  const inner = footerInner.value
  if (!root || !inner) return

  const clampedP = Math.min(1, Math.max(0, p))



  gsap.set(inner, {
    scale: 0.8 + 0.2 * clampedP,
    opacity: Math.min(1, clampedP * 2),
    force3D: true,
  })

  // 2. Upward line reveals (title, legal, location)
  const lines = root.querySelectorAll('[data-anim="line"]')
  if (lines.length) {
    const lineRange = Math.min(1, Math.max(0, (clampedP - 0.18) / 0.72))
    lines.forEach((line, i) => {
      const staggerStart = (i / lines.length) * 0.25
      const indP = Math.min(1, Math.max(0, (lineRange - staggerStart) / 0.75))
      gsap.set(line, {
        opacity: indP,
        yPercent: 100 * (1 - indP),
        force3D: true,
      })
    })
  }

 
  const containers = root.querySelectorAll('[data-anim="ctn"]')
  if (containers.length) {
    const ctnP = Math.min(1, Math.max(0, (clampedP - 0.05) / 0.55))
    containers.forEach((ctn) => {
      gsap.set(ctn, {
        opacity: ctnP,
        y: 25 * (1 - ctnP),
        force3D: true,
      })
    })
  }
}

function revealText() {
  setAnimationProgress(1)
}

function hideText() {
  setAnimationProgress(0)
}

defineExpose({
  setAnimationProgress,
  revealText,
  hideText,
})

onMounted(async () => {
  await nextTick()
  if (typeof window === 'undefined') return

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  ctx = gsap.context(() => {
    const root = footerEl.value
    const inner = footerInner.value
    if (!root || !inner) return

    if (reduceMotion) {
      gsap.set(inner, { opacity: 1, scale: 1 })
      return
    }

    setAnimationProgress(0)
  }, footerEl.value)
})

onBeforeUnmount(() => {
  if (ctx) ctx.revert()
})
</script>

<style scoped>
.footer {
  --green: #0d2c19;
  --green-deep: #071a0f;
  --gold: #e0bc78;
  --cream: #efe6d2;
  --heading: 'Cormorant Garamond', Georgia, serif;
  --sans: var(--font-body);

  position: relative;
  width: 100%;
  height: 100vh;
  min-height: 100vh;
  color: var(--cream);
  background: radial-gradient(ellipse at 50% 50%, #0d2c19 0%, var(--green) 55%, var(--green-deep) 100%);
  font-family: var(--sans);
  text-transform: uppercase;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.footer__inner {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transform-origin: center bottom;
  will-change: transform, opacity;
}

.footer__center {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: clamp(150px, 30vh, 300px) 3vw 0;
  text-align: center;
}


.address {
  width: 100%;
  overflow: hidden;
}

.address-title {
  margin: 0;
  font-family: var(--heading);
  font-weight: 400;
  font-size: clamp(1.6rem, 4.6vw, 5rem);
  line-height: 1.2;
  letter-spacing: 0.34em;
  padding-left: 0.34em; /* balances the trailing letter-spacing so the text is truly centred */
  color: var(--gold);
  will-change: transform, opacity;
}

.address-title :deep(p) {
  margin: 0;
}


.contact-row {
  margin-top: clamp(2.5rem, 6vh, 4.5rem);
  display: flex;
  align-items: center;
  justify-content: center;
}

.contact-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.6rem clamp(0.8rem, 3vw, 3.2rem);
  color: var(--gold);
  text-decoration: none;
  transition: color 0.25s ease, transform 0.25s ease;
}

.contact-link :deep(svg) {
  width: clamp(20px, 1.9vw, 32px);
  height: clamp(20px, 1.9vw, 32px);
  display: block;
}

.contact-link:hover {
  color: #fff3d4;
  transform: translateY(-3px);
}

.contact-link:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 4px;
  border-radius: 6px;
}

.contact-divider {
  width: 1px;
  height: clamp(20px, 1.9vw, 30px);
  background: var(--gold);
  opacity: 0.9;
}


.region {
  margin-top: clamp(1.2rem, 3vh, 2rem);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(1rem, 2.2vw, 2.2rem);
  color: var(--gold);
}

.region-line {
  display: block;
  width: clamp(40px, 14.5vw, 250px);
  height: 1px;
  background: var(--gold);
  opacity: 0.85;
}

.region-text {
  font-family: var(--heading);
  font-size: clamp(0.95rem, 1.5vw, 1.6rem);
  letter-spacing: 0.34em;
  padding-left: 0.34em;
  white-space: nowrap;
}


.footer__bottom {
  width: 100%;
  padding: 0 3% 32px;
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
}

.bottom-divider {
  width: 100%;
  height: 1px;
  background: rgba(224, 188, 120, 0.35);
  margin-bottom: 22px;
}

.bottom-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  font-size: clamp(0.6rem, 0.8vw, 0.75rem);
  letter-spacing: 0.26em;
  color: var(--gold);
}

.bottom-left {
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow: hidden;
}

.legal-copy {
  margin: 0;
}

.legal-links {
  display: flex;
  align-items: center;
  gap: 8px;
}

.legal-link {
  color: inherit;
  text-decoration: none;
  transition: color 0.2s;
}

.legal-link:hover {
  color: var(--cream);
}

.dot {
  opacity: 0.6;
}

.bottom-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.mini-lotus {
  height: 20px;
  width: auto;
  object-fit: contain;
  display: block;
}

.sep {
  opacity: 0.45;
  margin: 0 2px;
}

.loc-text {
  color: var(--gold);
}

/* ---------- Responsive ---------- */
@media (max-width: 991px) {
  .footer__center {
    padding-top: 130px;
  }
  .address-title {
    letter-spacing: 0.2em;
    padding-left: 0.2em;
    font-size: clamp(1.4rem, 6vw, 3rem);
  }
  .bottom-content {
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 16px;
  }
  .legal-links {
    justify-content: center;
  }
}

@media (max-width: 520px) {
  .contact-link {
    padding: 0.5rem 0.7rem;
  }
  .region-text {
    letter-spacing: 0.2em;
  }
}

@media (prefers-reduced-motion: reduce) {
  .contact-link {
    transition: none;
  }
  .contact-link:hover {
    transform: none;
  }
}

/* ---------- MOBILE: remove the big empty gap ----------
   On desktop the footer is exactly one screen tall (100vh) and the bottom bar is pushed
   to the bottom. On a tall phone that leaves a large empty band, so here the footer is only
   as tall as its content. Keep this block LAST so it overrides the rules above. */
@media (max-width: 700px) {
  .footer__inner {
    justify-content: space-between;   /* bottom bar stays pinned to the bottom */
  }

  .footer__center {
    flex: 1;                          /* takes all the space above the bottom bar */
    justify-content: center;          /* title, icons and region stay centred in it */
    padding-top: 0;
    gap: clamp(24px, 4vh, 40px);
  }

  .contact-row,
  .region {
    margin-top: 0;                    /* the gap above now controls the spacing */
  }

  .footer__bottom {
    padding-bottom: calc(24px + env(safe-area-inset-bottom, 0px));  /* clears the iPhone home bar */
  }
}

@media (max-width: 640px) {
  .focus-section { background-color: #0f3a1c; }  /* match the palms */

  .focus-img--bg,
  .focus-img--woman {
    object-fit: contain;
    object-position: center;
  }
}
</style>