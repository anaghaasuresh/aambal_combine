<template>
  <div class="booking-page">
    <div class="booking-container">
      <!-- Book Room / Book Event switch -->
      <div id="booking-content" class="booking-type-actions">
        <button
          type="button"
          class="booking-type-btn"
          :class="{ active: bookingType === 'room' }"
          :aria-pressed="bookingType === 'room'"
          @click="bookingType = 'room'"
        >
          Book Room
        </button>
        <button
          type="button"
          class="booking-type-btn"
          :class="{ active: bookingType === 'event' }"
          :aria-pressed="bookingType === 'event'"
          @click="bookingType = 'event'"
        >
          Book Event
        </button>
      </div>

      <!-- ================= ROOMS ================= -->
      <template v-if="bookingType === 'room'">
        <!-- Room listings -->
        <section class="rooms-listings-section">
          <div v-for="room in allRooms" :key="room.id" class="room-booking-card">
            <div class="card-left-content">
              <div class="room-image-slider">
                <img :src="room.image" :alt="room.alt" class="room-photo" />
              </div>

              <div class="room-details-body">
                <h2 class="room-title clickable" @click="openRoomModal(room)" title="View room details">{{ room.name }}</h2>
                <p class="room-description">{{ room.description }}</p>
              </div>
            </div>

            <div class="card-right-summary">
              <div class="price-header-box">
                <span class="total-price-val">{{ room.priceText }}</span>
                <span class="total-price-sub">{{ room.nightsText }}</span>
              </div>

              <div class="stay-meta-box">
                <div class="stay-meta-line">
                  <span class="meta-svg">
                    <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                  </span>
                  <span class="meta-text">{{ room.roomNo }} room, {{ room.guestsNo }} guests</span>
                </div>
              </div>

              <button class="reserve-cta-btn" @click="initiateBooking(room)">
                Enquire for room {{ room.id }}
              </button>
            </div>
          </div>
        </section>
      </template>

      <!-- ================= EVENT ENQUIRY ================= -->
      <template v-if="bookingType === 'event'">
        <section class="event-enquiry" aria-labelledby="event-enquiry-title">
          <!-- Enquiry form -->
          <form v-if="!submitted" class="event-card" novalidate @submit.prevent="submitEnquiry">
            <header class="event-head">
              <span class="event-eyebrow">Aambal Resort &amp; Events</span>
              <h2 id="event-enquiry-title" class="event-title">Plan Your Event With Us</h2>
              <p class="event-sub">Tell us about your event. Our team will get in touch with you.</p>
            </header>

            <div class="event-grid">
              <!-- Full name -->
              <div class="field field--full" :class="{ 'has-error': errors.fullName }">
                <label for="ev-name">Full Name</label>
                <input
                  id="ev-name"
                  v-model.trim="form.fullName"
                  type="text"
                  autocomplete="name"
                  placeholder="Your full name"
                  :aria-invalid="!!errors.fullName"
                  @blur="validateField('fullName')"
                />
                <span v-if="errors.fullName" class="field-error">{{ errors.fullName }}</span>
              </div>

              <!-- Email -->
              <div class="field" :class="{ 'has-error': errors.email }">
                <label for="ev-email">Email Address</label>
                <input
                  id="ev-email"
                  v-model.trim="form.email"
                  type="email"
                  autocomplete="email"
                  inputmode="email"
                  placeholder="you@example.com"
                  :aria-invalid="!!errors.email"
                  @blur="validateField('email')"
                />
                <span v-if="errors.email" class="field-error">{{ errors.email }}</span>
              </div>

              <!-- Phone -->
              <div class="field" :class="{ 'has-error': errors.phone }">
                <label for="ev-phone">Phone Number</label>
                <input
                  id="ev-phone"
                  v-model.trim="form.phone"
                  type="tel"
                  autocomplete="tel"
                  inputmode="tel"
                  placeholder="+91 98765 43210"
                  :aria-invalid="!!errors.phone"
                  @blur="validateField('phone')"
                />
                <span v-if="errors.phone" class="field-error">{{ errors.phone }}</span>
              </div>

              <!-- Event type -->
              <div class="field">
                <label for="ev-type">Event Type</label>
                <div class="select-wrap">
                  <select id="ev-type" v-model="form.eventType">
                    <option v-for="t in eventTypes" :key="t" :value="t">{{ t }}</option>
                  </select>
                </div>
              </div>

              <!-- Preferred date -->
              <div class="field" :class="{ 'has-error': errors.eventDate }">
                <label for="ev-date">Preferred Date</label>
                <input
                  id="ev-date"
                  v-model="form.eventDate"
                  type="date"
                  :min="today"
                  :aria-invalid="!!errors.eventDate"
                  @blur="validateField('eventDate')"
                />
                <span v-if="errors.eventDate" class="field-error">{{ errors.eventDate }}</span>
                <span v-else-if="form.eventDate" class="field-hint">{{ prettyDate }}</span>
              </div>

              <!-- Expected guests -->
              <div class="field field--full">
                <label for="ev-guests">Expected Guests</label>
                <div class="select-wrap">
                  <select id="ev-guests" v-model="form.guests">
                    <option v-for="g in guestRanges" :key="g" :value="g">{{ g }}</option>
                  </select>
                </div>
              </div>

              <!-- Honeypot: real people never see or fill this, bots do -->
              <div class="hp" aria-hidden="true">
                <label for="ev-website">Website</label>
                <input id="ev-website" v-model="form.website" type="text" tabindex="-1" autocomplete="off" />
              </div>
            </div>

            <p v-if="sendError" class="send-error" role="alert">{{ sendError }}</p>

            <button type="submit" class="submit-btn" :disabled="sending">
              {{ sending ? 'Sending…' : 'Submit Enquiry' }}
            </button>

            <p class="event-footnote">Our team will contact you to discuss your requirements.</p>
          </form>

          <!-- Thank-you screen -->
          <div v-else class="event-card event-success" role="status">
            <div class="success-badge" aria-hidden="true">&check;</div>
            <span class="event-eyebrow">Enquiry received</span>
            <h2 class="event-title">Thank you, {{ firstName }}</h2>
            <p class="event-sub">
              We have your enquiry for a <strong>{{ form.eventType.toLowerCase() }}</strong>
              on <strong>{{ prettyDate }}</strong> for <strong>{{ form.guests }}</strong> guests.
              Our team will contact you on <strong>{{ form.phone }}</strong> or at
              <strong>{{ form.email }}</strong> shortly.
            </p>
            <button type="button" class="submit-btn submit-btn--ghost" @click="reset">Send another enquiry</button>
          </div>
        </section>
      </template>

      <!-- Multi-room summary bar -->
      <!-- <transition name="bar-slide">
        <div
          v-if="bookingType === 'room' && selectedRoomIds.length > 0 && footerProgress === 0"
          class="floating-booking-summary-bar"
        >
          <div class="floating-bar-inner">
            <div class="floating-left">
              <span class="floating-room-count">
                <strong>{{ selectedRoomIds.length }}</strong> room{{ selectedRoomIds.length > 1 ? 's' : '' }} selected
              </span>
              <span class="floating-dates">{{ guestFormGuests }} guest{{ guestFormGuests > 1 ? 's' : '' }}</span>
            </div>
            <div class="floating-right">
              <div class="floating-price-box">
                <span class="floating-total-label">Total (incl. GST)</span>
                <span class="floating-total-amount">{{ formatINR(computeCombinedTotal()) }}</span>
              </div>
              <button class="floating-book-btn" @click="openCheckoutModal">
                Book {{ selectedRoomIds.length }} room{{ selectedRoomIds.length > 1 ? 's' : '' }}
              </button>
            </div>
          </div>
        </div>
      </transition> -->
    </div>

    <!-- Room details modal -->
    <transition name="modal-fade">
      <div v-if="activeRoomModal" class="modal-backdrop" @click="activeRoomModal = null">
        <div class="modal-dialog room-info-dialog" @click.stop>
          <button class="modal-close-btn" @click="activeRoomModal = null" aria-label="Close">&times;</button>

          <div class="modal-header-img">
            <img :src="activeRoomModal.image" :alt="activeRoomModal.name" />
            <div class="modal-title-overlay">
              <span class="modal-tag">{{ activeRoomModal.tag }}</span>
              <h3 class="modal-room-name">{{ activeRoomModal.name }} (Room {{ activeRoomModal.id }})</h3>
              <span class="modal-wing-name">{{ activeRoomModal.wing }}</span>
            </div>
          </div>

          <div class="modal-content-scroll">
            <div class="modal-grid-specs">
              <div class="spec-tile">
                <span class="spec-label">Beds</span>
                <strong class="spec-val">2 twin single beds</strong>
                <span class="spec-sub">100cm &times; 200cm each</span>
              </div>
              <div class="spec-tile">
                <span class="spec-label">View</span>
                <strong class="spec-val">{{ activeRoomModal.viewLabel }}</strong>
                <span class="spec-sub">{{ activeRoomModal.viewType === 'lake' ? 'Backwater' : 'Palm garden' }}</span>
              </div>
              <div class="spec-tile">
                <span class="spec-label">Capacity</span>
                <strong class="spec-val">Up to 2 adults</strong>
                <span class="spec-sub">Twin occupancy</span>
              </div>
              <div class="spec-tile">
                <span class="spec-label">Size</span>
                <strong class="spec-val">38 m&sup2; (409 sq ft)</strong>
                <span class="spec-sub">With private balcony</span>
              </div>
            </div>

            <div class="modal-section">
              <h4 class="section-title">About this room</h4>
              <p class="modal-p">{{ activeRoomModal.description }}</p>
              <p class="modal-p">
                Built in traditional Kerala style with polished teak, hand-loomed cotton linens and brass details.
              </p>
            </div>

            <div class="modal-section">
              <h4 class="section-title">Amenities</h4>
              <div class="amenities-chips-list">
                <span v-for="amenity in activeRoomModal.amenities" :key="amenity" class="amenity-chip">
                  {{ amenity }}
                </span>
              </div>
            </div>

            <div class="modal-section">
              <h4 class="section-title">Policies</h4>
              <ul class="policy-bullets">
                <li><strong>Check-in:</strong> 2:00 PM &nbsp;|&nbsp; <strong>Check-out:</strong> 11:00 AM</li>
                <li><strong>Cancellation:</strong> Free up to 48 hours before arrival.</li>
                <li><strong>Smoking:</strong> Not allowed inside rooms. Open garden areas are available.</li>
                <li><strong>Wi-Fi:</strong> Available in all rooms and across the grounds.</li>
              </ul>
            </div>
          </div>

          <div class="modal-footer-action">
            <div class="modal-price-indicator">
              <span class="modal-rate-label">Rate per night</span>
              <strong class="modal-rate-amt">{{ formatINR(activeRoomModal.basePrice) }}</strong>
            </div>
            <button
              class="modal-select-btn"
              @click="toggleRoomSelection(activeRoomModal.id); activeRoomModal = null"
            >
              {{ isRoomSelected(activeRoomModal.id) ? 'Remove room' : 'Select room ' + activeRoomModal.id }}
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- Checkout modal -->
    <transition name="modal-fade">
      <div v-if="isCheckoutOpen" class="modal-backdrop" @click="closeCheckoutModal">
        <div class="modal-dialog checkout-dialog" @click.stop>
          <button class="modal-close-btn" @click="closeCheckoutModal" aria-label="Close">&times;</button>

          <!-- Availability enquiry form -->
          <div v-if="!isBookingConfirmed" class="checkout-form-container">
            <div class="checkout-header-title">
              <div v-if="activeEnquiryRoom?.popupPillsHtml" class="checkout-eyebrow" v-html="activeEnquiryRoom.popupPillsHtml"></div>
              <h3 class="checkout-main-title">{{ activeEnquiryRoom?.connectTitle }}</h3>
              
            </div>

            <div class="checkout-two-col">
              <div class="checkout-left-form">
                <h4 class="form-sec-title">Your contact details</h4>
                <div class="form-row two-inputs">
                  <div class="form-group">
                    <label>First name *</label>
                    <input type="text" v-model="guestForm.firstName" placeholder="e.g. Rahul" required />
                  </div>
                  <div class="form-group">
                    <label>Last name *</label>
                    <input type="text" v-model="guestForm.lastName" placeholder="e.g. Sharma" required />
                  </div>
                </div>

                <div class="form-row two-inputs">
                  <div class="form-group">
                    <label>Email *</label>
                    <input type="email" v-model="guestForm.email" placeholder="rahul@example.com" required />
                  </div>
                  <div class="form-group">
                    <label>Phone *</label>
                    <input type="tel" v-model="guestForm.phone" placeholder="+91 98765 43210" required />
                  </div>
                </div>

                <div class="form-row two-inputs">
                  <div class="form-group">
                    <label>Check-in date *</label>
                    <input type="date" v-model="guestForm.checkIn" :min="today" required />
                  </div>
                  <div class="form-group">
                    <label>Check-out date *</label>
                    <input type="date" v-model="guestForm.checkOut" :min="guestForm.checkIn || today" required />
                  </div>
                </div>

                <div class="form-row two-inputs">
                  <div class="form-group">
                    <label>Number of guests *</label>
                    <input
                      type="number"
                      v-model.number="guestForm.guests"
                      min="1"
                      inputmode="numeric"
                      placeholder="e.g. 2"
                      required
                    />
                  </div>
                  <div class="form-group">
                    <label>Notes (optional)</label>
                    <input type="text" v-model="guestForm.notes" placeholder="Any special requests or preferred callback time" />
                  </div>
                </div>
              </div>

              <!-- Stay summary (no pricing or payment) -->
              <div class="checkout-right-summary">
                <div class="summary-card-inner">
                  <h4 class="summary-card-title">Stay details</h4>

                  <div class="selected-rooms-pill-list">
                    <div v-if="guestForm.checkIn" class="sel-room-item">
                      <span class="sel-r-name">Check-in</span>
                      <span class="sel-r-price">{{ formatEnquiryDate(guestForm.checkIn) }}</span>
                    </div>
                    <div v-if="guestForm.checkOut" class="sel-room-item">
                      <span class="sel-r-name">Check-out</span>
                      <span class="sel-r-price">{{ formatEnquiryDate(guestForm.checkOut) }}</span>
                    </div>
                    <div v-for="id in selectedRoomIds" :key="id" class="sel-room-item">
                      <span class="sel-r-name">{{ getRoomById(id)?.popupRoomTitle }}</span>
                      <span class="sel-r-price">{{ guestFormNights !== null ? `${guestFormNights} night${guestFormNights === 1 ? '' : 's'}` : 'Select dates' }}</span>
                    </div>
                    <div class="sel-room-item">
                      <span class="sel-r-name">{{ activeEnquiryRoom?.popupGuestTitle }}</span>
                      <span class="sel-r-price">{{ guestFormGuests }} guest{{ guestFormGuests > 1 ? 's' : '' }}</span>
                    </div>
                  </div>

                  <p v-if="staySendError" class="send-error" role="alert">{{ staySendError }}</p>

                  <button
                    class="confirm-booking-btn"
                    :disabled="!isGuestFormValid || staySending"
                    @click="confirmBooking"
                  >
                    {{ staySending ? 'Sending…' : activeEnquiryRoom?.popupBtnLabel }}
                  </button>

                  <p class="terms-footnote">
                    {{ activeEnquiryRoom?.popupBottomLabel }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Confirmation -->
          <div v-else class="confirmation-success-screen">
            <div class="conf-badge-icon">&check;</div>
            <span class="conf-subtitle">Request received</span>
            <h2 class="conf-title">We will call you back shortly</h2>
            <p class="conf-intro">
              Thank you, <strong>{{ guestForm.firstName }} {{ guestForm.lastName }}</strong>. We have received your availability request and will contact you at <strong>{{ guestForm.phone }}</strong> or <strong>{{ guestForm.email }}</strong>.
            </p>

            <div class="conf-card-details">
              <div class="conf-row">
                <span class="conf-label">Check-in</span>
                <span>{{ formatEnquiryDate(guestForm.checkIn) }}</span>
              </div>
              <div class="conf-row">
                <span class="conf-label">Check-out</span>
                <span>{{ formatEnquiryDate(guestForm.checkOut) }}</span>
              </div>
              <div v-if="guestFormNights !== null" class="conf-row">
                <span class="conf-label">Duration</span>
                <span>{{ guestFormNights }} night{{ guestFormNights === 1 ? '' : 's' }}</span>
              </div>
              <div class="conf-row">
                <span class="conf-label">Guests</span>
                <span>{{ guestFormGuests }} guest{{ guestFormGuests > 1 ? 's' : '' }}</span>
              </div>
              <div class="conf-row">
                <span class="conf-label">Rooms</span>
                <div>
                  <span v-for="id in selectedRoomIds" :key="id" class="conf-room-pill">
                    Room {{ id }} (twin &middot; {{ getRoomById(id).viewType === 'lake' ? 'lake view' : 'garden view' }})
                  </span>
                </div>
              </div>
            </div>

            <div class="conf-actions-row">
              <button class="conf-btn-primary" @click="closeCheckoutModal">Done</button>
              <NuxtLink to="/" class="conf-btn-secondary">Back to home</NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'

definePageMeta({
  alias: '/book'
})

useHead({
  title: 'Book Your Stay | Aambal Resort, Kerala',
  meta: [
    { name: 'description', content: 'Book twin rooms with lake or garden views at Aambal Resort, Kerala.' }
  ]
})

function formatINR(amount) {
  if (amount === undefined || amount === null) return '₹ 0'
  return '₹ ' + Math.round(amount).toLocaleString('en-IN')
}

const totalNights = 1

// =================== ROOMS (FROM CMS) ===================
const { $api } = useNuxtApp()
const { data: roomsRes } = await useAsyncData('rooms-entries', () =>
  $api('collection-types', 'rooms', undefined, {
    query: { 'populate[contentBlocks]': 'true', per_page: 15, sort: '-published_at' },
  })
)

const allRooms = computed(() =>
  (roomsRes.value?.data ?? []).map((entry, idx) => {
    const card =
      (entry.content_blocks ?? []).find(
        (b) => b.component_slug === 'bookstaycard' || b.component_key === 'bookstaycard'
      )?.data ??
      entry.content_blocks?.[0]?.data ??
      {}
    const title = card.card_title || entry.title || ''
    const isLake = title.toLowerCase().includes('lake')
    return {
      id: card.card_room_no ?? entry.id ?? idx + 1,
      name: title,
      tag: isLake ? 'Premium room' : 'Garden retreat',
      viewType: isLake ? 'lake' : 'garden',
      viewLabel: isLake ? 'Lake view' : 'Garden view',
      wing: '',
      basePrice: Number(String(card.card_price || '0').replace(/[^\d.]/g, '')) || 0,
      priceText: card.card_price || '',
      nightsText: card.card_nights || '',
      roomNo: card.card_room_no ?? 1,
      guestsNo: card.card_guests_no ?? 2,
      image: card.card_img?.url || '',
      alt: card.card_img?.alt_text || title,
      description: card.card_desc || '',
      popupPillsHtml: card.card_popup_pills || '',
      connectTitle: card.card_connect_title || 'Connect with us',
      connectDesc: card.card_connect_desc || '',
      popupBtnLabel: card.card_popup_btn_label || 'Submit & request callback',
      popupRoomTitle: card.card_popup_room_title || `Room ${card.card_room_no ?? idx + 1}`,
      popupRoomNights: card.card_popup_room_title_night ?? 1,
      popupGuestTitle: card.card_popup_room_guest_title || 'Guests',
      popupGuestNumber: card.card_popup_room_guest_number ?? 2,
      popupBottomLabel: card.card_popup_bottom_label || '',
      amenities: [],
    }
  })
)

const selectedRoomIds = ref([])
const route = useRoute()
const footerProgress = useState('footerProgress', () => 0)
const bookingType = ref(route.query.type === 'event' ? 'event' : 'room')

watch(
  () => route.query.type,
  (val) => {
    bookingType.value = val === 'event' ? 'event' : 'room'
  }
)

function isRoomSelected(id) {
  return selectedRoomIds.value.includes(id)
}

function toggleRoomSelection(id) {
  if (isRoomSelected(id)) {
    selectedRoomIds.value = selectedRoomIds.value.filter(item => item !== id)
  } else {
    selectedRoomIds.value.push(id)
  }
}

function setRoomSelection(id, select) {
  if (select && !isRoomSelected(id)) {
    selectedRoomIds.value.push(id)
  } else if (!select && isRoomSelected(id)) {
    selectedRoomIds.value = selectedRoomIds.value.filter(item => item !== id)
  }
}

function getRoomById(id) {
  return allRooms.value.find(r => r.id === id) || allRooms.value[0]
}

const activeEnquiryRoom = computed(() =>
  getRoomById(selectedRoomIds.value[0]) || allRooms.value[0] || null
)

// =================== PRICING (INR) ===================
function computeSingleRoomTotal(room) {
  const base = room.basePrice * totalNights
  return Math.round(base * 1.12)
}

function computeRoomsSubtotal() {
  const roomList = selectedRoomIds.value.length > 0 ? selectedRoomIds.value : [1]
  return roomList.reduce((sum, id) => sum + getRoomById(id).basePrice * totalNights, 0)
}

function computeGroupDiscount() {
  if (selectedRoomIds.value.length > 1) {
    return Math.round(computeRoomsSubtotal() * 0.05)
  }
  return 0
}

function computeTaxes() {
  const taxable = computeRoomsSubtotal() - computeGroupDiscount()
  return Math.round(taxable * 0.12)
}

function computeFinalGrandTotal() {
  return computeRoomsSubtotal() - computeGroupDiscount() + computeTaxes()
}

function computeCombinedTotal() {
  return computeFinalGrandTotal()
}

// =================== MODALS & CHECKOUT ===================
const activeRoomModal = ref(null)

function openRoomModal(room) {
  activeRoomModal.value = room
}

const isCheckoutOpen = ref(false)
const isBookingConfirmed = ref(false)
const staySending = ref(false)
const staySendError = ref('')
const bookingReferenceCode = ref('')

const guestForm = ref({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  checkIn: '',
  checkOut: '',
  guests: 2,
  notes: '',
})

const guestFormGuests = computed(() => {
  const n = Number(guestForm.value.guests)
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1
})

const guestFormNights = computed(() => {
  const { checkIn, checkOut } = guestForm.value
  if (!checkIn || !checkOut) return null
  const [y1, m1, d1] = checkIn.split('-').map(Number)
  const [y2, m2, d2] = checkOut.split('-').map(Number)
  const diff = Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000)
  return diff > 0 ? diff : 0
})

const isGuestFormValid = computed(() => {
  const f = guestForm.value
  return Boolean(
    f.firstName &&
    f.email &&
    f.phone &&
    f.checkIn &&
    f.checkOut &&
    f.checkOut >= f.checkIn &&
    Number(f.guests) >= 1
  )
})

function formatEnquiryDate(dateStr) {
  if (!dateStr) return ''
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  })
}

function initiateBooking(room) {
  if (!isRoomSelected(room.id)) {
    selectedRoomIds.value = [room.id]
  }
  openCheckoutModal()
}

function openCheckoutModal() {
  if (selectedRoomIds.value.length === 0) {
    selectedRoomIds.value = [1]
  }
  staySendError.value = ''
  isBookingConfirmed.value = false
  isCheckoutOpen.value = true
}

function closeCheckoutModal() {
  staySendError.value = ''
  isCheckoutOpen.value = false
}

async function confirmBooking() {
  if (staySending.value || !isGuestFormValid.value) return
  staySending.value = true
  staySendError.value = ''
  try {
    await $fetch('/api/cms/forms/book-a-stay/submit', {
      method: 'POST',
      body: {
        first_name: guestForm.value.firstName,
        last_name: guestForm.value.lastName,
        email: guestForm.value.email,
        phone: guestForm.value.phone,
        checkin_date: guestForm.value.checkIn,
        checkout_date: guestForm.value.checkOut,
        number_of_guests: String(guestFormGuests.value),
        notes: guestForm.value.notes || '',
      },
    })
    isBookingConfirmed.value = true
  } catch (e) {
    staySendError.value = 'Sorry, we could not send your request. Please try again or call us.'
  } finally {
    staySending.value = false
  }
}

function printConfirmation() {
  window.print()
}

// =================== EVENT ENQUIRY ===================
const eventTypes = [
  'Wedding',
  'Reception',
  'Engagement',
  'Birthday Party',
  'Corporate Event',
  'Retreat / Conference',
  'Photoshoot',
  'Other',
]

const guestRanges = ['Up to 50', '50–100', '100–200', '200–300', '300+']

const blankForm = () => ({
  fullName: '',
  email: '',
  phone: '',
  eventType: 'Wedding',
  eventDate: '',
  guests: '50–100',
  website: '', // honeypot
})

const form = reactive(blankForm())
const errors = reactive({ fullName: '', email: '', phone: '', eventDate: '' })
const sending = ref(false)
const sendError = ref('')
const submitted = ref(false)

// today in local time, formatted for <input type="date" min="...">
const today = (() => {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
})()

const prettyDate = computed(() => {
  if (!form.eventDate) return ''
  const [y, m, d] = form.eventDate.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  })
})

const firstName = computed(() => form.fullName.split(' ')[0] || 'there')

const validators = {
  fullName: (v) => (v.length < 2 ? 'Please enter your full name.' : ''),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Please enter a valid email address.'),
  phone: (v) => (v.replace(/\D/g, '').length >= 10 ? '' : 'Please enter a valid phone number.'),
  eventDate: (v) => (!v ? 'Please choose a preferred date.' : v < today ? 'Please choose a future date.' : ''),
}

function validateField(key) {
  errors[key] = validators[key](form[key])
  return !errors[key]
}

function validateAll() {
  return Object.keys(validators).map(validateField).every(Boolean)
}

async function sendEnquiry(payload) {
  await $fetch('/api/cms/forms/book-a-event/submit', {
    method: 'POST',
    body: {
      full_name: payload.fullName,
      email: payload.email,
      phone_number: payload.phone,
      event_type: [payload.eventType],
      eventdate: payload.eventDate,
      expected_guests: [payload.guests],
    },
  })
}

async function submitEnquiry() {
  sendError.value = ''
  if (form.website) { submitted.value = true; return } // bot: pretend success, send nothing
  if (!validateAll()) {
    document.querySelector('.event-card .has-error input')?.focus()
    return
  }

  sending.value = true
  try {
    await sendEnquiry({
      fullName: form.fullName,
      email: form.email,
      phone: form.phone,
      eventType: form.eventType,
      eventDate: form.eventDate,
      guests: form.guests,
    })
    submitted.value = true
  } catch (e) {
    sendError.value = 'Sorry, we could not send your enquiry. Please try again or call us.'
  } finally {
    sending.value = false
  }
}

function reset() {
  Object.assign(form, blankForm())
  Object.keys(errors).forEach((k) => (errors[k] = ''))
  submitted.value = false
}
</script>

<style scoped>
.booking-page {
  position: relative;
  margin-top:130px;
  min-height: 100vh;
  background-color: #faf4ea;
  color: #24201c;
  font-family: var(--font-body, 'Cormorant Garamond', Georgia, serif);
  padding: 40px 24px 120px;
}

.booking-page button,
.booking-page input,
.booking-page select,
.booking-page textarea {
  font-family: 'Cormorant Garamond', Georgia, serif;
}

.booking-container {
  max-width: 1280px;
  margin: 0 auto;
  position: relative;
  z-index: 2;
}

button:focus-visible,
input:focus-visible,
select:focus-visible,
textarea:focus-visible {
  outline: 2px solid #183c28;
  outline-offset: 2px;
}

/* ================= VIEW FILTER TABS ================= */
.booking-type-actions {
  display: flex;
  gap: 10px;
  margin-bottom: 24px;
  scroll-margin-top: 150px;
}

.booking-type-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 8px 20px;
  border: 1px solid #e0d4c1;
  border-radius: 9999px;
  background: #f2e9dc;
  color: #4b4136;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.booking-type-btn.active {
  border-color: #183c28;
  background: #183c28;
  color: #ffffff;
}

.view-filter-bar {
  display: flex;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 12px;
}

.filter-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.filter-tab-btn {
  background: #f2e9dc;
  border: 1px solid #e0d4c1;
  padding: 8px 18px;
  border-radius: 9999px;
  font-size: 14px;
  font-weight: 600;
  color: #4b4136;
  cursor: pointer;
}

.filter-tab-btn.active {
  background: #183c28;
  color: #ffffff;
  border-color: #183c28;
}

/* ================= ROOM CARDS ================= */
.rooms-listings-section {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.room-booking-card {
  background: #ffffff;
  border: 1px solid #e7ded0;
  border-radius: 12px;
  overflow: hidden;
  display: grid;
  grid-template-columns: 1fr 390px;
}

.card-left-content {
  display: grid;
  grid-template-columns: 320px 1fr;
  border-right: 1px solid #eee5d7;
}

.room-image-slider {
  background: #181512;
  overflow: hidden;
  min-height: 280px;
}

.room-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.room-details-body {
  padding: 24px 28px;
  display: flex;
  flex-direction: column;
}

.room-title {
  font-family: var(--font-heading, 'Cormorant Garamond', serif);
  font-size: 24px;
  font-weight: 600;
  color: #1c1713;
  margin: 0 0 12px;
}

.room-title.clickable {
  cursor: pointer;
}

.room-title.clickable:hover {
  text-decoration: underline;
}

.room-description {
  font-size: 14px;
  line-height: 1.6;
  color: #5c5246;
  margin: 0;
}

.card-right-summary {
  padding: 24px 28px;
  background: #faf6ef;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.price-header-box {
  margin-bottom: 14px;
}

.total-price-val {
  font-family: var(--font-heading, 'Cormorant Garamond', serif);
  font-size: 30px;
  font-weight: 700;
  color: #171412;
  display: block;
  line-height: 1;
}

.total-price-sub {
  font-size: 12px;
  color: #7b7062;
  margin-top: 4px;
  display: block;
}

.stay-meta-box {
  background: #ffffff;
  border: 1px solid #eae0d0;
  border-radius: 8px;
  padding: 10px 14px;
  margin-bottom: 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stay-meta-line {
  display: flex;
  align-items: center;
  font-size: 12px;
  color: #3b332a;
  gap: 8px;
}

.meta-svg {
  color: #3b5e43;
  display: flex;
  align-items: center;
}

.meta-badge {
  margin-left: auto;
  font-size: 11px;
  font-weight: 700;
  background: #f1e7d4;
  color: #4b4136;
  padding: 2px 6px;
  border-radius: 4px;
}

.reserve-cta-btn {
  background: #183c28;
  color: #ffffff;
  border: none;
  font-size: 14px;
  font-weight: 600;
  padding: 13px 20px;
  border-radius: 8px;
  cursor: pointer;
  width: 100%;
}

.reserve-cta-btn:hover {
  background: #122f1f;
}

/* ================= EVENT ENQUIRY ================= */
.event-enquiry {
  display: flex;
  justify-content: center;
  padding: 8px 0 40px;
}

.event-card {
  width: 100%;
  max-width: 760px;
  background: #ffffff;
  border: 1px solid #e5dccb;
  border-radius: 12px;
  padding: 40px 44px 32px;
  box-sizing: border-box;
}

.event-head {
  text-align: center;
  margin-bottom: 28px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0e6d6;
}

.event-eyebrow {
  display: block;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #3b5e43;
}

.event-title {
  font-family: var(--font-heading, 'Cormorant Garamond', Georgia, serif);
  font-size: clamp(28px, 4vw, 38px);
  font-weight: 600;
  line-height: 1.15;
  color: #171412;
  margin: 8px 0 8px;
}

.event-sub {
  font-size: 15px;
  line-height: 1.6;
  color: #635749;
  margin: 0;
}

.event-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px 20px;
}

.field {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.field--full { grid-column: 1 / -1; }

.field label {
  font-size: 13px;
  font-weight: 600;
  color: #4b4136;
  margin-bottom: 6px;
}

.field input,
.field select {
  width: 100%;
  min-height: 46px;
  padding: 10px 14px;
  box-sizing: border-box;
  font-family: inherit;
  font-size: 15px;
  color: #1f1a16;
  background: #faf8f5;
  border: 1px solid #cebfab;
  border-radius: 8px;
  appearance: none;
  -webkit-appearance: none;
}

.field input::placeholder { color: #a89c89; }

.field input:focus,
.field select:focus {
  background: #ffffff;
  border-color: #183c28;
  outline: 2px solid rgba(24, 60, 40, 0.2);
  outline-offset: 1px;
}

.select-wrap { position: relative; }
.select-wrap::after {
  content: '\25BE';
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 12px;
  color: #8c8072;
  pointer-events: none;
}
.select-wrap select { padding-right: 36px; cursor: pointer; }

.field.has-error input { border-color: #b3402a; background: #fffaf8; }
.field-error { font-size: 12px; color: #b3402a; margin-top: 5px; }
.field-hint  { font-size: 12px; color: #7b7062; margin-top: 5px; }

/* honeypot: hidden from people and screen readers */
.hp {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

.send-error {
  margin: 18px 0 0;
  padding: 10px 14px;
  font-size: 13px;
  color: #8f2f1d;
  background: #fbeeea;
  border: 1px solid #efcfc6;
  border-radius: 8px;
}

.submit-btn {
  display: block;
  width: 100%;
  min-height: 52px;
  margin-top: 24px;
  padding: 0 20px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #ffffff;
  background: #183c28;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.submit-btn:hover:not(:disabled) { background: #122f1f; }
.submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }

.submit-btn--ghost {
  max-width: 320px;
  margin-inline: auto;
  color: #183c28;
  background: #f2e9dc;
}
.submit-btn--ghost:hover:not(:disabled) { background: #eadcc6; }

.event-footnote {
  margin: 14px 0 0;
  font-size: 13px;
  text-align: center;
  color: #857868;
}

.event-success {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-block: 48px;
}
.event-success .event-sub { max-width: 520px; margin-bottom: 8px; }
.event-success .event-title { margin-bottom: 14px; }

.success-badge {
  width: 64px;
  height: 64px;
  margin-bottom: 16px;
  display: grid;
  place-items: center;
  font-size: 32px;
  color: #ffffff;
  background: #183c28;
  border-radius: 50%;
}

@media (max-width: 640px) {
  .event-card { padding: 28px 20px 24px; }
  .event-grid { grid-template-columns: 1fr; gap: 16px; }

  /* 16px stops iOS Safari zooming the page when a field is focused */
  .field input,
  .field select { font-size: 16px; }

  .submit-btn { min-height: 54px; letter-spacing: 0.12em; }
}

/* ================= SUMMARY BAR ================= */
.floating-booking-summary-bar {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  width: calc(100% - 48px);
  max-width: 1040px;
  background: #183c28;
  color: #ffffff;
  border-radius: 12px;
  padding: 16px 28px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  z-index: 90;
}

.floating-bar-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.floating-left {
  display: flex;
  flex-direction: column;
}

.floating-room-count {
  font-size: 17px;
}

.floating-dates {
  font-size: 13px;
  opacity: 0.85;
}

.floating-right {
  display: flex;
  align-items: center;
  gap: 24px;
}

.floating-price-box {
  display: flex;
  flex-direction: column;
  text-align: right;
}

.floating-total-label {
  font-size: 12px;
  opacity: 0.8;
}

.floating-total-amount {
  font-family: var(--font-heading, 'Cormorant Garamond', serif);
  font-size: 24px;
  font-weight: 700;
}

.floating-book-btn {
  background: #c26928;
  color: #ffffff;
  border: none;
  font-size: 14px;
  font-weight: 600;
  padding: 12px 24px;
  border-radius: 8px;
  cursor: pointer;
  white-space: nowrap;
}

.floating-book-btn:hover {
  background: #ac5b20;
}

/* ================= MODALS ================= */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(18, 14, 11, 0.6);
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.modal-dialog {
  background: #ffffff;
  border-radius: 12px;
  max-height: 90vh;
  overflow: hidden;
  position: relative;
  display: flex;
  flex-direction: column;
}

.modal-close-btn {
  position: absolute;
  top: 14px;
  right: 18px;
  background: rgba(0, 0, 0, 0.5);
  color: #ffffff;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
}

.modal-close-btn:hover {
  background: rgba(0, 0, 0, 0.8);
}

.room-info-dialog {
  width: 680px;
  max-width: 95vw;
}

.modal-header-img {
  position: relative;
  height: 220px;
  flex-shrink: 0;
}

.modal-header-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.modal-title-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.75), transparent);
  color: #ffffff;
  padding: 20px 24px;
}

.modal-tag {
  font-size: 13px;
  font-weight: 600;
  color: #f7a268;
}

.modal-room-name {
  font-family: var(--font-heading, 'Cormorant Garamond', serif);
  font-size: 26px;
  margin: 4px 0 2px;
  color: #ffffff;
}

.modal-wing-name {
  font-size: 13px;
  opacity: 0.85;
}

.modal-content-scroll {
  padding: 24px;
  overflow-y: auto;
}

.modal-grid-specs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 24px;
}

.spec-tile {
  background: #fbf8f2;
  border: 1px solid #ebdcc8;
  padding: 12px;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
}

.spec-label {
  font-size: 12px;
  font-weight: 600;
  color: #7b6d5c;
}

.spec-val {
  font-size: 13px;
  color: #1c1712;
  margin: 4px 0 2px;
}

.spec-sub {
  font-size: 12px;
  color: #8c7e6c;
}

.modal-section {
  margin-bottom: 22px;
}

.section-title {
  font-size: 15px;
  font-weight: 700;
  color: #1c1712;
  margin-bottom: 8px;
}

.modal-p {
  font-size: 14px;
  line-height: 1.6;
  color: #4b4136;
  margin-bottom: 8px;
}

.amenities-chips-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.amenity-chip {
  background: #f4ece0;
  font-size: 12px;
  font-weight: 500;
  color: #3b3227;
  padding: 5px 10px;
  border-radius: 9999px;
}

.policy-bullets {
  font-size: 13px;
  color: #4b4136;
  line-height: 1.6;
  padding-left: 20px;
}

.modal-footer-action {
  padding: 16px 24px;
  background: #faf5ec;
  border-top: 1px solid #ede3d3;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-price-indicator {
  display: flex;
  flex-direction: column;
}

.modal-rate-label {
  font-size: 12px;
  color: #786b5b;
}

.modal-rate-amt {
  font-size: 20px;
  color: #183c28;
}

.modal-select-btn {
  background: #183c28;
  color: #ffffff;
  border: none;
  font-size: 14px;
  font-weight: 600;
  padding: 10px 24px;
  border-radius: 8px;
  cursor: pointer;
}

.modal-select-btn:hover {
  background: #122f1f;
}

/* ================= CHECKOUT ================= */
.checkout-dialog {
  width: 960px;
  max-width: 95vw;
}

.checkout-form-container {
  padding: 32px;
  overflow-y: auto;
}

.checkout-header-title {
  margin-bottom: 24px;
  border-bottom: 1px solid #f0e6d6;
  padding-bottom: 14px;
}

.checkout-eyebrow {
  font-size: 13px;
  font-weight: 600;
  color: #3b5e43;
}

.checkout-main-title {
  font-family: var(--font-heading, 'Cormorant Garamond', serif);
  font-size: 32px;
  font-weight: 600;
  color: #171412;
  margin: 4px 0;
}

.checkout-subtitle {
  font-size: 14px;
  color: #635749;
}

.checkout-two-col {
  display: grid;
  grid-template-columns: 1.35fr 1fr;
  gap: 32px;
  align-items: start;
}

.form-sec-title {
  font-size: 16px;
  font-weight: 700;
  color: #1f1a16;
  margin-bottom: 14px;
}

.form-sec-title.mt-4 {
  margin-top: 24px;
}

.form-row.two-inputs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.form-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 14px;
}

.form-group label {
  font-size: 13px;
  font-weight: 600;
  color: #4b4136;
  margin-bottom: 5px;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 10px 14px;
  font-size: 14px;
  border: 1px solid #cebfab;
  border-radius: 8px;
  background: #faf8f5;
  color: #1f1a16;
  font-family: inherit;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #183c28;
  background: #ffffff;
}

.addons-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.addon-option-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid #ebdcc8;
  border-radius: 8px;
  background: #fdfbf7;
  cursor: pointer;
}

.addon-option-row:hover {
  background: #f7eee2;
}

.addon-option-row input {
  display: none;
}

.addon-option-row input:checked + .custom-checkbox {
  background: #183c28;
  border-color: #183c28;
}

.addon-option-row input:checked + .custom-checkbox::after {
  content: '✓';
  color: #ffffff;
  font-size: 12px;
  font-weight: bold;
}

.addon-text {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.addon-name {
  font-size: 13px;
  font-weight: 700;
  color: #211c18;
}

.addon-sub {
  font-size: 12px;
  color: #7a6e60;
}

.addon-price {
  font-size: 12px;
  font-weight: 700;
  color: #183c28;
}

.summary-card-inner {
  background: #faf6ef;
  border: 1px solid #e7ded0;
  border-radius: 10px;
  padding: 22px;
}

.summary-card-title {
  font-size: 16px;
  font-weight: 700;
  color: #1c1712;
  margin-bottom: 14px;
}

.summary-stay-dates {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #ffffff;
  border: 1px solid #eae0d0;
  border-radius: 8px;
  padding: 10px 14px;
  margin-bottom: 14px;
}

.stay-date-box {
  display: flex;
  flex-direction: column;
}

.date-lbl {
  font-size: 12px;
  font-weight: 600;
  color: #8c7e6c;
}

.date-val {
  font-size: 12px;
  color: #1f1a16;
}

.time-lbl {
  font-size: 12px;
  color: #8c7e6c;
}

.stay-date-arrow {
  color: #183c28;
  font-size: 18px;
}

.selected-rooms-pill-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
}

.sel-room-item {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  background: #ffffff;
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid #ece2d2;
}

.sel-r-name {
  font-weight: 600;
  color: #3b3227;
}

.sel-r-price {
  font-weight: 700;
  color: #183c28;
}

.pricing-math-breakdown {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 18px;
}

.math-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #4b4136;
}

.discount-row {
  color: #245c35;
  font-weight: 600;
}

.math-divider {
  height: 1px;
  background: #decfae;
  margin: 6px 0;
}

.grand-total-row {
  font-size: 17px;
  font-weight: 700;
  color: #171412;
}

.gt-value {
  color: #183c28;
  font-size: 20px;
  font-family: var(--font-heading, 'Cormorant Garamond', serif);
}

.payment-method-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 18px;
}

.pay-radio {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #383027;
  cursor: pointer;
}

.confirm-booking-btn {
  background: #183c28;
  color: #ffffff;
  border: none;
  font-size: 15px;
  font-weight: 600;
  padding: 14px;
  border-radius: 8px;
  cursor: pointer;
  width: 100%;
}

.confirm-booking-btn:hover:not(:disabled) {
  background: #122f1f;
}

.confirm-booking-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.terms-footnote {
  font-size: 12px;
  color: #857868;
  text-align: center;
  margin-top: 10px;
  line-height: 1.4;
}

/* ================= CONFIRMATION ================= */
.confirmation-success-screen {
  padding: 48px 36px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow-y: auto;
}

.conf-badge-icon {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #183c28;
  color: #ffffff;
  font-size: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}

.conf-subtitle {
  font-size: 14px;
  font-weight: 600;
  color: #c26928;
}

.conf-title {
  font-family: var(--font-heading, 'Cormorant Garamond', serif);
  font-size: 34px;
  font-weight: 600;
  color: #171412;
  margin: 6px 0 12px;
}

.conf-intro {
  font-size: 15px;
  color: #4b4136;
  max-width: 580px;
  line-height: 1.6;
  margin-bottom: 24px;
}

.conf-card-details {
  background: #faf6ef;
  border: 1px solid #e7ded0;
  border-radius: 10px;
  padding: 20px 24px;
  width: 100%;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 28px;
  text-align: left;
}

.conf-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: #3b3227;
}

.conf-label {
  color: #786b5b;
}

.conf-code {
  font-family: monospace;
  font-size: 15px;
  color: #183c28;
}

.conf-price {
  font-size: 18px;
  color: #183c28;
  font-family: var(--font-heading, 'Cormorant Garamond', serif);
}

.conf-room-pill {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #2e261f;
}

.conf-actions-row {
  display: flex;
  gap: 14px;
}

.conf-btn-primary {
  background: #183c28;
  color: #ffffff;
  border: none;
  font-size: 14px;
  font-weight: 600;
  padding: 12px 24px;
  border-radius: 8px;
  cursor: pointer;
}

.conf-btn-secondary {
  background: #f2e7d5;
  color: #2b231a;
  text-decoration: none;
  font-size: 14px;
  font-weight: 600;
  padding: 12px 24px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
}

/* ================= TRANSITIONS ================= */
.popover-fade-enter-active,
.popover-fade-leave-active {
  transition: opacity 0.15s ease;
}

.popover-fade-enter-from,
.popover-fade-leave-to {
  opacity: 0;
}

.bar-slide-enter-active,
.bar-slide-leave-active {
  transition: transform 0.25s ease, opacity 0.25s ease;
}

.bar-slide-enter-from,
.bar-slide-leave-to {
  transform: translate(-50%, 100%);
  opacity: 0;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
  }
}

/* ================= RESPONSIVE ================= */
@media (max-width: 1080px) {
  .room-booking-card {
    grid-template-columns: 1fr;
  }
  .card-left-content {
    border-right: none;
    border-bottom: 1px solid #eee5d7;
  }
}

@media (max-width: 768px) {
  .booking-page { padding: 24px 16px 80px; }
  .card-left-content {
    grid-template-columns: 1fr;
  }
  .room-image-slider {
    height: 240px;
  }
  .checkout-two-col {
    grid-template-columns: 1fr;
  }
  .checkout-dialog {
    max-height: 96vh;
  }
  .modal-grid-specs {
    grid-template-columns: repeat(2, 1fr);
  }
  .floating-bar-inner {
    flex-direction: column;
    align-items: stretch;
  }
  .floating-right {
    justify-content: space-between;
  }
}
</style>