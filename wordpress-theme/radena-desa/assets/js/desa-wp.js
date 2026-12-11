/**
 * Interaksi vanilla JS tema WordPress Radena Desa (tanpa jQuery/CDN).
 */
(function () {
  'use strict';

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Sticky navbar shadow & tombol kembali ke atas
  var navbarWrap = document.querySelector('.desa-navbar-wrap');
  var backTopBtn = document.getElementById('desa-backtop');

  function handleScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (navbarWrap) {
      navbarWrap.classList.toggle('is-scrolled', y > 12);
    }
    if (backTopBtn) {
      backTopBtn.classList.toggle('is-visible', y > 360);
    }
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (backTopBtn) {
    backTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  }

  // 2. Toggle panel pencarian header
  var searchBtn = document.getElementById('desa-search-toggle');
  var searchPanel = document.getElementById('desa-search-panel');
  var searchInput = document.getElementById('desa-search-input');

  if (searchBtn && searchPanel) {
    searchBtn.addEventListener('click', function () {
      var isHidden = searchPanel.hasAttribute('hidden');
      if (isHidden) {
        searchPanel.removeAttribute('hidden');
        searchBtn.setAttribute('aria-expanded', 'true');
        if (searchInput) {
          setTimeout(function () {
            searchInput.focus();
          }, 20);
        }
      } else {
        searchPanel.setAttribute('hidden', '');
        searchBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 3. Dropdown menu desktop dengan dukungan keyboard
  var subParents = document.querySelectorAll('.desa-nav-item.has-sub');
  subParents.forEach(function (li) {
    var link = li.querySelector('.desa-nav-link');
    if (!link) return;

    link.addEventListener('click', function (e) {
      if (link.getAttribute('href') === '#') {
        e.preventDefault();
        var opened = li.classList.toggle('is-open');
        link.setAttribute('aria-expanded', opened ? 'true' : 'false');
      }
    });

    li.addEventListener('focusout', function (e) {
      if (!li.contains(e.relatedTarget)) {
        li.classList.remove('is-open');
        link.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // 4. Mobile drawer & akordeon submenu
  var hamburger = document.getElementById('desa-hamburger');
  var drawer = document.getElementById('desa-drawer');
  var drawerOverlay = document.getElementById('desa-drawer-overlay');
  var drawerClose = document.getElementById('desa-drawer-close');

  function openDrawer() {
    if (!drawer || !drawerOverlay) return;
    drawer.removeAttribute('hidden');
    drawerOverlay.removeAttribute('hidden');
    document.body.classList.add('desa-drawer-open');
    if (hamburger) hamburger.setAttribute('aria-expanded', 'true');
    if (drawerClose) {
      setTimeout(function () {
        drawerClose.focus();
      }, 20);
    }
  }

  function closeDrawer() {
    if (!drawer || !drawerOverlay) return;
    drawer.setAttribute('hidden', '');
    drawerOverlay.setAttribute('hidden', '');
    document.body.classList.remove('desa-drawer-open');
    if (hamburger) {
      hamburger.setAttribute('aria-expanded', 'false');
      setTimeout(function () {
        hamburger.focus();
      }, 20);
    }
  }

  if (hamburger) hamburger.addEventListener('click', openDrawer);
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (drawerOverlay) drawerOverlay.addEventListener('click', closeDrawer);

  document.querySelectorAll('.desa-mobile-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.desa-mobile-item');
      var sub = item ? item.querySelector('.desa-mobile-sub') : null;
      if (!sub) return;
      var open = sub.hasAttribute('hidden');
      if (open) {
        sub.removeAttribute('hidden');
        btn.setAttribute('aria-expanded', 'true');
      } else {
        sub.setAttribute('hidden', '');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // 5. Hero Slider crossfade + autoplay + swipe
  var slider = document.getElementById('desa-hero-slider');
  if (slider) {
    var slides = slider.querySelectorAll('.desa-slide');
    var dots = slider.querySelectorAll('.desa-slider-dot');
    var prevBtn = slider.querySelector('.desa-slider-prev');
    var nextBtn = slider.querySelector('.desa-slider-next');
    var current = 0;
    var paused = false;
    var timer = null;
    var touchX = 0;

    function goTo(idx) {
      if (slides.length === 0) return;
      current = (idx + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        s.classList.toggle('is-active', i === current);
        s.setAttribute('aria-hidden', i === current ? 'false' : 'true');
      });
      dots.forEach(function (d, i) {
        d.classList.toggle('is-active', i === current);
        d.setAttribute('aria-selected', i === current ? 'true' : 'false');
      });
    }

    function startTimer() {
      if (slides.length <= 1 || prefersReduced) return;
      clearInterval(timer);
      timer = setInterval(function () {
        if (!paused) goTo(current + 1);
      }, 6500);
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { goTo(current - 1); startTimer(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goTo(current + 1); startTimer(); });
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { goTo(i); startTimer(); });
    });

    slider.addEventListener('mouseenter', function () { paused = true; });
    slider.addEventListener('mouseleave', function () { paused = false; });
    slider.addEventListener('focusin', function () { paused = true; });
    slider.addEventListener('focusout', function () { paused = false; });

    slider.addEventListener('touchstart', function (e) {
      if (e.changedTouches && e.changedTouches[0]) {
        touchX = e.changedTouches[0].clientX;
      }
    }, { passive: true });

    slider.addEventListener('touchend', function (e) {
      if (!e.changedTouches || !e.changedTouches[0]) return;
      var diff = e.changedTouches[0].clientX - touchX;
      if (Math.abs(diff) > 40) {
        goTo(diff > 0 ? current - 1 : current + 1);
        startTimer();
      }
    }, { passive: true });

    startTimer();
  }

  // 6. Sidebar Tabs (Terbaru / Populer / Acak)
  var tabButtons = document.querySelectorAll('.desa-tab-btn');
  var tabPanels = document.querySelectorAll('.desa-tab-panel');
  if (tabButtons.length > 0) {
    function activateTab(idx) {
      tabButtons.forEach(function (b, i) {
        var active = i === idx;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
        b.setAttribute('tabindex', active ? '0' : '-1');
      });
      tabPanels.forEach(function (p, i) {
        if (i === idx) p.removeAttribute('hidden');
        else p.setAttribute('hidden', '');
      });
    }

    tabButtons.forEach(function (btn, idx) {
      btn.addEventListener('click', function () { activateTab(idx); });
      btn.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          var next = (idx + 1) % tabButtons.length;
          activateTab(next);
          tabButtons[next].focus();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          var prev = (idx - 1 + tabButtons.length) % tabButtons.length;
          activateTab(prev);
          tabButtons[prev].focus();
        }
      });
    });
  }

  // 7. Pop-up Menu WhatsApp Radena Digital
  var waModal = document.getElementById('desa-wa-modal');
  var waCloseBtn = document.getElementById('desa-wa-close');
  var waNama = document.getElementById('desa-wa-nama');
  var waDesa = document.getElementById('desa-wa-desa');
  var waPesan = document.getElementById('desa-wa-pesan');
  var waSendLink = document.getElementById('desa-wa-send');
  var waCopyBtn = document.getElementById('desa-wa-copy');
  var waResetBtn = document.getElementById('desa-wa-reset');
  var waTopicBtns = document.querySelectorAll('.desa-topic-btn');
  var waTriggers = document.querySelectorAll('.desa-wa-trigger');
  var waNumber = waModal ? waModal.getAttribute('data-wa-number') || '6285811391953' : '6285811391953';
  var waTopic = 'Konsultasi Desain Website Desa';
  var waCustomEdited = false;
  var lastWaTrigger = null;

  function buildDefaultWaMessage() {
    var lines = [
      'Halo *Radena Digital*,',
      '',
      'Saya tertarik dengan desain *Website Portal Desa* (' + waTopic + ').'
    ];
    if (waNama && waNama.value.trim()) lines.push('Nama: ' + waNama.value.trim());
    if (waDesa && waDesa.value.trim()) lines.push('Desa / Instansi: ' + waDesa.value.trim());
    lines.push('');
    lines.push('Mohon informasi detail paket, biaya, dan proses pemasangannya. Terima kasih.');
    return lines.join('\n');
  }

  function syncWaMessage(forceReset) {
    if (!waPesan || !waSendLink) return;
    if (forceReset || !waCustomEdited) {
      waPesan.value = buildDefaultWaMessage();
      waCustomEdited = false;
      if (waResetBtn) waResetBtn.setAttribute('hidden', '');
    }
    waSendLink.href = 'https://wa.me/' + encodeURIComponent(waNumber) + '?text=' + encodeURIComponent(waPesan.value);
  }

  function openWaModal(trigger) {
    if (!waModal) return;
    lastWaTrigger = trigger || null;
    syncWaMessage(false);
    waModal.removeAttribute('hidden');
    document.body.classList.add('desa-drawer-open');
    if (waCloseBtn) {
      setTimeout(function () {
        waCloseBtn.focus();
      }, 20);
    }
  }

  function closeWaModal() {
    if (!waModal) return;
    waModal.setAttribute('hidden', '');
    document.body.classList.remove('desa-drawer-open');
    if (lastWaTrigger) {
      setTimeout(function () {
        lastWaTrigger.focus();
      }, 20);
    }
  }

  waTriggers.forEach(function (btn) {
    btn.addEventListener('click', function () {
      openWaModal(btn);
    });
  });

  if (waCloseBtn) waCloseBtn.addEventListener('click', closeWaModal);
  if (waModal) {
    waModal.addEventListener('click', function (e) {
      if (e.target === waModal) closeWaModal();
    });
  }

  waTopicBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      waTopic = btn.getAttribute('data-topic') || btn.textContent.trim();
      waTopicBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      syncWaMessage(true);
    });
  });

  if (waNama) waNama.addEventListener('input', function () { syncWaMessage(false); });
  if (waDesa) waDesa.addEventListener('input', function () { syncWaMessage(false); });
  if (waPesan) {
    waPesan.addEventListener('input', function () {
      waCustomEdited = true;
      if (waResetBtn) waResetBtn.removeAttribute('hidden');
      if (waSendLink) {
        waSendLink.href = 'https://wa.me/' + encodeURIComponent(waNumber) + '?text=' + encodeURIComponent(waPesan.value);
      }
    });
  }
  if (waResetBtn) {
    waResetBtn.addEventListener('click', function () {
      syncWaMessage(true);
    });
  }

  if (waCopyBtn) {
    waCopyBtn.addEventListener('click', function () {
      var rawPhone = waCopyBtn.getAttribute('data-phone') || '085811391953';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(rawPhone).catch(function () {});
      }
      var label = waCopyBtn.querySelector('span');
      if (label) {
        var orig = label.textContent;
        label.textContent = 'Tersalin!';
        setTimeout(function () {
          label.textContent = orig;
        }, 2200);
      }
    });
  }

  // Esc menutup drawer, search panel, dan modal WhatsApp
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (drawer && !drawer.hasAttribute('hidden')) closeDrawer();
      if (waModal && !waModal.hasAttribute('hidden')) closeWaModal();
      if (searchPanel && !searchPanel.hasAttribute('hidden') && searchBtn) {
        searchPanel.setAttribute('hidden', '');
        searchBtn.setAttribute('aria-expanded', 'false');
      }
    }
  });

  // 8. Filter Tabel Data Penduduk (Template Halaman Data Penduduk)
  var pendudukTable = document.getElementById('desa-penduduk-table');
  var pendudukSearch = document.getElementById('desa-penduduk-search');
  var pendudukDusun = document.getElementById('desa-penduduk-dusun');
  var pendudukCount = document.getElementById('desa-penduduk-count');

  if (pendudukTable && (pendudukSearch || pendudukDusun)) {
    var rows = Array.prototype.slice.call(pendudukTable.querySelectorAll('tbody tr'));
    function filterPenduduk() {
      var q = pendudukSearch ? pendudukSearch.value.trim().toLowerCase() : '';
      var d = pendudukDusun ? pendudukDusun.value : '';
      var shown = 0;

      rows.forEach(function (tr) {
        var rowText = (tr.textContent || '').toLowerCase();
        var rowDusun = tr.getAttribute('data-dusun') || '';
        var matchQ = q === '' || rowText.indexOf(q) !== -1;
        var matchD = d === '' || rowDusun === d;
        var visible = matchQ && matchD;
        tr.style.display = visible ? '' : 'none';
        if (visible) shown++;
      });

      if (pendudukCount) {
        pendudukCount.textContent = String(shown);
      }
    }

    if (pendudukSearch) pendudukSearch.addEventListener('input', filterPenduduk);
    if (pendudukDusun) pendudukDusun.addEventListener('change', filterPenduduk);
  }
})();
