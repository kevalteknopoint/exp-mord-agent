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

function isLinkOnly(p) {
  const links = [...p.querySelectorAll('a[href]')];
  return links.length > 0
    && p.textContent.trim() === links.map((a) => a.textContent).join('').trim();
}

function updateActiveSlide(slide) {
  const block = slide.closest('.carousel-product');
  const slideIndex = parseInt(slide.dataset.slideIndex, 10);
  block.dataset.activeSlide = slideIndex;

  block.querySelectorAll('.carousel-product-slide').forEach((aSlide, idx) => {
    aSlide.setAttribute('aria-hidden', idx !== slideIndex);
    aSlide.querySelectorAll('a').forEach((link) => {
      if (idx !== slideIndex) link.setAttribute('tabindex', '-1');
      else link.removeAttribute('tabindex');
    });
  });

  block.querySelectorAll('.carousel-product-indicator button').forEach((button, idx) => {
    if (idx !== slideIndex) button.removeAttribute('disabled');
    else button.setAttribute('disabled', 'true');
  });

  // the source slider does not loop: the arrows are disabled at either end
  const lastIndex = block.querySelectorAll('.carousel-product-slide').length - 1;
  const prev = block.querySelector('.carousel-product-prev');
  const next = block.querySelector('.carousel-product-next');
  if (prev) prev.disabled = slideIndex === 0;
  if (next) next.disabled = slideIndex === lastIndex;
}

function showSlide(block, slideIndex = 0, behavior = 'smooth') {
  const slides = block.querySelectorAll('.carousel-product-slide');
  const realSlideIndex = Math.max(0, Math.min(slideIndex, slides.length - 1));
  const activeSlide = slides[realSlideIndex];

  activeSlide.querySelectorAll('a').forEach((link) => link.removeAttribute('tabindex'));
  block.querySelector('.carousel-product-slides').scrollTo({ top: 0, left: activeSlide.offsetLeft, behavior });
  // update arrows/dots right away instead of waiting for the intersection observer
  updateActiveSlide(activeSlide);
}

function bindEvents(block) {
  block.querySelectorAll('.carousel-product-indicator button').forEach((button) => {
    button.addEventListener('click', (e) => {
      const indicator = e.currentTarget.parentElement;
      showSlide(block, parseInt(indicator.dataset.targetSlide, 10));
    });
  });

  block.querySelector('.carousel-product-prev').addEventListener('click', () => {
    showSlide(block, parseInt(block.dataset.activeSlide || 0, 10) - 1);
  });
  block.querySelector('.carousel-product-next').addEventListener('click', () => {
    showSlide(block, parseInt(block.dataset.activeSlide || 0, 10) + 1);
  });

  const slideObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) updateActiveSlide(entry.target);
    });
  }, { threshold: 0.5 });
  block.querySelectorAll('.carousel-product-slide').forEach((slide) => slideObserver.observe(slide));
}

function decorateContent(content) {
  const heading = content.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) {
    // paragraphs before the plan name: eyebrow ("PRODUCTS") then tag ("Tax Saving")
    const before = [];
    let prev = heading.previousElementSibling;
    while (prev) {
      if (prev.tagName === 'P') before.unshift(prev);
      prev = prev.previousElementSibling;
    }
    before.forEach((p, idx) => {
      p.classList.add(idx === before.length - 1 && before.length > 1
        ? 'carousel-product-tag'
        : 'carousel-product-eyebrow');
    });
  }
  content.querySelectorAll(':scope > ul').forEach((ul) => ul.classList.add('carousel-product-benefits'));
  const ctas = [...content.querySelectorAll(':scope > p')].filter(isLinkOnly);
  ctas.forEach((p) => p.classList.add('carousel-product-cta'));
  if (ctas.length > 1) {
    const group = document.createElement('div');
    group.className = 'carousel-product-ctas';
    ctas[0].before(group);
    group.append(...ctas);
  }
}

function createSlide(row, slideIndex, id) {
  const slide = document.createElement('li');
  slide.dataset.slideIndex = slideIndex;
  slide.id = `carousel-product-${id}-slide-${slideIndex}`;
  slide.className = 'carousel-product-slide';

  row.querySelectorAll(':scope > div').forEach((column, colIdx) => {
    column.className = `carousel-product-slide-${colIdx === 0 ? 'image' : 'content'}`;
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
  block.id = `carousel-product-${id}`;
  const rows = [...block.querySelectorAll(':scope > div')];
  const isSingleSlide = rows.length < 2;
  const placeholders = await fetchPlaceholders();

  block.setAttribute('role', 'region');
  const { carousel: roleLabel } = placeholders;
  block.setAttribute('aria-roledescription', roleLabel || 'Carousel');

  const container = document.createElement('div');
  container.className = 'carousel-product-slides-container';

  const slidesWrapper = document.createElement('ul');
  slidesWrapper.className = 'carousel-product-slides';

  let indicators;
  let controls;
  if (!isSingleSlide) {
    const nav = document.createElement('nav');
    nav.className = 'carousel-product-controls';
    nav.setAttribute('aria-label', placeholders.carouselSlideControls || 'Carousel Slide Controls');
    indicators = document.createElement('ol');
    indicators.className = 'carousel-product-indicators';
    nav.append(indicators);
    controls = nav;

    const navButtons = document.createElement('div');
    navButtons.className = 'carousel-product-navigation';
    navButtons.innerHTML = `
      <button type="button" class="carousel-product-prev" aria-label="${placeholders.previousSlide || 'Previous Slide'}"></button>
      <button type="button" class="carousel-product-next" aria-label="${placeholders.nextSlide || 'Next Slide'}"></button>
    `;
    container.append(navButtons);
  }

  rows.forEach((row, idx) => {
    const slide = createSlide(row, idx, id);
    moveInstrumentation(row, slide);
    slidesWrapper.append(slide);
    if (indicators) {
      const indicator = document.createElement('li');
      indicator.className = 'carousel-product-indicator';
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
  if (!isSingleSlide) {
    bindEvents(block);
    updateActiveSlide(slidesWrapper.firstElementChild);
  }
}
