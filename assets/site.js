  // =====================================================
  // Mobile menu
  // =====================================================
  const burger = document.getElementById('burger');
  const navLinks = document.getElementById('navLinks');
  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    navLinks.classList.toggle('open');
    burger.setAttribute('aria-expanded', burger.classList.contains('open') ? 'true' : 'false');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      burger.classList.remove('open');
      navLinks.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      burger.focus({ preventScroll: true });
    }
  });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    burger.classList.remove('open');
    navLinks.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  }));
  // Clavier (10-12-2026). Ouvert au clavier (click sans souris : detail 0), le focus
  // va au premier lien du panneau ; si le focus sort du menu par Tab, le panneau se
  // ferme au lieu de couvrir l'élément qui reçoit le focus (un clic hors de tout
  // élément focalisable, relatedTarget null, ne ferme rien).
  const navEl = navLinks.closest('nav');
  burger.addEventListener('click', (e) => {
    if (e.detail === 0 && navLinks.classList.contains('open')) {
      const first = navLinks.querySelector('a');
      if (first) first.focus();
    }
  });
  if (navEl) navEl.addEventListener('focusout', (e) => {
    // le logo est dans le <nav> mais caché par le panneau : en sortir ferme aussi
    if (navLinks.classList.contains('open') && e.relatedTarget &&
        !navLinks.contains(e.relatedTarget) && e.relatedTarget !== burger) {
      burger.classList.remove('open');
      navLinks.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });
  // Échap referme le sous-menu « Servicios » ouvert au survol ou au focus (ordinateur).
  const navSub = navLinks.querySelector('.nav-has-sub');
  if (navSub) {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !navLinks.classList.contains('open') &&
          (navSub.matches(':hover') || navSub.contains(document.activeElement))) {
        // focus sur une sous-entrée : il revient sur « Servicios » avant la fermeture
        if (navSub.querySelector('.nav-sub').contains(document.activeElement)) {
          navSub.querySelector('a').focus({ preventScroll: true });
        }
        navSub.classList.add('sub-cerrado');
      }
    });
    // la classe ne tombe que quand la souris ET le focus sont sortis
    navSub.addEventListener('mouseleave', () => {
      if (!navSub.contains(document.activeElement)) navSub.classList.remove('sub-cerrado');
    });
    navSub.addEventListener('focusout', (e) => {
      if (!navSub.contains(e.relatedTarget) && !navSub.matches(':hover')) navSub.classList.remove('sub-cerrado');
    });
  }

  // =====================================================
  // Scroll reveal
  // =====================================================
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  window.addEventListener('load', () => {
    document.querySelectorAll('.hero .reveal').forEach(el => el.classList.add('in'));
  });

  // =====================================================
  // EVENT TRACKING HELPERS
  // Works with Google Analytics 4 (gtag) and Meta Pixel (fbq)
  // =====================================================
  function track(eventName, params = {}) {
    // Log for debugging (remove in prod if you want)
    console.log('[track]', eventName, params);

    // Google Analytics 4
    if (typeof gtag === 'function') {
      gtag('event', eventName, params);
    }

    // Meta Pixel
    if (typeof fbq === 'function') {
      const fbEventMap = {
        'generate_lead': 'Lead',
        'contact_phone': 'Contact',
        'contact_email': 'Contact',
        'contact_whatsapp': 'Contact',
        'view_item': 'ViewContent'
      };
      const fbEvent = fbEventMap[eventName];
      if (fbEvent) fbq('track', fbEvent, params);
      else fbq('trackCustom', eventName, params);
    }

    // Google Ads conversions are imported from GA4 (generate_lead,
    // contact_whatsapp, contact_phone), so no dedicated gtag('event','conversion',...)
    // call is needed here — the gtag('event', eventName, ...) above flows to both
    // GA4 and Google Ads via the AW-3024885050 config in <head>.
  }

  // =====================================================
  // Track CONTACT CLICKS (phone, email, WhatsApp)
  // Emplacement : data-cta quand le lien en porte un (barre d'action mobile :
  // barra-movil-llamar / -whatsapp / -estudio), sinon l'id de la section.
  // =====================================================
  function ctaLocation(a, selector) {
    return a.getAttribute('data-cta') || a.closest(selector)?.id || 'unknown';
  }

  document.querySelectorAll('a[href^="tel:"]').forEach(a => {
    a.addEventListener('click', () => {
      track('contact_phone', { method: 'phone', location: ctaLocation(a, 'section, nav, .topbar') });
    });
  });

  document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
    a.addEventListener('click', () => {
      track('contact_email', { method: 'email' });
    });
  });

  document.querySelectorAll('a[href*="wa.me"]').forEach(a => {
    a.addEventListener('click', () => {
      track('contact_whatsapp', { method: 'whatsapp', location: ctaLocation(a, 'section, nav, .topbar') });
    });
  });

  // =====================================================
  // Track CTA CLICKS (all internal navigation buttons to #contacto)
  // + tout lien data-cta qui mène à un formulaire (#contacto), même si son
  //   href n'est pas exactement "#contacto" (ex. "/#contacto", "?proyecto=…#contacto",
  //   "#contacto?proyecto=…").
  // =====================================================
  document.querySelectorAll('a[href="#contacto"], a[href^="#contacto?"], a[data-cta][href$="#contacto"], a[data-cta][href*="#contacto?"]').forEach(a => {
    a.addEventListener('click', () => {
      track('cta_click', {
        cta_label: a.textContent.trim().substring(0, 50),
        cta_location: ctaLocation(a, 'section, nav')
      });
    });
  });

  // =====================================================
  // Track SCROLL DEPTH (25%, 50%, 75%, 100%)
  // =====================================================
  const scrollTracked = new Set();
  window.addEventListener('scroll', () => {
    const scrollPct = Math.round((window.scrollY + window.innerHeight) / document.body.scrollHeight * 100);
    [25, 50, 75, 100].forEach(threshold => {
      if (scrollPct >= threshold && !scrollTracked.has(threshold)) {
        scrollTracked.add(threshold);
        track('scroll_depth', { percent_scrolled: threshold });
      }
    });
  }, { passive: true });

  // =====================================================
  // Track SECTION VIEWS (when user actually sees a section)
  // =====================================================
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const id = e.target.id;
        if (id) track('section_view', { section_id: id });
        sectionObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('section[id]').forEach(s => sectionObserver.observe(s));

  // =====================================================
  // LEAD FORM SUBMISSION
  // - Saves lead to Firestore
  // - Tracks as "generate_lead" (GA4 conversion event), only once addDoc succeeded
  // - Success: confirmation panel in place of the form (focus moved to it)
  // - Failure: error panel inside the form, data kept, no mailto redirect
  // - Doubtful submission (robot?): one-click confirmation, never discarded
  // - Partner CRM (Renovantis): see SOCIO_ACTIVO, off by default
  // =====================================================

  // Toast conservé seulement en secours (si un panneau ne peut pas être affiché).
  function showToast(title, msg, isError = false) {
    const toast = document.getElementById('toast');
    const toastTitle = document.getElementById('toastTitle');
    const toastMsg = document.getElementById('toastMsg');
    if (!toast || !toastTitle || !toastMsg) return;
    toastTitle.textContent = title;
    toastMsg.textContent = msg;
    toast.classList.toggle('error', isError);
    // Update icon for error (icônes statiques, aucune donnée saisie)
    const iconSvg = toast.querySelector('.toast-icon svg');
    if (iconSvg) {
      if (isError) {
        iconSvg.innerHTML = '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>';
      } else {
        iconSvg.innerHTML = '<polyline points="20 6 9 17 4 12"></polyline>';
      }
    }
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 6500);
  }

  // Coordonnées affichées dans les panneaux (les mêmes que dans la page).
  const CONTACTO_TEL = 'tel:+34632180509';
  const CONTACTO_TEL_TEXTO = '+34 632 18 05 09';
  const CONTACTO_WA = 'https://wa.me/34632180509';
  const CONTACTO_EMAIL = 'contacto@artesanosverdes.com';
  // Exemples de photos utiles, selon le projet choisi (panneau de confirmation).
  const AYUDA_FOTOS = {
    desvan: 'Por ejemplo: la trampilla de acceso, el interior del desván y la fachada.',
    'cubierta-inclinada': 'Por ejemplo: la buhardilla por dentro y el tejado por fuera.',
    aerotermia: 'Por ejemplo: tu caldera actual, un radiador y la fachada.',
    'aire-aire': 'Por ejemplo: tu caldera o sistema actual y las estancias a climatizar.'
  };
  const AYUDA_FOTOS_DEFECTO = 'Por ejemplo: la fachada y la zona que quieres mejorar.';

  // Création d'élément : tout texte passe par textContent (jamais d'innerHTML
  // avec une donnée saisie ou un paramètre d'URL).
  function formNode(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  }

  function removeFormErrorPanel(form) {
    form.querySelectorAll('.form-error').forEach(el => el.remove());
  }

  // Les panneaux doivent apparaître sous l'en-tête collant (nav sticky, plus
  // haut sur ordinateur que sur mobile) : marge de défilement = sa hauteur
  // réelle + 16 px, mesurée au moment de l'affichage.
  // Le bandeau cookies, fixé en bas tant qu'on n'y a pas répondu, cacherait
  // sinon le panneau : même principe pour la marge du bas.
  function margeSousEnTete(panel) {
    const bandeau = document.getElementById('av-cookie-banner');
    if (bandeau) panel.style.scrollMarginBottom = (bandeau.offsetHeight + 16) + 'px';
    const nav = document.querySelector('nav');
    if (!nav) return;
    const cs = getComputedStyle(nav);
    if (cs.position !== 'sticky' && cs.position !== 'fixed') return;
    const haut = Math.ceil(nav.getBoundingClientRect().height + (parseFloat(cs.top) || 0));
    if (haut > 0) panel.style.scrollMarginTop = (haut + 16) + 'px';
  }

  // Succès : le formulaire (réinitialisé ensuite) est masqué et remplacé par un
  // panneau qui reçoit le focus. Référence courte = 6 premiers caractères de
  // l'id Firestore, en majuscules. Le message WhatsApp ne contient que la
  // référence (aucune autre donnée personnelle).
  function showSuccessPanel(form, leadData, leadId) {
    const parent = form.parentNode;
    if (!parent) throw new Error('form without parent');
    const prenom = (leadData.nombre || '').split(' ')[0];
    const ref = String(leadId || '').slice(0, 6).toUpperCase();
    const plazo = form.dataset.plazo || 'en menos de 1 hora';

    parent.querySelectorAll('.form-ok').forEach(el => el.remove());
    const panel = formNode('div', 'form-ok');
    panel.setAttribute('role', 'status');
    panel.tabIndex = -1;
    panel.appendChild(formNode('h3', 'form-ok-title', prenom ? '¡Gracias, ' + prenom + '!' : '¡Gracias!'));
    panel.appendChild(formNode('p', 'form-ok-ref', 'Hemos recibido tu solicitud' + (ref ? ' (ref. ' + ref + ')' : '') + '.'));
    panel.appendChild(formNode('p', 'form-ok-tel', 'Te contactaremos ' + plazo + ' al ' + leadData.telefono + '.'));

    const wa = formNode('a', 'form-panel-btn form-panel-btn--wa', 'Envíanos fotos por WhatsApp');
    wa.href = CONTACTO_WA + '?text=' + encodeURIComponent(
      'Hola, acabo de pedir el estudio gratuito en la web' + (ref ? ' (ref. ' + ref + ')' : '') + '. Os envío unas fotos.'
    );
    wa.target = '_blank';
    wa.rel = 'noopener';
    wa.setAttribute('data-cta', 'confirmacion-fotos-whatsapp');
    // Ce clic suit une conversion déjà comptée (generate_lead) : événement
    // distinct, pas un second contact_whatsapp.
    wa.addEventListener('click', () => track('photos_whatsapp_click', { proyecto: leadData.proyecto || '' }));
    panel.appendChild(wa);
    panel.appendChild(formNode('p', 'form-ok-ayuda', AYUDA_FOTOS[leadData.proyecto] || AYUDA_FOTOS_DEFECTO));

    const otra = formNode('button', 'form-ok-otra', 'Enviar otra solicitud');
    otra.type = 'button';
    otra.addEventListener('click', () => {
      panel.remove();
      form.hidden = false;
      form.style.display = '';
      const first = form.querySelector('select, input, textarea');
      if (first) first.focus();
    });
    panel.appendChild(otra);

    form.hidden = true;
    form.style.display = 'none';
    parent.insertBefore(panel, form.nextSibling);
    margeSousEnTete(panel);
    panel.focus();
  }

  // Échec : aucune redirection. Les données restent dans le formulaire ; le
  // panneau propose de réessayer, d'appeler ou d'écrire par WhatsApp, et donne
  // l'adresse e-mail. Le message WhatsApp ne reprend aucune donnée saisie.
  function showErrorPanel(form, leadData) {
    removeFormErrorPanel(form);
    const panel = formNode('div', 'form-error');
    panel.setAttribute('role', 'alert');
    panel.appendChild(formNode('p', 'form-error-title', 'No hemos podido enviar tu solicitud.'));
    panel.appendChild(formNode('p', 'form-error-txt', 'Tus datos siguen en el formulario: puedes volver a intentarlo o contactarnos directamente.'));

    const actions = formNode('div', 'form-panel-acciones');
    const retry = formNode('button', 'form-panel-btn', 'Volver a intentarlo');
    retry.type = 'button';
    retry.addEventListener('click', () => {
      if (typeof form.requestSubmit === 'function') form.requestSubmit();
      else {
        const btn = form.querySelector('button[type="submit"]');
        if (btn) btn.click();
      }
    });
    const tel = formNode('a', 'form-panel-btn form-panel-btn--sec', 'Llamar al ' + CONTACTO_TEL_TEXTO);
    tel.href = CONTACTO_TEL;
    tel.setAttribute('data-cta', 'error-formulario-llamar');
    tel.addEventListener('click', () => track('contact_phone', { method: 'phone', location: 'error-formulario-llamar' }));
    const libelleProyecto = form.querySelector('#proyecto option:checked');
    const wa = formNode('a', 'form-panel-btn form-panel-btn--wa', 'Escribir por WhatsApp');
    wa.href = CONTACTO_WA + '?text=' + encodeURIComponent(
      'Hola, he intentado pedir el estudio gratuito en la web y el formulario no ha funcionado.' +
      (leadData.proyecto && libelleProyecto ? ' Proyecto: ' + libelleProyecto.textContent.trim() + '.' : '')
    );
    wa.target = '_blank';
    wa.rel = 'noopener';
    wa.setAttribute('data-cta', 'error-formulario-whatsapp');
    wa.addEventListener('click', () => track('contact_whatsapp', { method: 'whatsapp', location: 'error-formulario-whatsapp' }));
    actions.appendChild(retry);
    actions.appendChild(tel);
    actions.appendChild(wa);
    panel.appendChild(actions);

    const mail = formNode('p', 'form-error-mail', 'O escríbenos a ');
    const mailLink = formNode('a', null, CONTACTO_EMAIL);
    mailLink.href = 'mailto:' + CONTACTO_EMAIL;
    mailLink.addEventListener('click', () => track('contact_email', { method: 'email' }));
    mail.appendChild(mailLink);
    mail.appendChild(document.createTextNode('.'));
    panel.appendChild(mail);

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn && submitBtn.parentNode === form) form.insertBefore(panel, submitBtn.nextSibling);
    else form.appendChild(panel);
    margeSousEnTete(panel);
    try { panel.scrollIntoView({ block: 'nearest' }); } catch (e) { /* sans importance */ }
    // Focus perdu : handleSubmit retire l'ancien panneau (et son bouton
    // « Volver a intentarlo » s'il avait le focus) ; le bouton d'envoi, désactivé
    // pendant l'envoi, perd aussi le focus. Le focus passe alors sur le panneau
    // (lu en entier par les lecteurs d'écran ; Tab mène à « Volver a
    // intentarlo »). S'il est ailleurs (champ choisi pendant l'attente), on ne
    // le déplace pas.
    const actif = document.activeElement;
    if (!actif || actif === document.body || !document.contains(actif)) {
      panel.tabIndex = -1;
      try { panel.focus({ preventScroll: true }); } catch (e) { panel.focus(); }
    }
  }

  // ----- Libellés lisibles -----
  // Les gabarits d'e-mail recevaient les valeurs brutes des <select>
  // ("unifamiliar", "gasoleo"...) et les affichaient telles quelles au
  // client. On envoie desormais des libelles lisibles. Une valeur absente
  // devient une chaine vide : le gabarit peut alors masquer la ligne
  // entiere avec {{#if}} au lieu d'afficher un tiret orphelin.
  const LIBELLES = {
    tipo: {
      unifamiliar: 'Vivienda unifamiliar',
      piso: 'Piso',
      comunidad: 'Comunidad de propietarios',
      terciario: 'Edificio terciario',
      otro: 'Otro tipo'
    },
    proyecto: {
      desvan: 'Aislamiento de desván',
      'cubierta-inclinada': 'Aislamiento de cubierta inclinada',
      aerotermia: 'Aerotermia (bomba de calor)',
      'aire-aire': 'Bomba de calor aire-aire',
      fachada: 'Aislamiento de fachada',
      'calefaccion-central': 'Calefacción central por bomba de calor',
      'no-se': 'Por definir'
    },
    calefaccion: {
      gas: 'Gas (natural o propano)',
      gasoleo: 'Gasóleo',
      electrica: 'Eléctrica',
      otra: 'Otra'
    },
    ano: {
      'antes-2000': 'Antes de 2006',
      'despues-2000': 'Después de 2006',
      'no-se': 'No lo sé'
    }
  };
  const libelle = (champ, valeur) => valeur ? (LIBELLES[champ][valeur] || valeur) : '';

  // ----- Anti-robots : sans service tiers ni cookie -----
  // Un envoi douteux n'est JAMAIS jeté : on demande une confirmation d'un clic
  // (un vrai prospect ne doit pas être perdu à cause d'une extension du
  // navigateur). Signes : champ piège rempli, envoi moins de 3 s après
  // l'ouverture de la page, lien dans le nom ou le message.
  const LONGUEURS_MAX = { nombre: 150, telefono: 50, email: 200, mensaje: 4000 };
  function preparerFormulaire(form) {
    Object.keys(LONGUEURS_MAX).forEach(nom => {
      const champ = form.elements[nom];
      if (champ && !champ.hasAttribute('maxlength')) champ.setAttribute('maxlength', LONGUEURS_MAX[nom]);
    });
    if (form.querySelector('.form-trampa')) return;
    const boite = formNode('div', 'form-trampa');
    boite.setAttribute('aria-hidden', 'true');
    boite.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden';
    const etiquette = formNode('label', null, 'No rellenes este campo');
    etiquette.htmlFor = 'sitio_web';
    const piege = document.createElement('input');
    piege.type = 'text';
    piege.id = piege.name = 'sitio_web';
    piege.tabIndex = -1;
    piege.autocomplete = 'off';
    boite.appendChild(etiquette);
    boite.appendChild(piege);
    form.appendChild(boite);
  }
  function motifDoute(form, lead, dejaDemande) {
    const piege = form.elements.sitio_web;
    if (piege && piege.value) return 'campo_trampa';
    // Page restaurée ou rechargée : la saisie est conservée, le délai ne dit rien.
    const entree = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
    if (performance.now() < 3000 && (entree.type || 'navigate') === 'navigate') return 'envio_inmediato';
    // Deuxième clic sur le bouton principal, la question étant affichée : c'est un oui.
    if (dejaDemande) return '';
    if (/https?:\/\/|www\.|\[url|<a\s/i.test(lead.nombre + ' ' + lead.mensaje)) return 'enlace';
    return '';
  }
  function showConfirmPanel(form, motif) {
    removeFormErrorPanel(form);
    const panel = formNode('div', 'form-error form-confirma');
    panel.setAttribute('role', 'alert');
    panel.appendChild(formNode('p', 'form-error-title', 'Una última comprobación'));
    const texte = formNode('p', 'form-error-txt', 'Confirma que eres una persona y enviamos tu solicitud. Tus datos siguen en el formulario.');
    texte.id = 'form-confirma-txt';
    panel.appendChild(texte);
    const actions = formNode('div', 'form-panel-acciones');
    const oui = formNode('button', 'form-panel-btn', 'Soy una persona, enviar');
    oui.type = 'button';
    oui.setAttribute('aria-describedby', texte.id);
    oui.addEventListener('click', () => {
      form.dataset.humano = '1';
      if (form.elements.sitio_web) form.elements.sitio_web.value = '';
      if (typeof form.requestSubmit === 'function') form.requestSubmit();
      else {
        const btn = form.querySelector('button[type="submit"]');
        if (btn) btn.click();
      }
    });
    actions.appendChild(oui);
    panel.appendChild(actions);
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn && submitBtn.parentNode === form) form.insertBefore(panel, submitBtn.nextSibling);
    else form.appendChild(panel);
    margeSousEnTete(panel);
    // Très petit écran avec le bandeau cookies : si le panneau ne tient pas
    // entre l'en-tête et le bandeau, c'est le bouton qu'il faut voir.
    oui.style.scrollMarginTop = panel.style.scrollMarginTop;
    oui.style.scrollMarginBottom = panel.style.scrollMarginBottom;
    const libre = window.innerHeight - (parseFloat(panel.style.scrollMarginTop) || 100) - (parseFloat(panel.style.scrollMarginBottom) || 0);
    try { (panel.offsetHeight > libre ? oui : panel).scrollIntoView({ block: 'nearest' }); } catch (e) { /* sans importance */ }
    try { oui.focus({ preventScroll: true }); } catch (e) { oui.focus(); }
    track('form_comprobacion', { motivo: motif });
  }

  // ----- Envoi de la demande au CRM de Renovantis (webhook n8n) -----
  // ÉTEINT : rien ne part tant que SOCIO_ACTIVO vaut false. À n'allumer
  // qu'après l'essai avec Renovantis, la mise à jour de la politique de
  // confidentialité ET la signature du contrat de sous-traitance.
  // Essai : ouvrir la page avec ?prueba-envio=1 et envoyer UNE demande dont le
  // nom commence par PRUEBA ; la confirmation affiche le résultat. Tout autre
  // nom est traité normalement, sans envoi : un lien d'essai qui circulerait
  // ne transmettrait donc aucun vrai prospect.
  // Firestore et les e-mails restent la référence : un échec ici ne change
  // rien pour le visiteur.
  const SOCIO_ACTIVO = false;
  const SOCIO_WEBHOOK = 'https://renovantis.app.n8n.cloud/webhook/artesanos-lead';
  const SOCIO_PRUEBA = new URLSearchParams(window.location.search).get('prueba-envio') === '1';
  const esPrueba = (lead) => SOCIO_PRUEBA && /^prueba\b/i.test(lead.nombre);

  // Numéro au format international. « 612 34 56 78 », « 0034 612… », « (+34) 612… »
  // deviennent +34612345678 ; de deux numéros espagnols, on garde le premier.
  // Un numéro étranger ou illisible est seulement nettoyé, jamais deviné.
  function telefonoInternacional(valor) {
    // Un numéro collé depuis un carnet d'adresses contient parfois des
    // caractères invisibles ; « +33 (0)6 » porte un zéro à retirer.
    const texto = String(valor || '')
      .replace(/[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '')
      .replace(/\(\s*0\s*\)/g, ' ').trim();
    const es = /(?:^|\D)(?:(?:\+|00)?34[\s.\-()/]*)?([6789](?:[\s.\-()/]*\d){8})(?!\d)/.exec(texto);
    const externo = /(?:\+|(?:^|\D)00)\s*\(?\s*(\d[\d\s.\-()]*)/.exec(texto);
    if (externo && (!es || externo.index <= es.index)) {
      const n = externo[1].replace(/\D/g, '').replace(/^0+/, '');
      if (/^[6789]\d{8}$/.test(n)) return '+34' + n; // « +612345678 » : indicatif oublié
      if (n && n.slice(0, 2) !== '34') return '+' + n.slice(0, 15);
    }
    if (es) return '+34' + es[1].replace(/\D/g, '');
    const cifras = texto.replace(/\D/g, '');
    if (/^[6789]\d{8}$/.test(cifras)) return '+34' + cifras;
    return (/^\+/.test(texto) ? '+' : '') + cifras.slice(0, 15);
  }
  // « ISO » ou « PAC », sans autre texte : c'est ce que lisent les
  // téléopérateurs. Projet indécis, ou pompe à chaleur demandée avec un
  // chauffage électrique (non traitée) : ISO.
  function isoOPac(lead) {
    const pac = ['aerotermia', 'aire-aire', 'calefaccion-central'].includes(lead.proyecto);
    return pac && lead.calefaccion !== 'electrica' ? 'PAC' : 'ISO';
  }
  // Origine de la visite, lue dans l'adresse : aucun stockage ajouté.
  function campanaDeOrigen() {
    const q = new URLSearchParams(window.location.search);
    const utm = ['utm_source', 'utm_campaign'].map(k => (q.get(k) || '').trim().slice(0, 80)).filter(Boolean).join(' · ');
    if (q.get('gclid') || q.get('gbraid') || q.get('wbraid')) return utm ? 'Google Ads · ' + utm : 'Google Ads';
    if (utm) return utm;
    return document.body.classList.contains('ads-visitor') ? 'Publicidad' : 'Web';
  }
  function leadParaSocio(lead, leadId) {
    const partes = lead.nombre.split(/\s+/).filter(Boolean);
    const comunidades = window.location.pathname.indexOf('/comunidades-de-propietarios/') !== -1;
    const datos = {
      // Les 8 champs demandés par Renovantis. Le formulaire ne connaît ni la
      // ville, ni le code postal, ni l'adresse : seule la province.
      firstname: partes[0] || '-',
      lastname: partes.slice(1).join(' ') || '-',
      phone_number: telefonoInternacional(lead.telefono),
      zip: '',
      city: !lead.provincia ? '' : (lead.provincia === 'Otra' ? 'Otra provincia' : 'Provincia de ' + lead.provincia),
      address: '',
      email: lead.email,
      commentaire: isoOPac(lead),
      // En plus : de quoi préparer l'appel et reconnaître un doublon (lead_id).
      lead_id: leadId,
      phone_saisi: lead.telefono,
      reference: String(leadId || '').slice(0, 6).toUpperCase(),
      province: lead.provincia,
      projet: libelle('proyecto', lead.proyecto),
      chauffage: libelle('calefaccion', lead.calefaccion),
      type_logement: libelle('tipo', lead.tipo) || (comunidades ? LIBELLES.tipo.comunidad : ''),
      annee: libelle('ano', lead.ano),
      message: lead.mensaje,
      campagne: campanaDeOrigen(),
      page: window.location.pathname,
      date_demande: lead.consentAt
    };
    if (esPrueba(lead)) datos.test = true;
    return datos;
  }
  // Rend une promesse { ok, detalle } (jamais rejetée), ou null si rien n'est
  // envoyé. Un seul nouvel essai si le réseau ou le serveur a échoué : 4 s plus
  // tard, ou dès que le visiteur quitte la page (le panneau l'invite à passer
  // sur WhatsApp). lead_id permet à Renovantis d'écarter un éventuel doublon.
  function enviarASocio(lead, leadId) {
    if (!SOCIO_ACTIVO && !esPrueba(lead)) return null;
    const cuerpo = JSON.stringify(leadParaSocio(lead, leadId));
    const intentar = (ultimo) => {
      const control = typeof AbortController === 'function' ? new AbortController() : null;
      const limite = control ? setTimeout(() => control.abort(), 15000) : 0;
      return fetch(SOCIO_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: cuerpo,
        credentials: 'omit',
        keepalive: !ultimo || document.visibilityState === 'hidden',
        signal: control ? control.signal : undefined
      }).then(r => {
        if (r.ok) return { ok: true, detalle: 'HTTP ' + r.status };
        return { ok: false, detalle: 'HTTP ' + r.status, repetir: r.status >= 500 || r.status === 429 };
      }, () => ({ ok: false, detalle: 'sin respuesta', repetir: true })).then(res => {
        clearTimeout(limite);
        if (res.ok || !res.repetir || ultimo) return res;
        return new Promise(sigue => {
          let reloj = 0;
          const fin = () => {
            clearTimeout(reloj);
            document.removeEventListener('visibilitychange', alOcultar);
            sigue();
          };
          const alOcultar = () => { if (document.visibilityState === 'hidden') fin(); };
          reloj = setTimeout(fin, 4000);
          document.addEventListener('visibilitychange', alOcultar);
          alOcultar();
        }).then(() => intentar(true));
      });
    };
    return intentar(false).then(res => {
      if (!res.ok) track('lead_socio_error', { motivo: res.detalle });
      return res;
    }).catch(() => ({ ok: false, detalle: 'error' }));
  }
  // Page ouverte avec ?prueba-envio=1 : résultat affiché sous la confirmation.
  function mostrarPruebaSocio(form, promesa) {
    const panel = form.parentNode && form.parentNode.querySelector('.form-ok');
    if (!panel) return;
    const linea = formNode('p', 'form-ok-prueba', 'Prueba de envío a Renovantis: enviando…');
    panel.appendChild(linea);
    promesa.then(res => {
      linea.textContent = 'Prueba de envío a Renovantis: ' + (res.ok ? 'recibido por su servidor' : 'ERROR') + ' (' + res.detalle + ').';
    });
  }

  const formularioContacto = document.getElementById('contactForm');
  if (formularioContacto) {
    preparerFormulaire(formularioContacto);
    if (SOCIO_PRUEBA) {
      formularioContacto.insertBefore(
        formNode('p', 'form-aviso', 'Modo prueba: la solicitud solo se envía a Renovantis si el nombre empieza por PRUEBA.'),
        formularioContacto.firstChild
      );
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn && submitBtn.disabled) return; // envoi déjà en cours
    const dejaDemande = !!form.querySelector('.form-confirma'); // avant de retirer le panneau
    removeFormErrorPanel(form);
    const d = new FormData(form);
    // maxlength ne limite pas un texte posé par une extension : on coupe aussi
    // ici, pour rester sous les maximums des règles Firestore.
    const saisie = (nom) => (d.get(nom)?.trim() || '').slice(0, LONGUEURS_MAX[nom]);

    const leadData = {
      nombre: saisie('nombre'),
      telefono: saisie('telefono'),
      email: saisie('email'),
      provincia: d.get('provincia')?.trim() || '',
      tipo: d.get('tipo') || '',
      ano: d.get('ano') || '',
      calefaccion: d.get('calefaccion') || '',
      mensaje: saisie('mensaje'),
      proyecto: d.get('proyecto') || '',
      // Preuve de consentement RGPD : sans horodatage ni version de la
      // politique, la case cochee n'est opposable a personne.
      consentPrivacy: d.get('consent_privacy') === 'on',
      consentAt: new Date().toISOString(),
      consentPolicy: '/legal/politica-privacidad/',
      source: 'website_form',
      url: window.location.href.substring(0, 2000),
      userAgent: navigator.userAgent.substring(0, 200),
      language: navigator.language || 'es-ES'
    };

    const doute = form.dataset.humano === '1' ? '' : motifDoute(form, leadData, dejaDemande);
    if (doute) {
      showConfirmPanel(form, doute);
      return;
    }

    // UI loading state
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    // Save to Firestore
    const saveToFirestore = async () => {
      if (!window.__firestore) throw new Error('Firebase not loaded');
      const { db, collection, addDoc, serverTimestamp } = window.__firestore;
      const docRef = await addDoc(collection(db, 'leads'), {
        ...leadData,
        timestamp: serverTimestamp(),
        status: 'new'
      });
      return docRef.id;
    };

    const endLoading = () => {
      submitBtn.classList.remove('loading');
      submitBtn.disabled = false;
    };

    let leadId;
    try {
      // Wait up to 10s for Firebase to be ready
      if (!window.__firestore) {
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Firebase load timeout')), 10000);
          window.addEventListener('firebase-ready', () => {
            clearTimeout(timeout);
            resolve();
          }, { once: true });
        });
      }

      leadId = await saveToFirestore();
    } catch (err) {
      console.error('[lead save error]', err);
      endLoading();
      // Plus de redirection mailto : les données restent dans le formulaire.
      try {
        showErrorPanel(form, leadData);
      } catch (panelErr) {
        showToast('Error al enviar', 'No hemos podido enviar tu solicitud. Llámanos al ' + CONTACTO_TEL_TEXTO + '.', true);
      }
      return;
    }

      console.log('[lead saved]', leadId);
      // Conversion GA4 / Google Ads : envoyée seulement après l'enregistrement réussi du lead
      // (auparavant envoyée avant, même si l'enregistrement échouait).
      if (!esPrueba(leadData)) track('generate_lead', {
        form_location: 'contact_form',
        provincia: leadData.provincia,
        tipo_vivienda: leadData.tipo,
        ano_construccion: leadData.ano,
        calefaccion: leadData.calefaccion,
        proyecto: leadData.proyecto,
        value: 1,
        currency: 'EUR'
      });
    // ========================================
    // Déclencher les emails automatiques (Resend)
    // ========================================
    try {
      const { db: _emDb, collection: _emCol, addDoc: _emAdd } = window.__firestore;

      const emailData = {
        nombre: (leadData.nombre || 'Cliente').split(' ')[0].slice(0, 60),
        telefono: leadData.telefono || '—',
        telefonoClean: (leadData.telefono || '').replace(/[^0-9]/g, ''),
        email: leadData.email || '',
        provincia: leadData.provincia || '',
        tipo: libelle('tipo', leadData.tipo),
        ano: libelle('ano', leadData.ano),
        calefaccion: libelle('calefaccion', leadData.calefaccion),
        proyecto: libelle('proyecto', leadData.proyecto),
        mensaje: leadData.mensaje || '',
        source: leadData.source || 'website_form',
        timestamp: new Date().toLocaleString('es-ES', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Madrid' }),
        // Indicateurs booleens : permettent au gabarit Handlebars de
        // personnaliser la reponse selon le service demande, sans avoir a
        // maintenir un document distinct par service.
        esDesvan: leadData.proyecto === 'desvan',
        esCubierta: leadData.proyecto === 'cubierta-inclinada',
        esAerotermia: leadData.proyecto === 'aerotermia',
        esAireAire: leadData.proyecto === 'aire-aire',
        esSinDefinir: !leadData.proyecto || leadData.proyecto === 'no-se',
        // Cas non eligible : chauffage electrique sur une demande de pompe a
        // chaleur. Les DEUX pompes sont concernees — aerotermia et aire-aire
        // exigent identiquement un chauffage fossile au depart.
        // Le gabarit doit alors temperer les attentes plutot que promettre.
        noElegible: (leadData.proyecto === 'aerotermia' || leadData.proyecto === 'aire-aire')
          && leadData.calefaccion === 'electrica'
      };
      if (leadData.email) {
        // Sans le message : cet accusé part vers une adresse tapée par le
        // visiteur, personne ne doit pouvoir y glisser un texte de son choix.
        _emAdd(_emCol(_emDb, 'mail'), {
          to: leadData.email,
          template: { name: 'lead_confirmation', data: { ...emailData, mensaje: '' } }
        }).catch(err => console.warn('[email] confirmation failed:', err));
      }
      _emAdd(_emCol(_emDb, 'mail'), {
        to: 'contacto@artesanosverdes.com',
        replyTo: leadData.email || 'contacto@artesanosverdes.com',
        template: { name: 'lead_notification', data: emailData }
      }).catch(err => {
        console.warn('[email] notification failed:', err);
        track('lead_aviso_error');
      });
      console.log('[emails queued for', leadData.email || 'lead', ']');
    } catch (emErr) {
      console.warn('[email] trigger failed:', emErr);
    }
    // ========================================

    let envioSocio = null;
    try { envioSocio = enviarASocio(leadData, leadId); } catch (socioErr) { console.warn('[socio]', socioErr); }

    endLoading();
    try {
      showSuccessPanel(form, leadData, leadId);
      if (esPrueba(leadData) && envioSocio) mostrarPruebaSocio(form, envioSocio);
    } catch (uiErr) {
      showToast(
        '¡Gracias ' + (leadData.nombre.split(' ')[0] || '') + '!',
        'Hemos recibido tu solicitud. Te contactaremos ' + (form.dataset.plazo || 'en menos de 1 hora') + ' al ' + leadData.telefono + '.'
      );
    }

    form.reset();
  }

  // =====================================================
  // Nav shadow on scroll
  // =====================================================
  const nav = document.querySelector('nav');
  window.addEventListener('scroll', () => {
    nav.style.boxShadow = window.scrollY > 50 ? '0 4px 30px rgba(26, 46, 31, 0.05)' : 'none';
  }, { passive: true });

  // =====================================================
  // TIME ON PAGE (engagement metric)
  // =====================================================
  let timeOnPage = 0;
  const timeIntervals = [10, 30, 60, 120, 300]; // seconds
  let nextInterval = 0;
  setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    timeOnPage++;
    if (nextInterval < timeIntervals.length && timeOnPage >= timeIntervals[nextInterval]) {
      track('engaged_time', { seconds: timeIntervals[nextInterval] });
      nextInterval++;
    }
  }, 1000);


(function () {
  var section = document.querySelector('.av-trust-numbers');
  if (!section) return;
  var numbers = section.querySelectorAll('.av-trust-number[data-count-to]');
  if (!numbers.length) return;

  function formatEs(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  function finalValue(el) {
    return formatEs(parseInt(el.dataset.countTo, 10)) + (el.dataset.countSuffix || '');
  }

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    numbers.forEach(function (el) { el.textContent = finalValue(el); });
    return;
  }

  // Reset to "0" before the observer fires so users see the count-up start,
  // not a flash of the final value when the section scrolls into view.
  numbers.forEach(function (el) { el.textContent = '0'; });

  function animate(el) {
    var target = parseInt(el.dataset.countTo, 10);
    var suffix = el.dataset.countSuffix || '';
    var duration = 1500;
    var start = null;
    function tick(ts) {
      if (start === null) start = ts;
      var t = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 4); // easeOutQuart
      if (t < 1) {
        el.textContent = formatEs(eased * target);
        requestAnimationFrame(tick);
      } else {
        // "+" suffix only appears once the count reaches its final value.
        el.textContent = formatEs(target) + suffix;
      }
    }
    requestAnimationFrame(tick);
  }

  if (!('IntersectionObserver' in window)) {
    // Fallback for very old browsers: show final values immediately.
    numbers.forEach(function (el) { el.textContent = finalValue(el); });
    return;
  }

  var io = new IntersectionObserver(function (entries, obs) {
    if (entries[0].isIntersecting) {
      numbers.forEach(animate);
      obs.unobserve(section); // one-shot
    }
  }, { threshold: 0.3 });
  io.observe(section);
})();

/* ===== Arranque rápido del hero + CTA persistente móvil ===== */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var seccion = document.getElementById('contacto');

  // Chips del hero: preseleccionan el proyecto y llevan al formulario
  var chips = document.querySelectorAll('.hero-chip');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var proyecto = chip.getAttribute('data-proyecto');
      var sel = document.getElementById('proyecto');
      if (sel) {
        sel.value = proyecto;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (typeof gtag === 'function') gtag('event', 'quickstart_click', { proyecto: proyecto });
      if (seccion) seccion.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      var nombre = document.getElementById('nombre');
      if (nombre) setTimeout(function () { nombre.focus({ preventScroll: true }); }, reduce ? 0 : 650);
    });
  });

  // Barra de acción móvil (Llamar · WhatsApp · Estudio gratuito): se oculta
  // mientras el formulario está a la vista. Los tres botones ya se miden más
  // arriba (contact_phone, contact_whatsapp, cta_click, con su data-cta).
  var barra = document.getElementById('ctaBarMovil');
  if (barra) {
    if (seccion && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entradas) {
        barra.classList.toggle('oculta', entradas[0].isIntersecting);
      }, { rootMargin: '0px 0px -15% 0px' }).observe(seccion);
    }
    // Visitante de Google Ads: el botón WhatsApp de la barra retoma el mensaje
    // del botón flotante Ads (« vengo de Google »), que la barra sustituye en móvil.
    var waAds = document.body.classList.contains('ads-visitor') ? document.querySelector('.ads-wa-sticky[href*="wa.me"]') : null;
    var waBarra = barra.querySelector('a[href*="wa.me"]');
    if (waAds && waBarra) waBarra.setAttribute('href', waAds.getAttribute('href'));
    // Mismo evento que la antigua barra de un solo botón (Estudio gratuito).
    var estudio = barra.querySelector('[data-cta="barra-movil-estudio"]');
    if (estudio) {
      estudio.addEventListener('click', function () {
        if (typeof gtag === 'function') gtag('event', 'cta_bar_movil_click');
      });
    }
  }
})();

/* ===== Formulario: provincia, aviso de calefacción eléctrica, relleno por URL ===== */
(function () {
  var form = document.getElementById('contactForm');
  if (!form) return;

  // Las 13 provincias en las que trabajamos (ver /blog/aislamiento-espana-provincias-cobertura/),
  // más « Otra ». El valor guardado en el lead sigue siendo el nombre (cadena).
  var PROVINCIAS = ['Asturias', 'Ávila', 'Burgos', 'Cantabria', 'León', 'Lugo', 'Madrid',
    'Ourense', 'Palencia', 'Salamanca', 'Segovia', 'Valladolid', 'Zamora'];
  var OTRA = 'Otra';

  function normalizar(s) {
    return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  }
  function nodo(tag, clase, texto) {
    var el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto != null) el.textContent = texto;
    return el;
  }
  // Enlace interno del formulario: se abre en otra pestaña para no perder lo escrito.
  function enlace(texto, href) {
    var a = nodo('a', null, texto);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  }
  // Región aria-live presente desde la carga y vacía (sin caja) hasta que haya algo que decir.
  function region(id) {
    var p = nodo('p', 'form-aviso');
    p.id = id;
    p.setAttribute('aria-live', 'polite');
    return p;
  }

  var proyecto = document.getElementById('proyecto');
  var calefaccion = document.getElementById('calefaccion');
  var provincia = document.getElementById('provincia');

  // 1. « Otra provincia »: mensaje bajo el campo, sin promesa; el envío sigue siendo posible.
  var avisoProvincia = null;
  if (provincia) {
    avisoProvincia = region('provinciaAviso');
    provincia.parentNode.insertBefore(avisoProvincia, provincia.nextSibling);
    provincia.setAttribute('aria-describedby', 'provinciaAviso');
  }
  function actualizarProvincia() {
    if (!avisoProvincia) return;
    if (provincia.value !== OTRA) { avisoProvincia.textContent = ''; return; }
    if (avisoProvincia.firstChild) return;
    avisoProvincia.appendChild(document.createTextNode('Trabajamos en las 13 provincias de la lista. Puedes enviar tu solicitud igualmente y ver '));
    avisoProvincia.appendChild(enlace('qué te recomendamos si tu vivienda está fuera de nuestra zona', '/blog/aislamiento-espana-provincias-cobertura/#fuera-zona'));
    avisoProvincia.appendChild(document.createTextNode('.'));
  }

  // 2. Bomba de calor (aerotermia o aire-aire) con calefacción eléctrica: no
  //    entra en el CAE. Mismo mensaje que la FAQ « Mi calefacción es eléctrica »;
  //    no impide el envío.
  var avisoCalefaccion = null;
  if (proyecto && calefaccion) {
    avisoCalefaccion = region('calefaccionAviso');
    var fila = calefaccion.closest('.form-row') || calefaccion.closest('.form-group') || calefaccion;
    fila.parentNode.insertBefore(avisoCalefaccion, fila.nextSibling);
  }
  function actualizarCalefaccion() {
    if (!avisoCalefaccion) return;
    var p = proyecto.value;
    var concierne = (p === 'aerotermia' || p === 'aire-aire') && calefaccion.value === 'electrica';
    if (!concierne) { avisoCalefaccion.textContent = ''; return; }
    if (avisoCalefaccion.firstChild) return;
    avisoCalefaccion.appendChild(document.createTextNode('Con calefacción eléctrica (caldera eléctrica, radiadores o acumuladores) no tramitamos la bomba de calor con el sistema CAE. Lo que sí puede reducir tu consumo es '));
    avisoCalefaccion.appendChild(enlace('aislar el desván', '/servicios/aislamiento-desvan/'));
    avisoCalefaccion.appendChild(document.createTextNode(' o '));
    avisoCalefaccion.appendChild(enlace('la cubierta', '/servicios/aislamiento-cubierta-inclinada/'));
    avisoCalefaccion.appendChild(document.createTextNode('. Puedes enviar tu solicitud igualmente.'));
  }

  // 3. Relleno por la URL: lista blanca estricta, sin acentos ni mayúsculas;
  //    nunca se escribe el parámetro tal cual en la página. Dos formatos:
  //    « ?proyecto=…&provincia=…#contacto » y « #contacto?proyecto=…&provincia=… »
  //    (en el fragmento, los buscadores no ven una URL distinta).
  function opcion(select, valor) {
    var n = normalizar(valor);
    if (!n) return null;
    for (var i = 0; i < select.options.length; i++) {
      var o = select.options[i];
      if (o.value && normalizar(o.value) === n) return o;
    }
    return null;
  }
  var FRAGMENTO = /^#contacto\?(.+)$/;
  function rellenar() {
    var q = new URLSearchParams(window.location.search);
    var f = FRAGMENTO.exec(window.location.hash || '');
    if (f) new URLSearchParams(f[1]).forEach(function (v, k) { q.set(k, v); });
    var vProyecto = (q.get('proyecto') || '').slice(0, 40);
    if (vProyecto && proyecto && proyecto.tagName === 'SELECT') {
      var oProyecto = opcion(proyecto, vProyecto);
      if (oProyecto) proyecto.value = oProyecto.value;
    }
    var vProvincia = normalizar((q.get('provincia') || '').slice(0, 40));
    if (vProvincia === 'otra provincia') vProvincia = 'otra';
    var conocida = PROVINCIAS.concat([OTRA]).filter(function (p) { return normalizar(p) === vProvincia; })[0];
    if (conocida && provincia) {
      if (provincia.tagName === 'SELECT') {
        var oProvincia = opcion(provincia, conocida);
        if (oProvincia) provincia.value = oProvincia.value;
      } else {
        provincia.value = conocida;
      }
    }
    return !!f;
  }
  // « #contacto?… » no corresponde a ningún id: el navegador no se desplaza.
  // Se sustituye por « #contacto » (misma entrada del historial), lo que lleva
  // al formulario como un ancla normal.
  function irAlFormulario() {
    if (!document.getElementById('contacto')) return;
    try { window.location.replace('#contacto'); } catch (e) { /* sin importancia */ }
  }
  var enFragmento = false;
  try { enFragmento = rellenar(); } catch (e) { /* URL ilegible: se ignora */ }

  function actualizar() {
    actualizarProvincia();
    actualizarCalefaccion();
  }
  // Enlace « #contacto?… » dentro de la misma página.
  window.addEventListener('hashchange', function () {
    if (!FRAGMENTO.test(window.location.hash || '')) return;
    try { rellenar(); } catch (e) { return; }
    actualizar();
    irAlFormulario();
  });
  if (provincia) provincia.addEventListener('change', actualizarProvincia);
  if (proyecto) proyecto.addEventListener('change', actualizarCalefaccion);
  if (calefaccion) calefaccion.addEventListener('change', actualizarCalefaccion);
  // form.reset() no dispara « change »: se recalculan los avisos tras el reinicio.
  form.addEventListener('reset', function () { setTimeout(actualizar, 0); });
  actualizar();
  if (enFragmento) irAlFormulario();
})();
