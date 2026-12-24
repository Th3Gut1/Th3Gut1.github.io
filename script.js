/* =========================================================
   Regalo Tota · Un regalo entre estrellas
   Interacciones: cabecera, animaciones, parallax, visor y descargas
   ========================================================= */

(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Año del pie de página ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Cabecera con fondo al hacer scroll ---------- */
  const header = document.getElementById('siteHeader');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Aparición suave de los bloques ---------- */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (revealEls.length) {
    if ('IntersectionObserver' in window && !reduceMotion) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

      revealEls.forEach((el) => observer.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    }
  }

  /* ---------- Parallax suave en la portada ---------- */
  const stage = document.getElementById('heroStage');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (stage && finePointer && !reduceMotion) {
    let rafId = null;
    let targetX = 0, targetY = 0;
    let currentX = 0, currentY = 0;

    const render = () => {
      currentX += (targetX - currentX) * 0.11;
      currentY += (targetY - currentY) * 0.11;
      stage.style.setProperty('--px', currentX.toFixed(4));
      stage.style.setProperty('--py', currentY.toFixed(4));

      if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
        rafId = requestAnimationFrame(render);
      } else {
        rafId = null;
      }
    };

    const kick = () => {
      if (!rafId) rafId = requestAnimationFrame(render);
    };

    stage.addEventListener('pointermove', (event) => {
      const rect = stage.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      targetX = Math.max(-1, Math.min(1, x));
      targetY = Math.max(-1, Math.min(1, y));
      kick();
    });

    stage.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      kick();
    });
  }

  /* ---------- Aviso tipo toast ---------- */
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toastText');
  let toastTimer = null;

  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2800);
  }

  /* ---------- Ilustraciones para el visor ampliado ---------- */
  const ARTWORKS = {
    full: {
      src: 'assets/ilustracion-completa.png',
      file: 'ilustracion-completa.png',
      title: 'La ilustración completa',
      button: 'Descargar ilustración',
      chip: 'PNG · Fondo incluido',
      desc: 'La escena entera: Sasho, el gato dorado, y Princesa, la gatita blanca, abrazados entre ramas, hojas verdes y estrellas.',
      specs: ['2000 × 2000 px', '4,43 MB', 'Máxima calidad'],
      alt: 'Ilustración completa de Sasho, un gato dorado, y Princesa, una gatita blanca, entre ramas, hojas y estrellas.',
      classes: ['lightbox--full']
    },
    gato: {
      src: 'assets/gato-dorado.png',
      file: 'gato-dorado.png',
      title: 'Sasho',
      button: 'Descargar PNG',
      chip: 'PNG transparente',
      desc: 'Sasho, el gatito de pelaje dorado, recortado con fondo transparente y con todo el detalle original.',
      specs: ['2000 × 2000 px', '1,49 MB', 'Fondo transparente'],
      alt: 'Sasho, gato de pelaje dorado y esponjoso, recostado y sonriente, con una gran cola rizada.',
      classes: ['lightbox--transparent', 'lightbox--gato']
    },
    gata: {
      src: 'assets/gatita-blanca.png',
      file: 'gatita-blanca.png',
      title: 'Princesa',
      button: 'Descargar PNG',
      chip: 'PNG transparente',
      desc: 'Princesa, la gatita de pelaje blanco, recortada con fondo transparente y con todo el detalle original.',
      specs: ['2000 × 2000 px', '1,18 MB', 'Fondo transparente'],
      alt: 'Princesa, gatita de pelaje blanco y esponjoso, sentada y sonriente, con una gran cola rizada.',
      classes: ['lightbox--transparent', 'lightbox--gata']
    },
    seis: {
      src: 'assets/seis-gatitos.png',
      file: 'seis-gatitos.png',
      title: 'Los seis gatitos',
      button: 'Descargar PNG',
      chip: 'PNG · Fondo incluido',
      desc: '¡OPPS! No llegó a tiempo, pero aquí está: los seis gatitos —uno blanco y cinco dorados— asomados entre ramas, hojas verdes y estrellas.',
      specs: ['2000 × 2000 px', '4,32 MB', 'Máxima calidad'],
      alt: 'Ilustración de seis gatitos, uno blanco y cinco dorados, asomados entre ramas, hojas verdes y estrellas.',
      classes: ['lightbox--full']
    }
  };

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxChip = document.getElementById('lightboxChip');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const lightboxSpecs = document.getElementById('lightboxSpecs');
  const lightboxDownload = document.getElementById('lightboxDownload');
  const lightboxDownloadLabel = document.getElementById('lightboxDownloadLabel');
  const lightboxCloseBtn = lightbox ? lightbox.querySelector('[data-close]') : null;
  const allLightboxClasses = ['lightbox--full', 'lightbox--transparent', 'lightbox--gato', 'lightbox--gata'];

  let lastTrigger = null;

  function openLightbox(key, trigger) {
    const item = ARTWORKS[key];
    if (!lightbox || !item) return;

    lastTrigger = trigger || null;

    allLightboxClasses.forEach((cls) => lightbox.classList.remove(cls));
    item.classes.forEach((cls) => lightbox.classList.add(cls));

    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxChip.textContent = item.chip;
    lightboxTitle.textContent = item.title;
    lightboxDesc.textContent = item.desc;

    lightboxSpecs.innerHTML = '';
    item.specs.forEach((spec) => {
      const li = document.createElement('li');
      li.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>';
      li.appendChild(document.createTextNode(' ' + spec));
      lightboxSpecs.appendChild(li);
    });

    lightboxDownload.href = item.src;
    lightboxDownload.setAttribute('download', item.file);
    lightboxDownload.dataset.file = item.file;
    lightboxDownload.dataset.download = item.title;
    lightboxDownloadLabel.textContent = item.button;

    if (typeof lightbox.showModal === 'function') {
      lightbox.showModal();
    } else {
      lightbox.setAttribute('open', '');
    }
    document.body.classList.add('modal-open');
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.hasAttribute('open')) return;
    if (typeof lightbox.close === 'function') {
      lightbox.close();
    } else {
      lightbox.removeAttribute('open');
      document.body.classList.remove('modal-open');
      if (lastTrigger) lastTrigger.focus();
    }
  }

  if (lightbox) {
    document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
      trigger.addEventListener('click', () => openLightbox(trigger.dataset.lightbox, trigger));
    });

    if (lightboxCloseBtn) {
      lightboxCloseBtn.addEventListener('click', closeLightbox);
    }

    // Cerrar al pulsar fuera del panel
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    // Sincronizar estado al cerrarse (Esc, botón o fondo)
    lightbox.addEventListener('close', () => {
      document.body.classList.remove('modal-open');
    });

    // Fallback de Escape para navegadores sin <dialog> nativo
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && lightbox.hasAttribute('open')) closeLightbox();
    });

    // Al descargar desde el visor, cerrarlo para que se vea el aviso
    if (lightboxDownload) {
      lightboxDownload.addEventListener('click', () => {
        window.setTimeout(closeLightbox, 160);
      });
    }
  }

  /* ---------- Descargas ----------
     Con la web servida por http(s) (por ejemplo GitHub Pages), los enlaces
     <a download> descargan el PNG original directamente.
     Si el HTML se abre con doble clic (file://), Chrome ignora el atributo
     download entre archivos locales; en ese caso se carga bajo demanda una
     copia en base64 desde assets/offline/ y se descarga como Blob. */
  const IS_FILE_PROTOCOL = window.location.protocol === 'file:';
  const OFFLINE_SCRIPTS = {
    'ilustracion-completa.png': 'assets/offline/ilustracion-completa.js',
    'gato-dorado.png': 'assets/offline/gato-dorado.js',
    'gatita-blanca.png': 'assets/offline/gatita-blanca.js',
    'seis-gatitos.png': 'assets/offline/seis-gatitos.js'
  };
  const offlineLoads = new Map();

  function loadOfflineData(file) {
    const store = window.__REGALO_OFFLINE__ || {};
    if (store[file]) return Promise.resolve(store[file]);

    if (!offlineLoads.has(file)) {
      const promise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = OFFLINE_SCRIPTS[file];
        script.async = true;
        script.onload = () => {
          const loaded = window.__REGALO_OFFLINE__ || {};
          if (loaded[file]) resolve(loaded[file]);
          else reject(new Error('Datos locales no disponibles'));
        };
        script.onerror = () => reject(new Error('No se pudo cargar el respaldo local'));
        document.head.appendChild(script);
      });
      offlineLoads.set(file, promise);
    }
    return offlineLoads.get(file).then((b64) => (window.__REGALO_OFFLINE__ || {})[file] || b64);
  }

  function base64ToBlob(b64) {
    const binary = window.atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: 'image/png' });
  }

  let offlineQueue = Promise.resolve();

  function downloadOffline(file, title) {
    // En cola para que pulsar varios botones seguidos no se pise entre sí
    offlineQueue = offlineQueue.then(async () => {
      try {
        showToast('Preparando «' + title + '»…');
        const b64 = await loadOfflineData(file);
        const url = URL.createObjectURL(base64ToBlob(b64));
        const link = document.createElement('a');
        link.href = url;
        link.download = file;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 60000);
        showToast('Descargando «' + title + '»…');
      } catch (error) {
        showToast('No se pudo preparar la descarga. Inténtalo de nuevo.');
      }
    });
    return offlineQueue;
  }

  /* ---------- Avisos y descarga individual ---------- */
  document.querySelectorAll('a[data-download], #lightboxDownload').forEach((link) => {
    link.addEventListener('click', (event) => {
      const file = link.dataset.file;
      if (IS_FILE_PROTOCOL && file) {
        event.preventDefault();
        downloadOffline(file, link.dataset.download);
      } else {
        showToast('Descargando «' + link.dataset.download + '»…');
      }
    });
  });

  /* ---------- Descargar las cuatro imágenes ---------- */
  const downloadAllBtn = document.getElementById('downloadAll');
  const ALL_FILES = [
    { href: 'assets/ilustracion-completa.png', name: 'ilustracion-completa.png', title: 'La ilustración completa' },
    { href: 'assets/gato-dorado.png', name: 'gato-dorado.png', title: 'Sasho' },
    { href: 'assets/gatita-blanca.png', name: 'gatita-blanca.png', title: 'Princesa' },
    { href: 'assets/seis-gatitos.png', name: 'seis-gatitos.png', title: 'Los seis gatitos' }
  ];

  if (downloadAllBtn) {
    downloadAllBtn.addEventListener('click', () => {
      if (IS_FILE_PROTOCOL) {
        ALL_FILES.forEach((file, index) => {
          window.setTimeout(() => downloadOffline(file.name, file.title), index * 700);
        });
        return;
      }

      showToast('Descargando las 4 imágenes…');
      ALL_FILES.forEach((file, index) => {
        window.setTimeout(() => {
          const link = document.createElement('a');
          link.href = file.href;
          link.download = file.name;
          link.style.display = 'none';
          document.body.appendChild(link);
          link.click();
          link.remove();
        }, index * 420);
      });
    });
  }
})();
