/**
 * Portal Desa — Skrip Interaktif Vanilla JS + Inisialisasi DataTables
 * Tidak bergantung CDN eksternal.
 */
(function () {
  "use strict";

  var prefersReduced = false;
  if (window.matchMedia) {
    prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* 1. Sticky Header Shadow & Back-to-Top */
  var headerWrap = document.getElementById("desa-sticky-header");
  var backTopBtn = document.getElementById("desa-back-top");

  function onScrollUpdate() {
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    if (headerWrap) {
      headerWrap.classList.toggle("is-scrolled", y > 12);
    }
    if (backTopBtn) {
      backTopBtn.classList.toggle("is-visible", y > 360);
    }
  }

  window.addEventListener("scroll", onScrollUpdate, { passive: true });
  onScrollUpdate();

  if (backTopBtn) {
    backTopBtn.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReduced ? "auto" : "smooth"
      });
    });
  }

  /* 2. Search Panel Toggle */
  var searchBtn = document.getElementById("desa-search-toggle");
  var searchPanel = document.getElementById("desa-search-panel");
  var searchInput = document.getElementById("desa-search-input");

  function setSearchOpen(open) {
    if (!searchBtn || !searchPanel) return;
    searchBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      searchPanel.removeAttribute("hidden");
      if (searchInput) {
        setTimeout(function () {
          searchInput.focus();
        }, 20);
      }
    } else {
      searchPanel.setAttribute("hidden", "");
    }
  }

  if (searchBtn && searchPanel) {
    searchBtn.addEventListener("click", function () {
      var isOpen = searchBtn.getAttribute("aria-expanded") === "true";
      setSearchOpen(!isOpen);
    });
  }

  /* 3. Desktop Dropdowns (Hover, Focus, Click) */
  var menuItems = document.querySelectorAll(".desa-menu-item.has-sub");

  function closeAllDesktopSubmenus(exceptItem) {
    menuItems.forEach(function (item) {
      if (item !== exceptItem) {
        item.classList.remove("is-open");
        var link = item.querySelector(".desa-menu-link");
        if (link) link.setAttribute("aria-expanded", "false");
      }
    });
  }

  menuItems.forEach(function (item) {
    var link = item.querySelector(".desa-menu-link");
    if (!link) return;

    link.addEventListener("click", function (e) {
      var href = link.getAttribute("href") || "";
      if (href === "#" || href === "") {
        e.preventDefault();
        var willOpen = !item.classList.contains("is-open");
        closeAllDesktopSubmenus(item);
        item.classList.toggle("is-open", willOpen);
        link.setAttribute("aria-expanded", willOpen ? "true" : "false");
      }
    });

    item.addEventListener("mouseenter", function () {
      link.setAttribute("aria-expanded", "true");
    });

    item.addEventListener("mouseleave", function () {
      if (!item.classList.contains("is-open")) {
        link.setAttribute("aria-expanded", "false");
      }
    });
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest || !e.target.closest(".desa-menu-item.has-sub")) {
      closeAllDesktopSubmenus(null);
    }
  });

  /* 4. Mobile Drawer & Accordion Submenus */
  var mobileOpenBtn = document.getElementById("desa-mobile-open");
  var mobileCloseBtn = document.getElementById("desa-mobile-close");
  var mobileDrawer = document.getElementById("desa-mobile-drawer");
  var mobileOverlay = document.getElementById("desa-mobile-overlay");

  function openMobileDrawer() {
    if (!mobileDrawer || !mobileOverlay || !mobileOpenBtn) return;
    mobileDrawer.removeAttribute("hidden");
    mobileOverlay.removeAttribute("hidden");
    mobileDrawer.setAttribute("aria-hidden", "false");
    mobileOpenBtn.setAttribute("aria-expanded", "true");
    document.body.classList.add("desa-drawer-open");
    if (mobileCloseBtn) {
      mobileCloseBtn.focus();
    }
  }

  function closeMobileDrawer(restoreFocus) {
    if (!mobileDrawer || !mobileOverlay || !mobileOpenBtn) return;
    if (mobileDrawer.hasAttribute("hidden")) return;
    mobileDrawer.setAttribute("hidden", "");
    mobileOverlay.setAttribute("hidden", "");
    mobileDrawer.setAttribute("aria-hidden", "true");
    mobileOpenBtn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("desa-drawer-open");
    if (restoreFocus) {
      mobileOpenBtn.focus();
    }
  }

  if (mobileOpenBtn) {
    mobileOpenBtn.addEventListener("click", openMobileDrawer);
  }
  if (mobileCloseBtn) {
    mobileCloseBtn.addEventListener("click", function () {
      closeMobileDrawer(true);
    });
  }
  if (mobileOverlay) {
    mobileOverlay.addEventListener("click", function () {
      closeMobileDrawer(true);
    });
  }

  window.addEventListener("resize", function () {
    if (window.innerWidth > 991) {
      closeMobileDrawer(false);
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" || e.keyCode === 27) {
      closeAllDesktopSubmenus(null);
      if (searchPanel && !searchPanel.hasAttribute("hidden")) {
        setSearchOpen(false);
        if (searchBtn) searchBtn.focus();
      }
      if (mobileDrawer && !mobileDrawer.hasAttribute("hidden")) {
        closeMobileDrawer(true);
      }
    }
  });

  var accordionBtns = document.querySelectorAll(".desa-accordion-btn");
  accordionBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var targetId = btn.getAttribute("aria-controls");
      var subList = targetId ? document.getElementById(targetId) : null;
      if (!subList) return;
      var expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", expanded ? "false" : "true");
      if (expanded) {
        subList.setAttribute("hidden", "");
      } else {
        subList.removeAttribute("hidden");
      }
    });
  });

  /* 5. Hero Slider (6.5s crossfade, pause on hover/focus, prev/next/dots, touch swipe) */
  var slider = document.getElementById("desa-hero-slider");
  if (slider) {
    var slides = slider.querySelectorAll(".desa-slide");
    var dots = slider.querySelectorAll(".desa-slider-dot");
    var prevBtn = slider.querySelector(".desa-slider-prev");
    var nextBtn = slider.querySelector(".desa-slider-next");
    var intervalMs = parseInt(slider.getAttribute("data-interval"), 10) || 6500;
    var currentIdx = 0;
    var timerId = null;
    var isPaused = false;
    var touchStartX = 0;
    var touchEndX = 0;

    function goToSlide(idx) {
      if (slides.length <= 1) return;
      currentIdx = (idx + slides.length) % slides.length;
      slides.forEach(function (sl, i) {
        var active = i === currentIdx;
        sl.classList.toggle("is-active", active);
        sl.setAttribute("aria-hidden", active ? "false" : "true");
      });
      dots.forEach(function (dot, i) {
        var active = i === currentIdx;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }

    function stopAuto() {
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    function startAuto() {
      stopAuto();
      if (slides.length <= 1 || prefersReduced || isPaused) return;
      timerId = setInterval(function () {
        goToSlide(currentIdx + 1);
      }, intervalMs);
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        goToSlide(currentIdx - 1);
        startAuto();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        goToSlide(currentIdx + 1);
        startAuto();
      });
    }

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        var idx = parseInt(dot.getAttribute("data-slide-index"), 10);
        if (!isNaN(idx)) {
          goToSlide(idx);
          startAuto();
        }
      });
    });

    slider.addEventListener("mouseenter", function () {
      isPaused = true;
      stopAuto();
    });
    slider.addEventListener("mouseleave", function () {
      isPaused = false;
      startAuto();
    });
    slider.addEventListener("focusin", function () {
      isPaused = true;
      stopAuto();
    });
    slider.addEventListener("focusout", function (e) {
      if (!slider.contains(e.relatedTarget)) {
        isPaused = false;
        startAuto();
      }
    });

    slider.addEventListener("touchstart", function (e) {
      if (e.changedTouches && e.changedTouches.length) {
        touchStartX = e.changedTouches[0].screenX;
      }
    }, { passive: true });

    slider.addEventListener("touchend", function (e) {
      if (e.changedTouches && e.changedTouches.length) {
        touchEndX = e.changedTouches[0].screenX;
        var diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 40) {
          goToSlide(diff > 0 ? currentIdx + 1 : currentIdx - 1);
          startAuto();
        }
      }
    }, { passive: true });

    startAuto();
  }

  /* 6. Accessible Sidebar Tabs (Click + Left/Right/Home/End) */
  var tablists = document.querySelectorAll('.desa-tablist[role="tablist"]');
  tablists.forEach(function (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var widget = tablist.parentElement;

    function activateTab(tab, moveFocus) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.classList.toggle("is-active", selected);
        t.setAttribute("aria-selected", selected ? "true" : "false");
        t.setAttribute("tabindex", selected ? "0" : "-1");

        var panelId = t.getAttribute("aria-controls");
        var panel = panelId && widget ? widget.querySelector("#" + panelId) : null;
        if (panel) {
          panel.classList.toggle("is-active", selected);
          if (selected) {
            panel.removeAttribute("hidden");
          } else {
            panel.setAttribute("hidden", "");
          }
        }
      });
      if (moveFocus) {
        tab.focus();
      }
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        activateTab(tab, false);
      });

      tab.addEventListener("keydown", function (e) {
        var nextIndex = null;
        if (e.key === "ArrowRight" || e.keyCode === 39) {
          nextIndex = (index + 1) % tabs.length;
        } else if (e.key === "ArrowLeft" || e.keyCode === 37) {
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (e.key === "Home" || e.keyCode === 36) {
          nextIndex = 0;
        } else if (e.key === "End" || e.keyCode === 35) {
          nextIndex = tabs.length - 1;
        }

        if (nextIndex !== null) {
          e.preventDefault();
          activateTab(tabs[nextIndex], true);
        }
      });
    });
  });

  /* 7. DataTables Bahasa Indonesia untuk Halaman Data Penduduk */
  if (window.jQuery && window.jQuery.fn && window.jQuery.fn.DataTable) {
    var $tabel = window.jQuery("#desa-tabel-penduduk");
    if ($tabel.length) {
      $tabel.DataTable({
        pageLength: 10,
        lengthMenu: [
          [10, 25, 50, 100],
          [10, 25, 50, 100]
        ],
        language: {
          sEmptyTable: "Tidak ada data penduduk yang tersedia",
          sInfo: "Menampilkan _START_ sampai _END_ dari _TOTAL_ data",
          sInfoEmpty: "Menampilkan 0 sampai 0 dari 0 data",
          sInfoFiltered: "(disaring dari _MAX_ total data)",
          sLengthMenu: "Tampilkan _MENU_ data",
          sLoadingRecords: "Sedang memuat...",
          sProcessing: "Sedang memproses...",
          sSearch: "Cari penduduk:",
          sZeroRecords: "Tidak ditemukan data yang sesuai",
          oPaginate: {
            sFirst: "Pertama",
            sLast: "Terakhir",
            sNext: "Berikutnya",
            sPrevious: "Sebelumnya"
          },
          oAria: {
            sSortAscending: ": aktifkan untuk mengurutkan kolom naik",
            sSortDescending: ": aktifkan untuk mengurutkan kolom turun"
          }
        }
      });
    }
  }
})();
