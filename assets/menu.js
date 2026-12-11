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
      burger.focus();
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
    if (navLinks.classList.contains('open') && e.relatedTarget && !nav.contains(e.relatedTarget)) cerrar();
  });

  // Échap referme le sous-menu « Servicios » ouvert au survol ou au focus (ordinateur).
  var sub = navLinks.querySelector('.nav-has-sub');
  if (sub) {
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !navLinks.classList.contains('open') &&
          (sub.matches(':hover') || sub.contains(document.activeElement))) {
        sub.classList.add('sub-cerrado');
      }
    });
    sub.addEventListener('mouseleave', function () { sub.classList.remove('sub-cerrado'); });
    sub.addEventListener('focusout', function (e) {
      if (!sub.contains(e.relatedTarget)) sub.classList.remove('sub-cerrado');
    });
  }
})();
