<template>
  <header
    class="nav"
    :class="{ 'nav--visible': isVisible, 'nav--solid': isSolid }"
  >

    <!-- MENU -->
    <div class="menu-wrapper">

      <button
        class="nav__menu"
        type="button"
        aria-label="Open menu"
        :aria-expanded="menuOpen"
        @click="menuOpen = !menuOpen"
      >
        <span class="nav__lines">
          <span></span>
          <span></span>
        </span>
        <span>{{ header?.menu_button?.data?.button_label }}</span>
      </button>

      <!-- SMALL MENU DROPDOWN -->
      <Transition name="menu-dropdown">
        <div v-if="menuOpen" class="menu-dropdown">
          <NuxtLink
            v-for="(m, i) in header?.menu ?? []"
            :key="i"
            :to="m.itemurl"
            @click="onMenuClick(m.itemurl)"
          >
            {{ m.item }}
          </NuxtLink>
        </div>
      </Transition>

    </div>


    <!-- CENTER LOGO -->
    <NuxtLink to="/" class="nav__logo">
      <img
        v-if="header?.logo?.url"
        :src="header.logo.url"
        :alt="header.logo.alt_text || 'Aambal Resort'"
      />
    </NuxtLink>


    <!-- RIGHT SIDE -->
    <div class="nav__actions">
      <NuxtLink
        v-if="header?.booking_button?.data?.button_label"
        :to="header.booking_button.data.button_url || '/book'"
        class="nav__cta"
      >
        {{ header.booking_button.data.button_label }}
      </NuxtLink>
    </div>

  </header>
</template>


<script setup>
const props = defineProps({
  header: { type: Object, default: null },
})

// Route of your booking page
const BOOKING_PATH = '/book'

const { $lenis } = useNuxtApp()
const route = useRoute()
const introDone = useState('introDone', () => false)

const menuOpen = ref(false)

// The intro animation only runs on the home page, so on every other page
// the navbar must be visible straight away.
const isVisible = computed(() => introDone.value || route.path !== '/')

// The booking page has a light background, so the navbar switches to dark text on cream.
const isSolid = computed(() => route.path.startsWith(BOOKING_PATH))

function closeMenu() {
  menuOpen.value = false
}

function onMenuClick(url) {
  closeMenu()
  if (typeof window === 'undefined' || !url) return
  const [pathPart, hashPart] = url.split('#')
  const targetPath = (pathPart || '/').split('?')[0] || '/'
  if (route.path === targetPath && hashPart) {
    nextTick(() => {
      const el = document.getElementById(hashPart)
      if (!el) return
      if ($lenis) {
        $lenis.start()
        $lenis.scrollTo(el, { offset: hashPart === 'hero' ? 0 : -80 })
      } else {
        el.scrollIntoView({ behavior: 'smooth' })
      }
    })
  }
}

// Close the dropdown whenever the route changes
watch(() => route.fullPath, closeMenu)
</script>


<style scoped>

.nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 50;

  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;

  padding: 1.5rem clamp(1.25rem, 3vw, 3rem);

  color: #fff;

  background: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0.35),
    transparent
  );

  font-family: var(--font-body);  
  font-size: 0.9rem;               
  letter-spacing: 0.18em;
  text-transform: uppercase;

  opacity: 0;
  transform: translateY(-16px);
  pointer-events: none;

  transition:
    opacity 0.8s ease,
    transform 0.8s ease,
    background 0.3s ease,
    color 0.3s ease;
}


.nav--visible {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
}


/* Light-page variant (booking page) */
.nav--solid {
  color: #183c28;
  background: #faf4ea;
  border-bottom: 1px solid #e5dccb;
}


.nav a,
.nav button {
  color: inherit;
  text-decoration: none;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
}


.menu-wrapper {
  position: relative;
  justify-self: start;
}


/* PRIMARY font: Menu button */
.nav .nav__menu {
  display: flex;
  align-items: center;
  gap: 0.9rem;

  background: none;
  border: none;
  cursor: pointer;

  font-family: var(--font-heading);   /* Cormorant Garamond */
  font-size: 1.15rem;                 /* MENU BUTTON SIZE */
  font-weight: 600;
}


.nav__lines {
  display: grid;
  gap: 6px;
  width: 26px;
}


.nav__lines span {
  height: 1px;
  background: currentColor;

  transition: transform 0.3s ease;
}


.nav__menu:hover .nav__lines span:last-child {
  transform: scaleX(0.6);
  transform-origin: right;
}


/* =========================
   DROPDOWN MENU
========================= */

.menu-dropdown {
  position: absolute;

  top: calc(100% + 1.2rem);
  left: 0;

  width: 210px;

  padding: 0.6rem 0;

  background: rgba(15, 59, 45, 0.94);   /* --color-green; was blue */

  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);

  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 12px;

  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.25);

  display: flex;
  flex-direction: column;

  z-index: 100;
}


/* PRIMARY font: dropdown links */
.nav .menu-dropdown a {
  display: block;

  padding: 0.75rem 1.2rem;

  color: #fff;

  font-family: var(--font-heading);   /* Cormorant Garamond */
  font-size: 1.1rem;                  /* DROPDOWN LINK SIZE */
  font-weight: 600;
  letter-spacing: 0.12em;

  transition:
    background 0.25s ease,
    padding-left 0.25s ease,
    color 0.25s ease;
}


.nav .menu-dropdown a:hover {
  background: rgba(255, 255, 255, 0.12);

  padding-left: 1.5rem;

  color: #f7dd9a;
}


/* Dropdown animation */

.menu-dropdown-enter-active,
.menu-dropdown-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}


.menu-dropdown-enter-from,
.menu-dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}


.nav__logo {
  display: flex;
  align-items: center;
  justify-content: center;
}


.nav__logo img {
  width: 90px;
  height: auto;

  display: block;
  object-fit: contain;
}


.nav__actions {
  justify-self: end;

  display: flex;
  align-items: center;

  gap: 2rem;
}


/* SECONDARY font: Contact + Book a stay */
.nav .nav__link {
  position: relative;

  font-family: var(--font-body);   /* Proza Libre */
  font-size: 0.85rem;              /* CONTACT SIZE */
}


.nav__link::after {
  content: '';

  position: absolute;

  left: 0;
  right: 0;
  bottom: -4px;

  height: 1px;

  background: currentColor;

  transform: scaleX(0);
  transform-origin: left;

  transition: transform 0.3s ease;
}


.nav__link:hover::after {
  transform: scaleX(1);
}


.nav .nav__cta {
  padding: 0.75rem 1.5rem;

  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 999px;

  white-space: nowrap;

  font-family: var(--font-body);   /* Proza Libre */
  font-size: 0.85rem;              /* BOOK A STAY SIZE */

  transition:
    background 0.3s ease,
    color 0.3s ease,
    border-color 0.3s ease;
}


.nav__cta:hover {
  background: #fff;
  color: var(--color-plum);
}


.nav--solid .nav__cta {
  border-color: rgba(24, 60, 40, 0.45);
}


.nav--solid .nav__cta:hover {
  background: #183c28;
  border-color: #183c28;
  color: #fff;
}


/* =========================
   FOCUS
========================= */

.nav a:focus-visible,
.nav button:focus-visible {
  outline: 1px solid currentColor;
  outline-offset: 6px;
}


@media (max-width: 900px) {
  .nav {
    padding: 1.25rem clamp(1.25rem, 3vw, 2rem);
    font-size: 0.82rem;
  }

  .nav__actions {
    gap: 1.25rem;
  }

  .nav__logo img {
    width: 78px;
  }
}

@media (max-width: 640px) {
  .nav {
    padding: 1rem clamp(1rem, 4vw, 1.5rem);
    font-size: 0.8rem;
  }

  .nav__link {
    display: none;
  }

  .nav__actions {
    gap: 0.5rem;
  }

  .nav__logo img {
    width: 64px;
  }

  .nav .nav__menu {
    font-size: 1rem;
    gap: 0.55rem;
  }

  .nav__lines {
    width: 22px;
  }

  .nav .nav__cta {
    font-size: 0.72rem;
    padding: 0.55rem 0.85rem;
  }

  .menu-dropdown {
    top: calc(100% + 0.75rem);
    width: min(185px, calc(100vw - 2rem));
  }

  .nav .menu-dropdown a {
    font-size: 1rem;
  }
}

@media (max-width: 360px) {
  .nav {
    padding: 0.85rem 0.75rem;
  }

  .nav .nav__menu {
    font-size: 0.92rem;
    gap: 0.45rem;
  }

  .nav__lines {
    width: 20px;
  }

  .nav__logo img {
    width: 54px;
  }

  .nav .nav__cta {
    font-size: 0.65rem;
    padding: 0.5rem 0.65rem;
  }
}

</style>



