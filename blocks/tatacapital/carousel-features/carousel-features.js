import { createOptimizedPicture } from '../../../scripts/aem.js';
import { moveInstrumentation } from '../../../scripts/scripts.js';

/*
 * Carousel Features
 * Multi-item slider: one row per feature card. Cells: icon image, text (H3 + description).
 * Visible items per breakpoint are set in CSS; arrows step one card, one dot per start position.
 */

const BLOCK = 'carousel-features';

function initSlider(block, track) {
  const viewport = document.createElement('div');
  viewport.className = `${BLOCK}-viewport`;
  track.parentNode.insertBefore(viewport, track);
  viewport.append(track);

  const prev = document.createElement('button');
  prev.type = 'button';
  prev.className = `${BLOCK}-prev`;
  prev.setAttribute('aria-label', 'Previous');
  const next = document.createElement('button');
  next.type = 'button';
  next.className = `${BLOCK}-next`;
  next.setAttribute('aria-label', 'Next');
  const dots = document.createElement('ol');
  dots.className = `${BLOCK}-dots`;

  const controls = document.createElement('div');
  controls.className = `${BLOCK}-controls`;
  controls.append(prev, dots, next);
  block.append(controls);

  const items = [...track.children];
  // Source (slick, slidesToScroll: 1) steps one card at a time: one dot per start position.
  const step = () => (items[1] ? items[1].offsetLeft - items[0].offsetLeft : track.clientWidth);
  const perPage = () => {
    const first = items[0];
    if (!first || !first.offsetWidth) return 1;
    const cs = getComputedStyle(track);
    const inner = track.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    return Math.max(1, Math.round((inner + (step() - first.offsetWidth)) / step()));
  };
  const pageCount = () => Math.max(1, items.length - perPage() + 1);
  const currentPage = () => {
    const max = track.scrollWidth - track.clientWidth;
    if (max > 0 && track.scrollLeft >= max - 2) return pageCount() - 1;
    return Math.round(track.scrollLeft / Math.max(1, step()));
  };
  const goTo = (page) => {
    const p = Math.min(Math.max(page, 0), pageCount() - 1);
    const item = items[p];
    if (item) track.scrollTo({ left: item.offsetLeft - items[0].offsetLeft, behavior: 'smooth' });
  };

  const update = () => {
    const page = currentPage();
    [...dots.children].forEach((dot, i) => {
      dot.querySelector('button').setAttribute('aria-current', i === page ? 'true' : 'false');
    });
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    controls.hidden = pageCount() < 2;
  };

  const renderDots = () => {
    dots.textContent = '';
    for (let i = 0; i < pageCount(); i += 1) {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', `Go to page ${i + 1}`);
      btn.addEventListener('click', () => goTo(i));
      li.append(btn);
      dots.append(li);
    }
    update();
  };

  prev.addEventListener('click', () => goTo(currentPage() - 1));
  next.addEventListener('click', () => goTo(currentPage() + 1));
  let ticking = false;
  track.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      update();
      ticking = false;
    });
  }, { passive: true });
  new ResizeObserver(renderDots).observe(track);
  renderDots();
}

export default function decorate(block) {
  const track = document.createElement('ul');
  track.className = `${BLOCK}-track`;

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = `${BLOCK}-item`;
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((cell) => {
      // first cell = round icon badge (empty when the source icon was an icon-font glyph)
      if (!cell.textContent.trim() && (cell.querySelector('picture') || cell === li.firstElementChild)) {
        cell.className = `${BLOCK}-item-image`;
      } else if (!cell.textContent.trim() && !cell.children.length) cell.remove();
      else cell.className = `${BLOCK}-item-body`;
    });
    track.append(li);
  });

  track.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const pic = createOptimizedPicture(img.src, img.alt, false, [{ width: '200' }]);
    moveInstrumentation(img, pic.querySelector('img'));
    img.closest('picture').replaceWith(pic);
  });

  block.textContent = '';
  block.append(track);
  initSlider(block, track);
}
