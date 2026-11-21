import { createOptimizedPicture } from '../../../scripts/aem.js';
import { moveInstrumentation } from '../../../scripts/scripts.js';

/*
 * Cards City Slider
 * Multi-item slider of city cards: one row per card. Cells: landmark icon image,
 * text holding a link ("Personal Loan in <City>"). The whole card is clickable.
 *
 * Behaviour mirrors the source slick config: slides-per-view comes from the CSS
 * custom property --slides-visible (1 / 2 / 3), the slider steps one card at a
 * time, shows one dot per card, autoplays every 3s (paused on hover/focus) and
 * loops infinitely from 768px up (arrows shown); below 768px it is a finite,
 * swipeable single-card slider with a peek of the next card and no arrows.
 */

const BLOCK = 'cards-city-slider';
const AUTOPLAY_MS = 3000;
const CLONES = 3;
const INFINITE_MQ = window.matchMedia('(width >= 768px)');
const REDUCED_MOTION_MQ = window.matchMedia('(prefers-reduced-motion: reduce)');

function initSlider(block, track) {
  const items = [...track.children];
  const count = items.length;

  const viewport = document.createElement('div');
  viewport.className = `${BLOCK}-viewport`;
  track.parentNode.insertBefore(viewport, track);
  viewport.append(track);

  // clones on both ends for the infinite (>= 768px) mode; hidden by CSS below 768px
  const makeClone = (item) => {
    const clone = item.cloneNode(true);
    clone.classList.add(`${BLOCK}-clone`);
    clone.setAttribute('aria-hidden', 'true');
    clone.inert = true;
    return clone;
  };
  const clones = Math.min(CLONES, count);
  items.slice(-clones).reverse().forEach((item) => track.prepend(makeClone(item)));
  items.slice(0, clones).forEach((item) => track.append(makeClone(item)));

  const prev = document.createElement('button');
  prev.type = 'button';
  prev.className = `${BLOCK}-prev`;
  prev.setAttribute('aria-label', 'Previous');
  const next = document.createElement('button');
  next.type = 'button';
  next.className = `${BLOCK}-next`;
  next.setAttribute('aria-label', 'Next');
  block.append(prev, next);

  const dots = document.createElement('ol');
  dots.className = `${BLOCK}-dots`;
  items.forEach((item, i) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.index = i;
    btn.setAttribute('aria-label', `Go to slide ${i + 1}`);
    li.append(btn);
    dots.append(li);
  });
  block.append(dots);

  let index = 0;
  let direction = 1;
  const infinite = () => INFINITE_MQ.matches;
  const perView = () => {
    const v = parseFloat(getComputedStyle(block).getPropertyValue('--slides-visible'));
    return Number.isFinite(v) && v > 0 ? Math.round(v) : 1;
  };
  const maxIndex = () => (infinite() ? count - 1 : Math.max(0, count - perView()));
  const slideWidth = () => items[0].offsetWidth;

  const position = (i, animate) => {
    const offset = infinite() ? clones : 0;
    track.classList.toggle('is-animating', animate);
    track.style.transform = `translate3d(${-(i + offset) * slideWidth()}px, 0, 0)`;
  };

  const update = () => {
    const visible = perView();
    items.forEach((item, i) => {
      const shown = i >= index && i < index + visible;
      item.setAttribute('aria-hidden', shown ? 'false' : 'true');
      item.querySelectorAll('a').forEach((a) => { a.tabIndex = shown ? 0 : -1; });
    });
    [...dots.querySelectorAll('button')].forEach((dot, i) => {
      dot.setAttribute('aria-current', i === index ? 'true' : 'false');
    });
    prev.disabled = !infinite() && index <= 0;
    next.disabled = !infinite() && index >= maxIndex();
  };

  const goTo = (target, animate = true) => {
    const animated = animate && !REDUCED_MOTION_MQ.matches;
    if (infinite()) {
      // move onto the clone first, then jump to the real slide after the transition
      position(target, animated);
      index = ((target % count) + count) % count;
      if (!animated) position(index, false);
    } else {
      index = Math.min(Math.max(target, 0), maxIndex());
      position(index, animated);
    }
    update();
  };

  track.addEventListener('transitionend', (e) => {
    if (e.target !== track) return;
    track.classList.remove('is-animating');
    if (infinite()) position(index, false);
  });

  prev.addEventListener('click', () => goTo(index - 1));
  next.addEventListener('click', () => goTo(index + 1));
  dots.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-index]');
    if (btn) goTo(Number(btn.dataset.index));
  });

  // swipe / drag
  let startX = null;
  let deltaX = 0;
  viewport.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    startX = e.clientX;
    deltaX = 0;
  });
  viewport.addEventListener('pointermove', (e) => {
    if (startX === null) return;
    deltaX = e.clientX - startX;
    if (Math.abs(deltaX) < 5) return;
    const offset = infinite() ? clones : 0;
    track.classList.remove('is-animating');
    track.style.transform = `translate3d(${-(index + offset) * slideWidth() + deltaX}px, 0, 0)`;
  });
  const endDrag = () => {
    if (startX === null) return;
    startX = null;
    const threshold = slideWidth() / 5;
    if (deltaX <= -threshold) goTo(index + 1);
    else if (deltaX >= threshold) goTo(index - 1);
    else if (deltaX !== 0) position(index, true);
  };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);
  viewport.addEventListener('pointerleave', endDrag);
  viewport.addEventListener('click', (e) => {
    // a drag must not open the card link
    if (Math.abs(deltaX) > 5) {
      e.preventDefault();
      deltaX = 0;
    }
  }, true);

  // autoplay (slick: autoplay, pauseOnHover, pauseOnFocus; finite mode ping-pongs)
  let timer = null;
  let hovered = false;
  let focused = false;
  const tick = () => {
    if (infinite()) {
      goTo(index + 1);
      return;
    }
    if (direction === 1) {
      if (index + 1 >= maxIndex()) direction = -1;
      goTo(index + 1);
    } else {
      if (index - 1 <= 0) direction = 1;
      goTo(index - 1);
    }
  };
  const stop = () => {
    clearInterval(timer);
    timer = null;
  };
  const start = () => {
    stop();
    if (REDUCED_MOTION_MQ.matches || hovered || focused || document.hidden || count < 2) return;
    timer = setInterval(tick, AUTOPLAY_MS);
  };
  block.addEventListener('mouseenter', () => { hovered = true; stop(); });
  block.addEventListener('mouseleave', () => { hovered = false; start(); });
  block.addEventListener('focusin', () => { focused = true; stop(); });
  block.addEventListener('focusout', (e) => {
    if (block.contains(e.relatedTarget)) return;
    focused = false;
    start();
  });
  document.addEventListener('visibilitychange', start);

  const relayout = () => {
    index = Math.min(index, maxIndex());
    position(index, false);
    update();
  };
  INFINITE_MQ.addEventListener('change', relayout);
  new ResizeObserver(relayout).observe(viewport);
  relayout();
  start();
}

export default function decorate(block) {
  const track = document.createElement('ul');
  track.className = `${BLOCK}-track`;

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = `${BLOCK}-item`;
    moveInstrumentation(row, li);
    const card = document.createElement('div');
    card.className = `${BLOCK}-card`;
    while (row.firstElementChild) card.append(row.firstElementChild);
    [...card.children].forEach((cell) => {
      if (cell.querySelector('picture, img') && !cell.textContent.trim()) cell.className = `${BLOCK}-item-image`;
      else if (!cell.textContent.trim() && !cell.children.length) cell.remove();
      else cell.className = `${BLOCK}-item-body`;
    });
    const link = card.querySelector('a');
    if (link) {
      card.classList.add(`${BLOCK}-card-linked`);
      link.classList.remove('button');
      link.closest('.button-container')?.classList.remove('button-container');
    }
    li.append(card);
    track.append(li);
  });

  track.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const pic = createOptimizedPicture(img.src, img.alt, false, [{ width: '160' }]);
    moveInstrumentation(img, pic.querySelector('img'));
    img.closest('picture').replaceWith(pic);
  });

  block.textContent = '';
  block.append(track);
  if (track.children.length) initSlider(block, track);
}
