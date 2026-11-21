import { createOptimizedPicture } from '../../../scripts/aem.js';
import { moveInstrumentation } from '../../../scripts/scripts.js';

/*
 * Carousel Testimonial
 * Multi-item slider of testimonials: one row per testimonial. Cells: optional image
 * (usually empty), text (quote paragraph, "Product | date" paragraph, optional rating
 * paragraph such as "5" or "4.5/5"). Five stars are rendered when no rating is authored.
 */

const BLOCK = 'carousel-testimonial';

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

  viewport.append(prev, next);
  const controls = document.createElement('div');
  controls.className = `${BLOCK}-controls`;
  controls.append(dots);
  block.append(controls);

  const items = [...track.children];
  const perPage = () => {
    const first = items[0];
    if (!first || !first.offsetWidth) return 1;
    return Math.max(1, Math.round(track.clientWidth / first.offsetWidth));
  };
  const pageCount = () => Math.max(1, Math.ceil(items.length / perPage()));
  const currentPage = () => {
    const max = track.scrollWidth - track.clientWidth;
    if (max > 0 && track.scrollLeft >= max - 2) return pageCount() - 1;
    const step = (items[0] ? items[0].offsetWidth : track.clientWidth) * perPage();
    return Math.round(track.scrollLeft / Math.max(1, step));
  };
  const goTo = (page) => {
    const p = Math.min(Math.max(page, 0), pageCount() - 1);
    const item = items[p * perPage()];
    if (item) track.scrollTo({ left: item.offsetLeft - items[0].offsetLeft, behavior: 'smooth' });
  };

  const update = () => {
    const page = currentPage();
    [...dots.children].forEach((dot, i) => {
      dot.querySelector('button').setAttribute('aria-current', i === page ? 'true' : 'false');
    });
    controls.hidden = pageCount() < 2;
    prev.hidden = controls.hidden;
    next.hidden = controls.hidden;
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

  // arrows loop like the source slick slider (infinite)
  prev.addEventListener('click', () => {
    const page = currentPage();
    goTo(page > 0 ? page - 1 : pageCount() - 1);
  });
  next.addEventListener('click', () => {
    const page = currentPage();
    goTo(page < pageCount() - 1 ? page + 1 : 0);
  });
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

const RATING = /^\s*([0-5](?:\.\d)?)\s*(?:\/\s*5)?\s*(?:stars?)?\s*$/i;

function buildStars(body) {
  let rating = 5;
  const ratingPara = [...body.querySelectorAll('p')].find((p) => RATING.test(p.textContent));
  if (ratingPara) {
    rating = parseFloat(ratingPara.textContent.match(RATING)[1]);
    ratingPara.remove();
  }
  const stars = document.createElement('div');
  stars.className = `${BLOCK}-stars`;
  stars.setAttribute('role', 'img');
  stars.setAttribute('aria-label', `Rated ${rating} out of 5`);
  stars.style.setProperty('--rating', rating);
  for (let i = 1; i <= 5; i += 1) {
    const star = document.createElement('span');
    star.className = `${BLOCK}-star${i <= Math.round(rating) ? ' is-filled' : ''}`;
    star.setAttribute('aria-hidden', 'true');
    star.textContent = '\u2605';
    stars.append(star);
  }
  body.append(stars);
}

function markMeta(body) {
  const paras = [...body.querySelectorAll(':scope > p')];
  if (paras.length > 1) {
    paras[0].classList.add(`${BLOCK}-quote`);
    const meta = paras[paras.length - 1];
    meta.classList.add(`${BLOCK}-meta`);
    // "Product | date": emphasise the product label before the first pipe
    const text = meta.firstChild;
    const pipe = text && text.nodeType === Node.TEXT_NODE ? text.textContent.indexOf('|') : -1;
    if (pipe > 0) {
      const product = document.createElement('span');
      product.className = `${BLOCK}-product`;
      product.textContent = text.textContent.slice(0, pipe).trim();
      text.textContent = ` ${text.textContent.slice(pipe)}`;
      meta.prepend(product);
    }
  } else if (paras[0]) {
    paras[0].classList.add(`${BLOCK}-quote`);
  }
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
      if (cell.querySelector('picture') && !cell.textContent.trim()) cell.className = `${BLOCK}-item-image`;
      else if (!cell.textContent.trim() && !cell.children.length) cell.remove();
      else cell.className = `${BLOCK}-item-body`;
    });
    const body = li.querySelector(`.${BLOCK}-item-body`);
    if (body) {
      buildStars(body);
      markMeta(body);
    }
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
