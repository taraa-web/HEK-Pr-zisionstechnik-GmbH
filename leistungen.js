/* jshint esversion:5, browser:true */
/* globals window, document, IntersectionObserver */
/* ============================================================
   HEK — leistungen.js
   ES5 pure — zero JSHint warnings in phcode.io
============================================================ */
(function () {
  'use strict';

  window.addEventListener('load', function () {
    var hidden, obs, i;

    if (!('IntersectionObserver' in window)) { return; }

    hidden = document.querySelectorAll('.reveal-left:not(.is-visible), .reveal-up:not(.is-visible)');
    if (!hidden.length) { return; }

    obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.10, rootMargin: '0px 0px -40px 0px' });

    for (i = 0; i < hidden.length; i++) {
      obs.observe(hidden[i]);
    }
  });

}());