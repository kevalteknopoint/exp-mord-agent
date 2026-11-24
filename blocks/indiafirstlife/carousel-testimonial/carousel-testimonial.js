import { createOptimizedPicture } from '../../../scripts/aem.js';
import { moveInstrumentation } from '../../../scripts/scripts.js';
import { fetchPlaceholders } from '../../../scripts/placeholders.js';

const STARS = /^[\s★☆]+$/;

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

/* name the authored paragraphs: eyebrow (or star rating) | bold title | quote | bold name | meta */
function decorateContent(content) {
  const paras = [...content.querySelectorAll(':scope > p')];
  const isBold = (p) => p.children.length === 1 && p.firstElementChild.tagName === 'STRONG'
    && p.textContent.trim() === p.firstElementChild.textContent.trim();
  const bold = paras.filter(isBold);
  const title = bold[0];
  const name = bold.length > 1 ? bold[bold.length - 1] : null;
  const titleIdx = paras.indexOf(title);
  const nameIdx = paras.indexOf(name);
  paras.forEach((p, idx) => {
    if (p === title) p.classList.add('carousel-testimonial-title');
    else if (p === name) p.classList.add('carousel-testimonial-name');
    else if (name && idx > nameIdx) p.classList.add('carousel-testimonial-meta');
    else if (title && idx < titleIdx) p.classList.add('carousel-testimonial-eyebrow');
    else p.classList.add('carousel-testimonial-quote');
  });

  // "★ ★ ★ ★ ★" eyebrow: the review look's star rating
  const rating = content.querySelector('.carousel-testimonial-eyebrow');
  if (rating && STARS.test(rating.textContent)) {
    const stars = [...rating.textContent.replace(/\s/g, '')];
    const filled = stars.filter((s) => s === '★').length;
    rating.className = 'carousel-testimonial-rating';
    rating.setAttribute('role', 'img');
    rating.setAttribute('aria-label', `${filled} out of ${stars.length}`);
    rating.replaceChildren(...stars.map((s) => {
      const span = document.createElement('span');
      span.className = s === '★' ? 'carousel-testimonial-star' : 'carousel-testimonial-star carousel-testimonial-star-empty';
      span.textContent = s;
      return span;
    }));
  }
}

function getActiveIndex(block) {
  const slidesWrapper = block.querySelector('.carousel-testimonial-slides');
  const slides = [...slidesWrapper.children];
  const start = slides[0].offsetLeft;
  const { scrollLeft } = slidesWrapper;
  let active = 0;
  slides.forEach((slide, idx) => {
    if (Math.abs(slide.offsetLeft - start - scrollLeft)
      < Math.abs(slides[active].offsetLeft - start - scrollLeft)) active = idx;
  });
  return active;
}

function updateState(block) {
  const slidesWrapper = block.querySelector('.carousel-testimonial-slides');
  if (!slidesWrapper.clientWidth) return;
  const slideIndex = getActiveIndex(block);
  block.dataset.activeSlide = slideIndex;

  // a slide counts as shown when its left half is inside the scrollport
  const viewLeft = slidesWrapper.getBoundingClientRect().left;
  const viewRight = viewLeft + slidesWrapper.clientWidth;
  block.querySelectorAll('.carousel-testimonial-slide').forEach((slide) => {
    const r = slide.getBoundingClientRect();
    const shown = r.right > viewLeft + 2 && r.left + r.width / 2 <= viewRight;
    slide.setAttribute('aria-hidden', !shown);
    slide.querySelectorAll('a').forEach((link) => {
      if (!shown) link.setAttribute('tabindex', '-1');
      else link.removeAttribute('tabindex');
    });
  });

  block.querySelectorAll('.carousel-testimonial-indicator button').forEach((button, idx) => {
    if (idx !== slideIndex) button.removeAttribute('disabled');
    else button.setAttribute('disabled', 'true');
  });

  // the source slider is not infinite: each arrow is disabled at its end
  const maxScroll = slidesWrapper.scrollWidth - slidesWrapper.clientWidth;
  block.querySelector('.carousel-testimonial-prev')
    .setAttribute('aria-disabled', slidesWrapper.scrollLeft <= 1);
  block.querySelector('.carousel-testimonial-next')
    .setAttribute('aria-disabled', slidesWrapper.scrollLeft >= maxScroll - 1);
}

function showSlide(block, slideIndex = 0, behavior = 'smooth') {
  const slidesWrapper = block.querySelector('.carousel-testimonial-slides');
  const slides = [...slidesWrapper.children];
  const target = slides[Math.max(0, Math.min(slideIndex, slides.length - 1))];
  slidesWrapper.scrollTo({ top: 0, left: target.offsetLeft - slides[0].offsetLeft, behavior });
}

function bindEvents(block) {
  block.querySelector('.carousel-testimonial-indicators').addEventListener('click', (e) => {
    const indicator = e.target.closest('.carousel-testimonial-indicator');
    if (indicator) showSlide(block, parseInt(indicator.dataset.targetSlide, 10));
  });

  block.querySelector('.carousel-testimonial-navigation').addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button || button.getAttribute('aria-disabled') === 'true') return;
    const step = button.classList.contains('carousel-testimonial-prev') ? -1 : 1;
    showSlide(block, getActiveIndex(block) + step);
  });

  const slidesWrapper = block.querySelector('.carousel-testimonial-slides');
  let ticking = false;
  const onChange = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      updateState(block);
    });
  };
  slidesWrapper.addEventListener('scroll', onChange, { passive: true });
  // also covers the first layout (body is hidden until the page "appears") and breakpoints
  new ResizeObserver(onChange).observe(slidesWrapper);
}

function createSlide(row, slideIndex, id) {
  const slide = document.createElement('li');
  slide.dataset.slideIndex = slideIndex;
  slide.id = `carousel-testimonial-${id}-slide-${slideIndex}`;
  slide.className = 'carousel-testimonial-slide';

  row.querySelectorAll(':scope > div').forEach((column, colIdx) => {
    column.className = `carousel-testimonial-slide-${colIdx === 0 ? 'image' : 'content'}`;
    slide.append(column);
  });

  const content = slide.querySelector('.carousel-testimonial-slide-content');
  if (content) decorateContent(content);

  const heading = slide.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading && heading.id) slide.setAttribute('aria-labelledby', heading.id);
  return slide;
}

let instanceId = 0;
export default async function decorate(block) {
  instanceId += 1;
  const id = instanceId;
  block.id = `carousel-testimonial-${id}`;
  const rows = [...block.querySelectorAll(':scope > div')];
  const isSingleSlide = rows.length < 2;
  const placeholders = await fetchPlaceholders();

  // two source looks, told apart by the authored content: portrait + quote slides (home
  // "real life stories") or text-only review cards with a star rating (product pages)
  block.dataset.look = rows.some((row) => row.querySelector(':scope > div:first-child img'))
    ? 'portrait' : 'review';

  block.setAttribute('role', 'region');
  const { carousel: roleLabel } = placeholders;
  block.setAttribute('aria-roledescription', roleLabel || 'Carousel');

  const container = document.createElement('div');
  container.className = 'carousel-testimonial-slides-container';

  const slidesWrapper = document.createElement('ul');
  slidesWrapper.className = 'carousel-testimonial-slides';

  let indicators;
  let controls;
  if (!isSingleSlide) {
    const nav = document.createElement('nav');
    nav.className = 'carousel-testimonial-controls';
    nav.setAttribute('aria-label', placeholders.carouselSlideControls || 'Carousel Slide Controls');
    indicators = document.createElement('ol');
    indicators.className = 'carousel-testimonial-indicators';
    nav.append(indicators);
    controls = nav;

    const navButtons = document.createElement('div');
    navButtons.className = 'carousel-testimonial-navigation';
    navButtons.innerHTML = `
      <button type="button" class="carousel-testimonial-prev" aria-label="${placeholders.previousSlide || 'Previous Slide'}"></button>
      <button type="button" class="carousel-testimonial-next" aria-label="${placeholders.nextSlide || 'Next Slide'}"></button>
    `;
    container.append(navButtons);
  }

  rows.forEach((row, idx) => {
    const slide = createSlide(row, idx, id);
    moveInstrumentation(row, slide);
    slidesWrapper.append(slide);
    if (indicators) {
      const indicator = document.createElement('li');
      indicator.className = 'carousel-testimonial-indicator';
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
  if (!isSingleSlide) bindEvents(block);
}
