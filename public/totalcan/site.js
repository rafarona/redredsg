(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const menu = byId('menu');
  const nav = byId('nav');

  if (menu && nav) {
    const setOpen = open => {
      menu.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('open', open);
    };
    setOpen(false);
    menu.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
    nav.addEventListener('click', event => {
      if (event.target.closest('a[href]')) setOpen(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && nav.classList.contains('open') &&
          !byId('viewer')?.open) {
        setOpen(false);
        menu.focus();
      }
    });
  }

  const photos = Array.from(document.querySelectorAll('a.photo[href]'));
  if (!photos.length) return;

  function carousel(image, counter, previous, next) {
    let index = 0;
    function show(value) {
      index = (value + photos.length) % photos.length;
      const link = photos[index];
      // El carrusel usa la vista ligera. El visor conserva el original de cada enlace.
      const preview = image.closest('picture')?.querySelector('source[type="image/webp"]');
      if (preview) {
        const nextSource = link.querySelector('source[type="image/webp"]')?.srcset || '';
        if (preview.srcset !== nextSource) preview.srcset = nextSource;
      }
      if (image.src !== link.href) image.src = link.href;
      image.alt = link.querySelector('img')?.alt ?? '';
      if (counter) counter.textContent = (index + 1) + ' / ' + photos.length;
    }
    const move = step => show(index + step);
    previous?.addEventListener('click', () => move(-1));
    next?.addEventListener('click', () => move(1));

    let start;
    image.addEventListener('touchstart', event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    image.addEventListener('touchcancel', () => { start = null; });
    image.addEventListener('touchend', event => {
      if (!start) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - start.clientX;
      const dy = end.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
        move(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
    return { show, move };
  }

  const hero = byId('heroPhoto');
  if (hero) carousel(hero, byId('position'), byId('back'), byId('forward')).show(0);

  const viewer = byId('viewer');
  const full = byId('full');
  if (!viewer?.showModal || !full) return;

  const gallery = carousel(full, byId('count'), byId('prev'), byId('next'));
  let opener;
  photos.forEach((link, index) => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      gallery.show(index);
      viewer.showModal();
    });
  });
  byId('close')?.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      gallery.move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  // Escape cierra el diálogo de forma nativa.
  viewer.addEventListener('close', () => {
    opener?.focus({ preventScroll: true });
    opener = null;
  });
})();
