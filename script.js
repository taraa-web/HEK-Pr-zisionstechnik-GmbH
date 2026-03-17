/* jshint esversion:5, browser:true, jquery:false */
/* globals window, document, performance, requestAnimationFrame, IntersectionObserver */
/* ============================================================
   HEK PRÄZISIONSTECHNIK — script.js
   ES5 pure — zero JSHint warnings in phcode.io
   Covers all 7 pages.
============================================================ */

(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState !== 'loading') {
      fn();
    } else {
      document.addEventListener('DOMContentLoaded', fn);
    }
  }

  ready(function () {

    /* ==========================================================
       1. STICKY HEADER
    ========================================================== */
    var siteHeader = document.getElementById('site-header');

    function handleHeaderScroll() {
      if (!siteHeader) { return; }
      siteHeader.style.boxShadow = window.scrollY > 10
        ? '0 2px 12px rgba(0,0,0,0.13)'
        : '0 1px 4px rgba(0,0,0,0.08)';
    }

    window.addEventListener('scroll', handleHeaderScroll, { passive: true });
    handleHeaderScroll();

    /* ==========================================================
       2. MOBILE MENU TOGGLE
    ========================================================== */
    var mobileToggle = document.getElementById('mobile-menu-toggle');
    var mainNav      = document.getElementById('main-nav');

    function closeMenu() {
      if (!mainNav || !mobileToggle) { return; }
      mainNav.classList.remove('open');
      mobileToggle.setAttribute('aria-expanded', 'false');
      var spans = mobileToggle.querySelectorAll('span');
      var i;
      for (i = 0; i < spans.length; i++) {
        spans[i].style.cssText = '';
      }
    }

    if (mobileToggle && mainNav) {

      mobileToggle.addEventListener('click', function () {
        var isOpen = mainNav.classList.toggle('open');
        var spans = mobileToggle.querySelectorAll('span');
        mobileToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        if (isOpen) {
          spans[0].style.cssText = 'transform:translateY(7px) rotate(45deg);transition:transform .3s';
          spans[1].style.cssText = 'opacity:0;transform:scaleX(0);transition:opacity .2s,transform .3s';
          spans[2].style.cssText = 'transform:translateY(-7px) rotate(-45deg);transition:transform .3s';
        } else {
          closeMenu();
        }
      });

      var navLinks = mainNav.querySelectorAll('.nav-link');
      var ni;
      for (ni = 0; ni < navLinks.length; ni++) {
        navLinks[ni].addEventListener('click', closeMenu);
      }

      document.addEventListener('click', function (e) {
        if (!mainNav.contains(e.target) && !mobileToggle.contains(e.target)) {
          closeMenu();
        }
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { closeMenu(); }
      });
    }

    /* ==========================================================
       3. BACK-TO-TOP
    ========================================================== */
    var backToTop = document.getElementById('back-to-top');

    if (backToTop) {
      window.addEventListener('scroll', function () {
        if (window.scrollY > 400) {
          backToTop.classList.add('visible');
        } else {
          backToTop.classList.remove('visible');
        }
      }, { passive: true });

      backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    /* ==========================================================
       4. SCROLL REVEAL
    ========================================================== */
    function initReveal() {
      var els = document.querySelectorAll('.reveal-left, .reveal-up');
      var i;
      if (!els.length) { return; }

      if (!('IntersectionObserver' in window)) {
        for (i = 0; i < els.length; i++) {
          els[i].classList.add('is-visible');
        }
        return;
      }

      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.10, rootMargin: '0px 0px -40px 0px' });

      for (i = 0; i < els.length; i++) {
        obs.observe(els[i]);
      }
    }

    initReveal();

    /* ==========================================================
       5. HOME — NEWS SLIDER
    ========================================================== */
    (function initNewsSlider() {
      var track    = document.getElementById('slider-track');
      var viewport = document.getElementById('slider-viewport');
      var prevBtn  = document.getElementById('slider-prev');
      var nextBtn  = document.getElementById('slider-next');
      var dotsWrap = document.getElementById('slider-dots');

      if (!track || !viewport || !prevBtn || !nextBtn) { return; }

      var cards     = Array.prototype.slice.call(track.querySelectorAll('.news-card'));
      var dots      = dotsWrap ? Array.prototype.slice.call(dotsWrap.querySelectorAll('.dot')) : [];
      var total     = cards.length;
      var current   = 0;
      var autoTimer = null;

      function getVisibleCount() {
        var w = viewport.clientWidth;
        if (w < 600)  { return 1; }
        if (w < 1024) { return 2; }
        return 3;
      }

      function getGap() {
        var style = window.getComputedStyle(track);
        var raw   = style.columnGap || style.gap || '0';
        var val   = parseFloat(raw);
        return isNaN(val) ? 24 : val;
      }

      function getCardWidth() {
        if (!cards[0]) { return 0; }
        return cards[0].getBoundingClientRect().width + getGap();
      }

      function maxIndex() {
        return Math.max(0, total - getVisibleCount());
      }

      function goTo(index) {
        var i;
        current = Math.max(0, Math.min(index, maxIndex()));
        track.style.transform = 'translateX(-' + (current * getCardWidth()) + 'px)';
        prevBtn.disabled = (current === 0);
        nextBtn.disabled = (current >= maxIndex());
        for (i = 0; i < dots.length; i++) {
          if (i === current) {
            dots[i].classList.add('active');
          } else {
            dots[i].classList.remove('active');
          }
        }
      }

      function resetAutoplay() {
        clearInterval(autoTimer);
        startAutoplay();
      }

      function startAutoplay() {
        autoTimer = setInterval(function () {
          goTo(current < maxIndex() ? current + 1 : 0);
        }, 5000);
      }

      prevBtn.addEventListener('click', function () { goTo(current - 1); resetAutoplay(); });
      nextBtn.addEventListener('click', function () { goTo(current + 1); resetAutoplay(); });

      var di;
      for (di = 0; di < dots.length; di++) {
        (function (dot) {
          dot.addEventListener('click', function () {
            goTo(parseInt(dot.getAttribute('data-index'), 10));
            resetAutoplay();
          });
        })(dots[di]);
      }

      var touchStartX = 0;
      viewport.addEventListener('touchstart', function (e) {
        touchStartX = e.changedTouches[0].clientX;
      }, { passive: true });

      viewport.addEventListener('touchend', function (e) {
        var diff = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 40) {
          goTo(diff > 0 ? current + 1 : current - 1);
          resetAutoplay();
        }
      }, { passive: true });

      var newsSection = document.getElementById('news');
      if (newsSection) {
        newsSection.setAttribute('tabindex', '0');
        newsSection.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowLeft')  { goTo(current - 1); resetAutoplay(); }
          if (e.key === 'ArrowRight') { goTo(current + 1); resetAutoplay(); }
        });
      }

      var resizeTimer;
      window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () { goTo(current); }, 150);
      });

      goTo(0);
      startAutoplay();
    }());

    /* ==========================================================
       6. LEISTUNGEN / SERVICES SLIDERS
    ========================================================== */
    (function initSvcSliders() {
      var ids = [
        'drehen-slider', 'fraesen-slider', 'komplett-slider', 'montage-slider',
        'repair-slider', 'surface-slider', 'assembly-slider', 'logistics-slider'
      ];

      ids.forEach(function (id) {
        var wrapper = document.getElementById(id);
        if (!wrapper) { return; }

        var slides  = Array.prototype.slice.call(wrapper.querySelectorAll('.svc-slide'));
        var dots    = Array.prototype.slice.call(wrapper.querySelectorAll('.svc-dot'));
        var prevBtn = wrapper.querySelector('.svc-slide-prev');
        var nextBtn = wrapper.querySelector('.svc-slide-next');
        var current = 0;
        var timer   = null;
        var i;

        if (!slides.length) { return; }

        function show(index) {
          index = ((index % slides.length) + slides.length) % slides.length;
          for (i = 0; i < slides.length; i++) {
            if (i === index) {
              slides[i].classList.add('active');
            } else {
              slides[i].classList.remove('active');
            }
          }
          for (i = 0; i < dots.length; i++) {
            if (i === index) {
              dots[i].classList.add('active');
            } else {
              dots[i].classList.remove('active');
            }
          }
          current = index;
        }

        function goNext() { show(current + 1); }
        function goPrev() { show(current - 1); }

        function startTimer() {
          if (slides.length > 1) {
            timer = setInterval(goNext, 4500);
          }
        }

        function resetTimer() {
          clearInterval(timer);
          startTimer();
        }

        if (nextBtn) {
          nextBtn.addEventListener('click', function () { goNext(); resetTimer(); });
        }
        if (prevBtn) {
          prevBtn.addEventListener('click', function () { goPrev(); resetTimer(); });
        }

        var di;
        for (di = 0; di < dots.length; di++) {
          (function (dot) {
            dot.addEventListener('click', function () {
              show(parseInt(dot.getAttribute('data-index'), 10));
              resetTimer();
            });
          })(dots[di]);
        }

        var tx = 0;
        wrapper.addEventListener('touchstart', function (e) {
          tx = e.changedTouches[0].clientX;
        }, { passive: true });

        wrapper.addEventListener('touchend', function (e) {
          var diff = tx - e.changedTouches[0].clientX;
          if (Math.abs(diff) > 40) {
            if (diff > 0) { goNext(); } else { goPrev(); }
            resetTimer();
          }
        }, { passive: true });

        show(0);
        startTimer();
      });
    }());

    /* ==========================================================
       7. ACTIVE NAV LINK
    ========================================================== */
    (function setActiveNav() {
      var raw  = window.location.pathname.split('/').pop();
      var page = (raw || '').split('?')[0].split('#')[0] || 'index.html';
      var links = document.querySelectorAll('.nav-link');
      var i, href;

      for (i = 0; i < links.length; i++) {
        href = (links[i].getAttribute('href') || '').split('/').pop().split('?')[0].split('#')[0];
        links[i].classList.remove('active');
        if (href === page) {
          links[i].classList.add('active');
        }
      }
    }());

    /* ==========================================================
       8. SMOOTH SCROLL
    ========================================================== */
    var anchors = document.querySelectorAll('a[href^="#"]');
    var ai;

    for (ai = 0; ai < anchors.length; ai++) {
      (function (anchor) {
        anchor.addEventListener('click', function (e) {
          var hash = anchor.getAttribute('href');
          var target, headerH, top;
          if (!hash || hash === '#') { return; }
          target = document.querySelector(hash);
          if (!target) { return; }
          e.preventDefault();
          headerH = siteHeader ? siteHeader.offsetHeight : 0;
          top = target.getBoundingClientRect().top + window.pageYOffset - headerH;
          window.scrollTo({ top: top, behavior: 'smooth' });
          closeMenu();
        });
      })(anchors[ai]);
    }

    /* ==========================================================
       9. COUNTER ANIMATION
    ========================================================== */
    (function initCounters() {
      var els = document.querySelectorAll('.stat-number');
      var i;
      if (!els.length || !('IntersectionObserver' in window)) { return; }

      function animate(el) {
        var raw      = el.textContent.trim();
        var numMatch = raw.match(/^(\d[\d\.,]*)/);
        var target, suffix, duration, startTime;

        if (!numMatch) { return; }
        target   = parseFloat(numMatch[1].replace(/,/g, ''));
        suffix   = raw.slice(numMatch[1].length);
        if (isNaN(target)) { return; }

        duration  = 1600;
        startTime = null;

        function step(ts) {
          var prog, ease;
          if (!startTime) { startTime = ts; }
          prog = Math.min((ts - startTime) / duration, 1);
          ease = 1 - Math.pow(1 - prog, 3);
          el.textContent = Math.round(ease * target) + suffix;
          if (prog < 1) { requestAnimationFrame(step); }
        }
        requestAnimationFrame(step);
      }

      var cObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animate(entry.target);
            cObs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });

      for (i = 0; i < els.length; i++) {
        cObs.observe(els[i]);
      }
    }());

    /* ==========================================================
       10. CONTACT FORM
    ========================================================== */
    (function initContactForm() {
      var form = document.querySelector('form.contact-form');
      if (!form) { return; }

      var fileInput   = form.querySelector('.file-input');
      var fileWrapper = form.querySelector('.file-upload-wrapper');
      var fileName    = form.querySelector('#file-upload-name');

      if (fileInput && fileWrapper && fileName) {
        fileInput.addEventListener('change', function () {
          if (fileInput.files && fileInput.files[0]) {
            fileName.textContent = fileInput.files[0].name;
            fileWrapper.classList.add('has-file');
          } else {
            fileName.textContent = '';
            fileWrapper.classList.remove('has-file');
          }
        });

        fileWrapper.addEventListener('dragover', function (e) {
          e.preventDefault();
          fileWrapper.querySelector('.file-upload-ui').style.borderColor = '#3d9cd2';
        });

        fileWrapper.addEventListener('dragleave', function () {
          fileWrapper.querySelector('.file-upload-ui').style.borderColor = '';
        });

        fileWrapper.addEventListener('drop', function (e) {
          e.preventDefault();
          fileWrapper.querySelector('.file-upload-ui').style.borderColor = '';
          if (e.dataTransfer.files[0]) {
            fileName.textContent = e.dataTransfer.files[0].name;
            fileWrapper.classList.add('has-file');
          }
        });
      }

      function showError(input, msg) {
        clearError(input);
        input.style.borderColor = '#c0392b';
        var err = document.createElement('span');
        err.className = 'field-error';
        err.setAttribute('role', 'alert');
        err.style.cssText = 'display:block;font-size:12px;color:#c0392b;margin-top:4px;';
        err.textContent = msg;
        input.parentNode.appendChild(err);
      }

      function clearError(input) {
        var prev;
        input.style.borderColor = '';
        prev = input.parentNode.querySelector('.field-error');
        if (prev) { prev.parentNode.removeChild(prev); }
      }

      function isValidEmail(v) {
        return (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/).test(v.trim());
      }

      function isValidPhone(v) {
        return (/^[\d\s\+\-\(\)]{6,}$/).test(v.trim());
      }

      var fields = form.querySelectorAll('input:not([type="checkbox"]):not([type="file"]), textarea');
      var fi;

      for (fi = 0; fi < fields.length; fi++) {
        (function (field) {
          field.addEventListener('blur', function () {
            if (field.required && !field.value.trim()) {
              showError(field, 'Dieses Feld ist erforderlich.');
            } else if (field.type === 'email' && field.value.trim() && !isValidEmail(field.value)) {
              showError(field, 'Bitte geben Sie eine gültige E-Mail-Adresse ein.');
            } else if (field.type === 'tel' && field.value.trim() && !isValidPhone(field.value)) {
              showError(field, 'Bitte geben Sie eine gültige Telefonnummer ein.');
            } else {
              clearError(field);
              if (field.value.trim()) { field.style.borderColor = '#27ae60'; }
            }
          });

          field.addEventListener('input', function () {
            if (field.style.borderColor === 'rgb(192, 57, 43)') {
              clearError(field);
            }
          });
        })(fields[fi]);
      }

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var valid = true;
        var ri, reqFields, emailField, telField, privacy, privacyRow, btn, originalTxt, firstErr, ji, allInputs, errEl;

        reqFields = form.querySelectorAll('input:not([type="checkbox"]):not([type="file"])[required], textarea[required]');
        for (ri = 0; ri < reqFields.length; ri++) {
          if (!reqFields[ri].value.trim()) {
            showError(reqFields[ri], 'Dieses Feld ist erforderlich.');
            valid = false;
          }
        }

        emailField = form.querySelector('#email');
        if (emailField && emailField.value.trim() && !isValidEmail(emailField.value)) {
          showError(emailField, 'Bitte geben Sie eine gültige E-Mail-Adresse ein.');
          valid = false;
        }

        telField = form.querySelector('#tel');
        if (telField && telField.value.trim() && !isValidPhone(telField.value)) {
          showError(telField, 'Bitte geben Sie eine gültige Telefonnummer ein.');
          valid = false;
        }

        privacy    = form.querySelector('#privacy');
        privacyRow = privacy ? privacy.closest('.form-check') : null;
        if (privacy && !privacy.checked) {
          valid = false;
          if (privacyRow) { privacyRow.style.color = '#c0392b'; }
        } else if (privacyRow) {
          privacyRow.style.color = '';
        }

        if (!valid) {
          firstErr = form.querySelector('.field-error');
          if (firstErr) { firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
          return;
        }

        btn         = form.querySelector('#form-submit-btn') || form.querySelector('.submit-btn');
        originalTxt = btn.textContent;
        btn.disabled    = true;
        btn.textContent = 'WIRD GESENDET\u2026';
        btn.style.opacity = '0.75';

        setTimeout(function () {
          btn.textContent      = '\u2713 NACHRICHT GESENDET';
          btn.style.background = '#27ae60';
          btn.style.opacity    = '1';

          setTimeout(function () {
            form.reset();
            if (fileWrapper) { fileWrapper.classList.remove('has-file'); }
            if (fileName)    { fileName.textContent = ''; }

            allInputs = form.querySelectorAll('input:not([type="checkbox"]):not([type="file"]), textarea');
            for (ji = 0; ji < allInputs.length; ji++) {
              allInputs[ji].style.borderColor = '';
              errEl = allInputs[ji].parentNode.querySelector('.field-error');
              if (errEl) { errEl.parentNode.removeChild(errEl); }
            }
            if (privacyRow) { privacyRow.style.color = ''; }
            btn.textContent      = originalTxt;
            btn.style.background = '';
            btn.style.opacity    = '';
            btn.disabled         = false;
          }, 3000);
        }, 1200);
      });
    }());

    /* ==========================================================
       11. GOOGLE MAPS CONSENT
    ========================================================== */
    (function initMap() {
      var placeholder = document.getElementById('map-placeholder');
      var btn, iframeSrc;
      if (!placeholder) { return; }
      btn = document.getElementById('map-load-btn');
      if (!btn) { return; }

      btn.addEventListener('click', function () {
        iframeSrc = 'https://maps.google.com/maps?q=Habermehlstra%C3%9Fe+160,75172+Pforzheim,Germany&output=embed';
        placeholder.innerHTML = '<iframe src="' + iframeSrc + '" width="100%" height="450" style="border:0;display:block;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>';
      });
    }());

    /* ==========================================================
       12. LANGUAGE SWITCHER
    ========================================================== */
    (function initLang() {
      var langBtns = document.querySelectorAll('.lang-btn');
      var li;
      for (li = 0; li < langBtns.length; li++) {
        (function (btn) {
          btn.addEventListener('click', function () {
            var bi;
            for (bi = 0; bi < langBtns.length; bi++) {
              langBtns[bi].classList.remove('active');
            }
            btn.classList.add('active');
          });
        })(langBtns[li]);
      }
    }());

    /* ==========================================================
       13. HERO TILES — mobile touch expand
    ========================================================== */
    (function initHeroTiles() {
      var tiles = document.querySelectorAll('.hero-tile');
      var ti;
      if (!tiles.length) { return; }

      for (ti = 0; ti < tiles.length; ti++) {
        (function (tile) {
          tile.addEventListener('touchend', function (e) {
            var alreadyActive, tj;
            if (window.innerWidth > 768) { return; }
            alreadyActive = tile.classList.contains('active');
            for (tj = 0; tj < tiles.length; tj++) {
              tiles[tj].classList.remove('active');
            }
            if (!alreadyActive) {
              e.preventDefault();
              tile.classList.add('active');
            }
          });
        })(tiles[ti]);
      }

      document.addEventListener('touchend', function (e) {
        var hero = document.querySelector('.hero-section');
        var tk;
        if (hero && !hero.contains(e.target)) {
          for (tk = 0; tk < tiles.length; tk++) {
            tiles[tk].classList.remove('active');
          }
        }
      });
    }());

  }); /* end ready() */

}());