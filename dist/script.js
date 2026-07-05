/* =====================================================
   TACOS MY GUEY – JavaScript
   Handles: modals, location dropdown, review slider,
            scroll reveal, sticky nav, marquee pause
   ===================================================== */

(function () {
  'use strict';

  /* ── DOM REFS ─────────────────────────────────────── */
  const locationModal   = document.getElementById('location-modal');
  const orderModal      = document.getElementById('order-modal');
  const orderModalClose = document.getElementById('order-modal-close');
  const modalCloseBtn   = document.getElementById('modal-close-btn');
  const locationSel     = document.getElementById('location-selector');
  const locationDropdown= document.getElementById('location-dropdown');
  const dropdownArrow   = document.getElementById('dropdown-arrow');
  const selectedLoc     = document.getElementById('selected-location');
  const navbar          = document.getElementById('navbar');
  const reviewsTrack    = document.getElementById('reviews-track');
  const sliderDots      = document.getElementById('slider-dots');
  const sliderPrev      = document.getElementById('slider-prev');
  const sliderNext      = document.getElementById('slider-next');
  const seeLocBtn       = document.getElementById('see-locations-btn');
  const modalOptions    = document.querySelectorAll('.modal-option');
  const modalSelName    = document.getElementById('modal-selected-name');
  const modalSelAddr    = document.getElementById('modal-selected-addr');
  const dropdownItems   = document.querySelectorAll('.dropdown-item[data-loc]');
  const orderTriggers   = document.querySelectorAll('.order-trigger, #btn-order-header, .modal-selected');
  const revealEls       = document.querySelectorAll('.reveal');

  /* ── LOCATION MODAL ───────────────────────────────── */
  // Show on load
  window.addEventListener('load', () => {
    locationModal.style.display = 'flex';
    // Trigger hero zoom
    setTimeout(() => {
      const heroBg = document.querySelector('.hero-bg');
      if (heroBg) heroBg.style.transform = 'scale(1.02)';
    }, 100);
  });

  function closeLocationModal() {
    locationModal.style.animation = 'fadeOut .25s ease forwards';
    setTimeout(() => { locationModal.style.display = 'none'; locationModal.style.animation = ''; }, 260);
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeLocationModal);
  locationModal.addEventListener('click', (e) => { if (e.target === locationModal) closeLocationModal(); });

  modalOptions.forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.name;
      const addr = btn.dataset.addr;
      if (modalSelName) modalSelName.textContent = name;
      if (modalSelAddr) modalSelAddr.textContent = addr;
      selectedLoc.textContent = name.toUpperCase();
      // pulse effect
      btn.style.borderColor = 'var(--red)';
      btn.style.background  = '#fff6f6';
      setTimeout(() => closeLocationModal(), 500);
    });
  });

  /* ── ORDER MODAL ──────────────────────────────────── */
  function openOrderModal() {
    orderModal.classList.remove('hidden');
    orderModal.style.display = 'flex';
  }
  function closeOrderModal() {
    orderModal.style.animation = 'fadeOut .25s ease forwards';
    setTimeout(() => {
      orderModal.style.display = 'none';
      orderModal.classList.add('hidden');
      orderModal.style.animation = '';
    }, 260);
  }

  orderTriggers.forEach(el => el.addEventListener('click', openOrderModal));
  if (orderModalClose) orderModalClose.addEventListener('click', closeOrderModal);
  orderModal.addEventListener('click', (e) => { if (e.target === orderModal) closeOrderModal(); });

  /* ── LOCATION DROPDOWN IN NAV ─────────────────────── */
  let dropdownOpen = false;

  function toggleDropdown(force) {
    dropdownOpen = force !== undefined ? force : !dropdownOpen;
    locationDropdown.classList.toggle('open', dropdownOpen);
    dropdownArrow.classList.toggle('open', dropdownOpen);
  }
  function closeDropdown() { toggleDropdown(false); }

  locationSel.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleDropdown();
  });

  dropdownItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      selectedLoc.textContent = item.dataset.loc;
      closeDropdown();
    });
  });

  document.addEventListener('click', closeDropdown);

  /* ── STICKY NAVBAR ────────────────────────────────── */
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  /* ── SEE LOCATIONS SCROLL ─────────────────────────── */
  if (seeLocBtn) {
    seeLocBtn.addEventListener('click', () => {
      document.getElementById('locations-cards').scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* ── REVIEWS SLIDER ───────────────────────────────── */
  let currentSlide = 0;
  const cards = reviewsTrack ? reviewsTrack.querySelectorAll('.review-card') : [];
  const VISIBLE = () => window.innerWidth < 680 ? 1 : window.innerWidth < 900 ? 2 : 4;
  const maxSlide = () => Math.max(0, cards.length - VISIBLE());

  function buildDots() {
    if (!sliderDots) return;
    sliderDots.innerHTML = '';
    const count = maxSlide() + 1;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('button');
      dot.className = 'dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Go to review ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      sliderDots.appendChild(dot);
    }
  }

  function goTo(n) {
    currentSlide = Math.min(Math.max(n, 0), maxSlide());
    const pct = (100 / VISIBLE()) * currentSlide;
    reviewsTrack.style.transform = `translateX(-${pct}%)`;
    document.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === currentSlide));
  }

  if (sliderPrev) sliderPrev.addEventListener('click', () => goTo(currentSlide - 1));
  if (sliderNext) sliderNext.addEventListener('click', () => goTo(currentSlide + 1));

  // Touch / swipe support
  let touchStartX = 0;
  if (reviewsTrack) {
    reviewsTrack.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    reviewsTrack.addEventListener('touchend', (e) => {
      const dx = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(dx) > 40) goTo(currentSlide + (dx > 0 ? 1 : -1));
    });
  }

  window.addEventListener('resize', () => {
    buildDots();
    goTo(Math.min(currentSlide, maxSlide()));
  });

  buildDots();
  goTo(0);

  // Auto-advance
  setInterval(() => goTo(currentSlide < maxSlide() ? currentSlide + 1 : 0), 5000);

  /* ── SCROLL REVEAL ────────────────────────────────── */
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach(el => observer.observe(el));

  /* ── KEYBOARD ACCESSIBILITY ───────────────────────── */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (orderModal.style.display === 'flex') closeOrderModal();
      else if (locationModal.style.display === 'flex') closeLocationModal();
      else closeDropdown();
    }
    if (e.key === 'ArrowLeft') goTo(currentSlide - 1);
    if (e.key === 'ArrowRight') goTo(currentSlide + 1);
  });

  /* ── FADEOUT KEYFRAME (injected) ──────────────────── */
  const style = document.createElement('style');
  style.textContent = `@keyframes fadeOut { to { opacity: 0; } }`;
  document.head.appendChild(style);

})();
