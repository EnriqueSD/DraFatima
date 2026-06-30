/* ============================================================
   Dra. Fátima Soriano · Alergología e Inmunología Clínica
   JavaScript principal — interacciones del sitio
   ============================================================ */
(function () {
  'use strict';

  /* ------------------------------------------------------------
     CONFIGURACIÓN
     WhatsApp: formato internacional 52 (México) + 10 dígitos.
     Si los enlaces no abrieran la conversación, prueba con el
     formato alternativo '5216621147090' (con el '1' de México).
     ------------------------------------------------------------ */
  var WHATSAPP_NUMBER = '526621147090';
  var EASE = 'cubic-bezier(.22,.61,.36,1)';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var $  = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------
     1. AÑO ACTUAL EN EL FOOTER
     ------------------------------------------------------------ */
  var yearEl = $('#year');
  if (yearEl) { yearEl.textContent = new Date().getFullYear(); }

  /* ------------------------------------------------------------
     2. HEADER: sombra al hacer scroll
     ------------------------------------------------------------ */
  var header = $('#header');
  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  /* ------------------------------------------------------------
     3. MENÚ MÓVIL
     ------------------------------------------------------------ */
  var navToggle = $('#navToggle');
  var nav = $('#nav');

  function setMenu(open) {
    if (!nav || !navToggle) return;
    nav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.style.overflow = open && window.innerWidth <= 880 ? 'hidden' : '';
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      setMenu(!nav.classList.contains('is-open'));
    });

    // Cerrar al elegir un enlace
    $$('.nav__link, .nav__cta', nav).forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });

    // Cerrar con tecla Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { setMenu(false); }
    });

    // Cerrar al pasar a escritorio
    window.addEventListener('resize', function () {
      if (window.innerWidth > 880) { setMenu(false); }
    });
  }

  /* ------------------------------------------------------------
     4. REVELAR ELEMENTOS AL HACER SCROLL
     ------------------------------------------------------------ */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry, i) {
        if (entry.isIntersecting) {
          // Pequeño escalonado para grupos de tarjetas
          var delay = Math.min(i * 60, 180);
          setTimeout(function () { entry.target.classList.add('is-in'); }, delay);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ------------------------------------------------------------
     5. NAVEGACIÓN ACTIVA (scroll spy)
     ------------------------------------------------------------ */
  var sections = $$('main section[id]');
  var navLinks = $$('.nav__link');
  var linkById = {};
  navLinks.forEach(function (link) {
    var id = link.getAttribute('href').replace('#', '');
    linkById[id] = link;
  });

  if ('IntersectionObserver' in window && sections.length) {
    var spyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (l) { l.classList.remove('is-active'); });
          var active = linkById[entry.target.id];
          if (active) { active.classList.add('is-active'); }
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(function (sec) { spyObserver.observe(sec); });
  }

  /* ------------------------------------------------------------
     6. FAQ — acordeón animado (una abierta a la vez)
     ------------------------------------------------------------ */
  var faqItems = $$('.faq__item');

  function openFaq(item) {
    var answer = $('.faq__answer', item);
    item.setAttribute('open', '');
    if (reduceMotion || !answer.animate) return;
    answer.style.overflow = 'hidden';
    var h = answer.scrollHeight;
    var anim = answer.animate(
      [{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }],
      { duration: 300, easing: EASE }
    );
    anim.onfinish = function () { answer.style.overflow = ''; };
  }

  function closeFaq(item) {
    var answer = $('.faq__answer', item);
    if (reduceMotion || !answer.animate) { item.removeAttribute('open'); return; }
    answer.style.overflow = 'hidden';
    var h = answer.scrollHeight;
    var anim = answer.animate(
      [{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }],
      { duration: 240, easing: EASE }
    );
    anim.onfinish = function () { item.removeAttribute('open'); answer.style.overflow = ''; };
  }

  faqItems.forEach(function (item) {
    var summary = $('summary', item);
    summary.addEventListener('click', function (e) {
      e.preventDefault();
      var isOpen = item.hasAttribute('open');
      faqItems.forEach(function (other) {
        if (other !== item && other.hasAttribute('open')) { closeFaq(other); }
      });
      if (isOpen) { closeFaq(item); } else { openFaq(item); }
    });
  });

  /* ------------------------------------------------------------
     7. BOTÓN "VOLVER ARRIBA"
     ------------------------------------------------------------ */
  var backTop = $('#backTop');
  if (backTop) {
    window.addEventListener('scroll', function () {
      backTop.classList.toggle('is-visible', window.scrollY > 600);
    }, { passive: true });

    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ------------------------------------------------------------
     8. FORMULARIO → WHATSAPP
     ------------------------------------------------------------ */
  var form = $('#waForm');

  function markInvalid(field, invalid) {
    if (field) { field.classList.toggle('is-invalid', invalid); }
  }

  if (form) {
    // Quitar el estado de error al corregir
    $$('input, select, textarea', form).forEach(function (field) {
      field.addEventListener('input', function () { markInvalid(field, false); });
      field.addEventListener('change', function () { markInvalid(field, false); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var nombre   = $('#nombre');
      var telefono = $('#telefono');
      var motivo   = $('#motivo');
      var mensaje  = $('#mensaje');

      var firstInvalid = null;
      [nombre, telefono, motivo].forEach(function (field) {
        var empty = !field.value.trim();
        markInvalid(field, empty);
        if (empty && !firstInvalid) { firstInvalid = field; }
      });

      if (firstInvalid) { firstInvalid.focus(); return; }

      // Construir el mensaje
      var lineas = [
        'Hola Dra. Fátima 👋, me gustaría agendar una cita.',
        '',
        '• Nombre: ' + nombre.value.trim(),
        '• Teléfono: ' + telefono.value.trim(),
        '• Motivo: ' + motivo.value
      ];
      if (mensaje && mensaje.value.trim()) {
        lineas.push('• Mensaje: ' + mensaje.value.trim());
      }

      var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lineas.join('\n'));
      window.open(url, '_blank', 'noopener');
    });
  }

  /* ------------------------------------------------------------
     9. AÑO DE FUNDACIÓN DE ENLACES WA SIN JS (respaldo)
        Los enlaces de WhatsApp ya están en el HTML, por lo que
        funcionan aunque el JS no cargue. Aquí solo unificamos el
        número por si se cambió la constante de arriba.
     ------------------------------------------------------------ */
  // (Opcional) Si prefieres centralizar el número, descomenta:
  // $$('a[href*="wa.me/"]').forEach(function (a) {
  //   a.href = a.href.replace(/wa\.me\/\d+/, 'wa.me/' + WHATSAPP_NUMBER);
  // });

})();
