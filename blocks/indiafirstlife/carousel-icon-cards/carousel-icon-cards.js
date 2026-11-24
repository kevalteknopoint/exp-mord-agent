import { createOptimizedPicture } from '../../../scripts/aem.js';
import { moveInstrumentation } from '../../../scripts/scripts.js';
import { fetchPlaceholders } from '../../../scripts/placeholders.js';

function optimizePictures(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    // keep external (not yet uploaded) and SVG images as authored
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });
}

/**
 * The source uses one slider component with several card looks. Pick the look from the
 * authored content shape so every instance keeps its source styling without variants:
 * calculator (name + lone CTA link), tiles (linked name only), steps ("Step N" pretitle),
 * illustrated (bullet list or illustration image), icon (svg icon + text, the default).
 */
function detectLook(cards) {
  const bodies = cards.map((card) => card.querySelector('.carousel-icon-cards-card-body'));
  const has = (selector) => bodies.some((body) => body?.querySelector(selector));
  const every = (selector) => bodies.every((body) => body?.querySelector(selector));
  if (every(':scope > p.button-container')) return 'calculator';
  if (!has(':scope > :is(p, ul, ol)') && every(':scope > :is(h2, h3, h4) a')) return 'tiles';
  if (every(':scope > p:first-child + :is(h2, h3, h4)')) return 'steps';
  const firstImg = cards[0].querySelector('.carousel-icon-cards-card-image img');
  const firstIsIcon = !firstImg || /\.svg(\?|$)/i.test(firstImg.getAttribute('src') || '');
  if (has(':scope > ul') || !firstIsIcon) return 'illustrated';
  return 'icon';
}

export default async function decorate(block) {
  const placeholders = await fetchPlaceholders();
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', placeholders.carousel || 'Carousel');

  const track = document.createElement('ul');
  track.className = 'carousel-icon-cards-track';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'carousel-icon-cards-card';
    moveInstrumentation(row, li);
    [...row.children].forEach((col, idx) => {
      col.className = idx === 0 ? 'carousel-icon-cards-card-image' : 'carousel-icon-cards-card-body';
      li.append(col);
    });
    track.append(li);
  });
  optimizePictures(track);

  const cards = [...track.children];
  if (cards.length) block.dataset.look = detectLook(cards);

  const container = document.createElement('div');
  container.className = 'carousel-icon-cards-container';
  container.append(track);
  block.replaceChildren(container);

  if (cards.length < 2) return;

  // arrows (tablet/desktop) and dots (mobile), as on the source slider
  const nav = document.createElement('div');
  nav.className = 'carousel-icon-cards-navigation';
  nav.innerHTML = `
    <button type="button" class="carousel-icon-cards-prev" aria-label="${placeholders.previousSlide || 'Previous'}"></button>
    <button type="button" class="carousel-icon-cards-next" aria-label="${placeholders.nextSlide || 'Next'}"></button>
  `;
  const prev = nav.querySelector('.carousel-icon-cards-prev');
  const next = nav.querySelector('.carousel-icon-cards-next');

  const dots = document.createElement('div');
  dots.className = 'carousel-icon-cards-dots';
  dots.setAttribute('role', 'tablist');
  cards.forEach((card, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `${i + 1} of ${cards.length}`);
    dot.dataset.index = i;
    dots.append(dot);
  });
  container.append(nav, dots);

  // one card per step, no loop (source: slidesToScroll 1, infinite false)
  const step = () => {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return cards[0].getBoundingClientRect().width + gap;
  };
  const current = () => Math.round(track.scrollLeft / step());
  const goTo = (index) => {
    const i = Math.max(0, Math.min(cards.length - 1, index));
    track.scrollTo({ left: i * step(), behavior: 'smooth' });
  };

  const update = () => {
    const max = track.scrollWidth - track.clientWidth - 1;
    prev.disabled = track.scrollLeft <= 0;
    next.disabled = track.scrollLeft >= max;
    block.classList.toggle('is-static', max <= 0);
    const active = track.scrollLeft >= max ? cards.length - 1 : current();
    [...dots.children].forEach((dot, i) => {
      const on = i === active;
      dot.classList.toggle('active', on);
      dot.setAttribute('aria-selected', on);
    });
  };

  prev.addEventListener('click', () => goTo(current() - 1));
  next.addEventListener('click', () => goTo(current() + 1));
  dots.addEventListener('click', (e) => {
    const dot = e.target.closest('button');
    if (dot) goTo(Number(dot.dataset.index));
  });
  track.addEventListener('scroll', update, { passive: true });
  // the section is hidden until it loads, so re-measure whenever the track gets a size
  new ResizeObserver(update).observe(track);
  update();
}
