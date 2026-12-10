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
})();
