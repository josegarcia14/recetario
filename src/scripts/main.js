// =============================================================
//  Sabores de Casa - site behaviour
//  External dependency: GLightbox (npm), dynamically imported on
//  detail pages only so non-gallery pages stay lightweight.
//  Own interactivity: accessible nav toggle, current-page marker,
//  recipe category filter, and lite YouTube click-to-load facade.
// =============================================================

// ---- Accessible mobile navigation toggle ----
const initNavToggle = () => {
  const toggle = document.querySelector('[data-nav-toggle]');
  const menu = document.querySelector('#nav-menu');
  if (!toggle || !menu) return;

  const closeMenu = () => {
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  };

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!isOpen));
    menu.classList.toggle('is-open', !isOpen);
  });

  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMenu();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
};

// ---- Mark the active page in the navigation (not colour-only) ----
const markCurrentPage = () => {
  const current = window.location.pathname.replace(/\/$/, '') || '/';
  document.querySelectorAll('#nav-menu a').forEach((link) => {
    const target = new URL(link.href).pathname.replace(/\/$/, '') || '/';
    if (target === current) link.setAttribute('aria-current', 'page');
  });
};

// ---- Recipe category filter (category page only) ----
const initFilter = () => {
  const filter = document.querySelector('[data-filter]');
  const cards = Array.from(document.querySelectorAll('[data-category]'));
  const status = document.querySelector('[data-filter-status]');
  if (!filter || cards.length === 0) return;

  filter.addEventListener('click', (event) => {
    const button = event.target.closest('.filter__btn');
    if (!button) return;

    const selected = button.dataset.value;

    filter.querySelectorAll('.filter__btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn === button));
    });

    let visible = 0;
    cards.forEach((card) => {
      const match = selected === 'all' || card.dataset.category === selected;
      card.hidden = !match;
      if (match) visible += 1;
    });

    if (status) {
      const plural = visible === 1 ? '' : 's';
      status.textContent = `${visible} receta${plural} mostrada${plural}.`;
    }
  });
};

// ---- GLightbox for the detail-page image gallery (dynamic lazy import) ----
// Loaded asynchronously only on pages that actually contain a gallery.
const initLightbox = async () => {
  const links = document.querySelectorAll('a.glightbox');
  if (links.length === 0) return;

  links.forEach((link) => {
    const img = link.querySelector('img');
    if (img && !link.getAttribute('href')) {
      link.setAttribute('href', img.currentSrc || img.src);
    }
  });

  const [mod] = await Promise.all([
    import('glightbox'),
    import('glightbox/dist/css/glightbox.min.css'),
  ]);
  const GLightbox = typeof mod === 'function' ? mod : mod.default;

  GLightbox({
    selector: '.glightbox',
    loop: true,
    moreText: 'Ver más',
    lightboxHTML: `<div id="glightbox-body" class="glightbox-container" tabindex="-1" role="dialog" aria-modal="true" aria-label="Galería de imágenes" aria-hidden="false">
      <div class="gloader visible"></div>
      <div class="goverlay"></div>
      <div class="gcontainer">
        <div id="glightbox-slider" class="gslider"></div>
        <button class="gclose gbtn" aria-label="Cerrar galería" data-taborder="3">{closeSVG}</button>
        <button class="gprev gbtn" aria-label="Imagen anterior" data-taborder="2">{prevSVG}</button>
        <button class="gnext gbtn" aria-label="Imagen siguiente" data-taborder="1">{nextSVG}</button>
      </div>
    </div>`,
  });
};

// ---- Lite YouTube embed facade (click-to-load) ----
// Defers third-party YouTube iframe, scripts, fonts and cookies until click.
const initLiteYouTube = () => {
  document.querySelectorAll('.video-lite').forEach((wrapper) => {
    const button = wrapper.querySelector('.video-lite__btn');
    if (!button) return;

    button.addEventListener(
      'click',
      () => {
        const videoId = wrapper.dataset.videoId;
        const title = wrapper.dataset.videoTitle || 'Vídeo de la receta';
        if (!videoId) return;

        const iframe = document.createElement('iframe');
        iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;
        iframe.title = title;
        iframe.allow =
          'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        iframe.allowFullscreen = true;

        wrapper.replaceChildren(iframe);
        wrapper.classList.add('is-playing');
        iframe.focus();
      },
      { once: true }
    );
  });
};

document.addEventListener('DOMContentLoaded', () => {
  initNavToggle();
  markCurrentPage();
  initFilter();
  initLightbox();
  initLiteYouTube();
});
