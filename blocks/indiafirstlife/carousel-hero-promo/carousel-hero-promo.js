import { createOptimizedPicture } from '../../../scripts/aem.js';
import { moveInstrumentation } from '../../../scripts/scripts.js';
import { fetchPlaceholders } from '../../../scripts/placeholders.js';

// source slider: fade, 500ms, autoplay every 10s, pauses on hover, no wrap-around
const AUTOPLAY_DELAY = 10000;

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

function showSlide(block, index) {
  const slides = [...block.querySelectorAll('.carousel-hero-promo-slide')];
  const active = Math.max(0, Math.min(index, slides.length - 1));
  block.dataset.activeSlide = active;

  slides.forEach((slide, idx) => {
    const isActive = idx === active;
    slide.classList.toggle('active', isActive);
    slide.setAttribute('aria-hidden', !isActive);
    slide.querySelectorAll('a').forEach((link) => {
      if (isActive) link.removeAttribute('tabindex');
      else link.setAttribute('tabindex', '-1');
    });
  });

  block.querySelectorAll('.carousel-hero-promo-indicator button').forEach((button, idx) => {
    if (idx === active) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  });

  const prev = block.querySelector('.carousel-hero-promo-prev');
  const next = block.querySelector('.carousel-hero-promo-next');
  if (prev) prev.setAttribute('aria-disabled', active === 0);
  if (next) next.setAttribute('aria-disabled', active === slides.length - 1);
}

function bindEvents(block) {
  const count = block.querySelectorAll('.carousel-hero-promo-slide').length;
  const current = () => parseInt(block.dataset.activeSlide || 0, 10);

  block.addEventListener('click', (e) => {
    const indicator = e.target.closest('.carousel-hero-promo-indicator');
    if (indicator) showSlide(block, parseInt(indicator.dataset.targetSlide, 10));
    if (e.target.closest('.carousel-hero-promo-prev')) showSlide(block, current() - 1);
    if (e.target.closest('.carousel-hero-promo-next')) showSlide(block, current() + 1);
  });

  // like slick with infinite: false, autoplay runs to the last slide, then back to the first
  let direction = 1;
  let paused = false;
  setInterval(() => {
    if (paused || document.hidden) return;
    const idx = current();
    if (idx + direction > count - 1 || idx + direction < 0) direction *= -1;
    showSlide(block, idx + direction);
  }, AUTOPLAY_DELAY);
  block.addEventListener('mouseenter', () => { paused = true; });
  block.addEventListener('mouseleave', () => { paused = false; });
  block.addEventListener('focusin', () => { paused = true; });
  block.addEventListener('focusout', () => { paused = false; });
}

function decorateContent(content) {
  const isCta = (p) => p.tagName === 'P' && p.children.length === 1
    && p.querySelector(':scope > a, :scope > strong > a, :scope > em > a')
    && p.textContent.trim() === p.querySelector('a').textContent.trim();
  const children = [...content.children];
  const heading = content.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) heading.classList.add('carousel-hero-promo-title');

  let seenHeading = !heading;
  let description;
  const ctas = [];
  children.forEach((el) => {
    if (el === heading) {
      seenHeading = true;
      return;
    }
    if (el.tagName !== 'P') return;
    if (isCta(el)) ctas.push(el);
    else if (!seenHeading) el.classList.add('carousel-hero-promo-pretitle');
    else if (!description) {
      description = el;
      el.classList.add('carousel-hero-promo-description');
    }
  });

  if (ctas.length) {
    const actions = document.createElement('div');
    actions.className = 'carousel-hero-promo-actions';
    ctas[0].before(actions);
    actions.append(...ctas);
  }
}

function createSlide(row, slideIndex, id) {
  const slide = document.createElement('li');
  slide.dataset.slideIndex = slideIndex;
  slide.id = `carousel-hero-promo-${id}-slide-${slideIndex}`;
  slide.className = 'carousel-hero-promo-slide';

  row.querySelectorAll(':scope > div').forEach((column, colIdx) => {
    column.className = `carousel-hero-promo-slide-${colIdx === 0 ? 'image' : 'content'}`;
    if (colIdx > 0) decorateContent(column);
    slide.append(column);
  });

  const heading = slide.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading && heading.id) slide.setAttribute('aria-labelledby', heading.id);
  return slide;
}

let instanceId = 0;
export default async function decorate(block) {
  instanceId += 1;
  const id = instanceId;
  block.id = `carousel-hero-promo-${id}`;
  const rows = [...block.querySelectorAll(':scope > div')];
  const isSingleSlide = rows.length < 2;
  const placeholders = await fetchPlaceholders();

  block.setAttribute('role', 'region');
  const { carousel: roleLabel } = placeholders;
  block.setAttribute('aria-roledescription', roleLabel || 'Carousel');

  const container = document.createElement('div');
  container.className = 'carousel-hero-promo-slides-container';

  const slidesWrapper = document.createElement('ul');
  slidesWrapper.className = 'carousel-hero-promo-slides';

  let indicators;
  let controls;
  if (!isSingleSlide) {
    const nav = document.createElement('nav');
    nav.className = 'carousel-hero-promo-controls';
    nav.setAttribute('aria-label', placeholders.carouselSlideControls || 'Carousel Slide Controls');
    indicators = document.createElement('ol');
    indicators.className = 'carousel-hero-promo-indicators';
    nav.append(indicators);
    controls = nav;

    const navButtons = document.createElement('div');
    navButtons.className = 'carousel-hero-promo-navigation';
    navButtons.innerHTML = `
      <button type="button" class="carousel-hero-promo-prev" aria-label="${placeholders.previousSlide || 'Previous Slide'}"></button>
      <button type="button" class="carousel-hero-promo-next" aria-label="${placeholders.nextSlide || 'Next Slide'}"></button>
    `;
    container.append(navButtons);
  }

  rows.forEach((row, idx) => {
    const slide = createSlide(row, idx, id);
    moveInstrumentation(row, slide);
    slidesWrapper.append(slide);
    if (indicators) {
      const indicator = document.createElement('li');
      indicator.className = 'carousel-hero-promo-indicator';
      indicator.dataset.targetSlide = idx;
      indicator.innerHTML = `<button type="button" aria-label="${placeholders.showSlide || 'Show Slide'} ${idx + 1} ${placeholders.of || 'of'} ${rows.length}"></button>`;
      indicators.append(indicator);
    }
    row.remove();
  });

  optimizePictures(slidesWrapper);
  container.prepend(slidesWrapper);
  block.replaceChildren(container);
  if (controls) block.append(controls);
  showSlide(block, 0);
  if (!isSingleSlide) bindEvents(block);
}
