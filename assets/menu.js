/* Menu du site sur le blog, les pages légales et la 404 : même
   comportement que dans assets/site.js (accueil et services). */
(function () {
  'use strict';
  var burger = document.getElementById('burger');
  var navLinks = document.getElementById('navLinks');
  if (!burger || !navLinks) return;

  function cerrar() {
    burger.classList.remove('open');
    navLinks.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  }

  burger.addEventListener('click', function () {
    burger.classList.toggle('open');
    navLinks.classList.toggle('open');
    burger.setAttribute('aria-expanded', burger.classList.contains('open') ? 'true' : 'false');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      cerrar();
      burger.focus({ preventScroll: true });
    }
  });
  Array.prototype.forEach.call(navLinks.querySelectorAll('a'), function (a) {
    a.addEventListener('click', cerrar);
  });

  // Clavier : ouvert au clavier (click sans souris : detail 0), le focus va au premier
  // lien du panneau ; si le focus sort du menu par Tab, le panneau se ferme.
  var nav = burger.parentNode;
  burger.addEventListener('click', function (e) {
    if (e.detail === 0 && navLinks.classList.contains('open')) {
      var first = navLinks.querySelector('a');
      if (first) first.focus();
    }
  });
  nav.addEventListener('focusout', function (e) {
    // le logo est dans le <nav> mais caché par le panneau : en sortir ferme aussi
    if (navLinks.classList.contains('open') && e.relatedTarget &&
        !navLinks.contains(e.relatedTarget) && e.relatedTarget !== burger) cerrar();
  });

  // Échap referme le sous-menu « Servicios » ouvert au survol ou au focus (ordinateur).
  var sub = navLinks.querySelector('.nav-has-sub');
  if (sub) {
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !navLinks.classList.contains('open') &&
          (sub.matches(':hover') || sub.contains(document.activeElement))) {
        // focus sur une sous-entrée : il revient sur « Servicios » avant la fermeture
        if (sub.querySelector('.nav-sub').contains(document.activeElement)) {
          sub.querySelector('a').focus({ preventScroll: true });
        }
        sub.classList.add('sub-cerrado');
      }
    });
    // la classe ne tombe que quand la souris ET le focus sont sortis
    sub.addEventListener('mouseleave', function () {
      if (!sub.contains(document.activeElement)) sub.classList.remove('sub-cerrado');
    });
    sub.addEventListener('focusout', function (e) {
      if (!sub.contains(e.relatedTarget) && !sub.matches(':hover')) sub.classList.remove('sub-cerrado');
    });
  }

  // Ombre du menu collant après défilement, comme dans site.js.
  window.addEventListener('scroll', function () {
    nav.style.boxShadow = window.scrollY > 50 ? '0 4px 30px rgba(26, 46, 31, 0.05)' : 'none';
  }, { passive: true });
})();
