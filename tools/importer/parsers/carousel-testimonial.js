/* eslint-disable */
/* global WebImporter */

/**
 * Parser for carousel-testimonial. Base: carousel
 * (xwalk model carousel-testimonial-item: media_image, content_text).
 * Source: https://www.indiafirstlife.com/ — selector: .reallifestories-cmp
 * One row per real slide (.realstories-main-container, slick clones skipped):
 *  [customer portrait | eyebrow p, title p (strong), quote p, name p (strong), place/date p].
 * Decorative images (orange background, quote mark) are skipped.
 * Term page (https://www.indiafirstlife.com/term-insurance-plans) — selector:
 * .cmp-experiencefragment--customer-reviews .customerReviews
 * One row per real review card (.customerReviews-wrapper .card, clones skipped):
 *  [no portrait on the source -> empty image cell | eyebrow p (star rating, e.g. "★ ★ ★ ★ ★"),
 *   title p (strong, h3.card__title), quote p(s), name p (strong), location p].
 * The "Customer Reviews" heading (.customerReviews-title) becomes an H2 before the block
 * (default content); the feedback modal (.overlay) is not imported.
 */
const BASE_URL = 'https://www.indiafirstlife.com/';

function resolveImg(img, base) {
  if (!img) return null;
  let src = img.getAttribute('src');
  if (!src || src.startsWith('data:')) {
    src = img.getAttribute('data-src') || '';
    if (!src) {
      const source = img.closest('picture') && img.closest('picture').querySelector('source[srcset], source[data-srcset]');
      if (source) src = (source.getAttribute('srcset') || source.getAttribute('data-srcset')).split(',')[0].trim().split(/\s+/)[0];
    }
    if (!src) return null;
    try { src = new URL(src, base).href; } catch (e) { /* keep as is */ }
    img.setAttribute('src', src);
  }
  return img;
}

function fieldCell(document, field, nodes) {
  const list = nodes.filter(Boolean);
  if (!list.length) return '';
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${field} `));
  list.forEach((n) => frag.appendChild(n));
  return frag;
}

function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

function para(document, el, bold) {
  if (!el || !clean(el.textContent)) return [];
  const sources = el.tagName === 'P' ? [el] : Array.from(el.querySelectorAll(':scope > p'));
  const list = sources.length ? sources : [el];
  return list.filter((s) => clean(s.textContent)).map((s) => {
    const p = document.createElement('p');
    if (bold) {
      const strong = document.createElement('strong');
      strong.textContent = clean(s.textContent);
      p.appendChild(strong);
    } else {
      p.textContent = clean(s.textContent);
    }
    return p;
  });
}

function parseReviewCards(element, document) {
  const cards = Array.from(element.querySelectorAll('.customerReviews-wrapper .card, .card'))
    .filter((c, i, arr) => arr.indexOf(c) === i && !c.closest('.slick-cloned') && !c.closest('.overlay'));
  const cells = [];
  cards.forEach((card) => {
    const textNodes = [];
    const stars = card.querySelectorAll('.card__rating .star').length;
    if (stars) {
      const p = document.createElement('p');
      p.textContent = Array(stars).fill('★').join(' ');
      textNodes.push(p);
    }
    textNodes.push(...para(document, card.querySelector('.card__title'), true));
    textNodes.push(...para(document, card.querySelector('.card__testimonial'), false));
    textNodes.push(...para(document, card.querySelector('.card__author-name'), true));
    textNodes.push(...para(document, card.querySelector('.card__author-location'), false));
    cells.push(['', fieldCell(document, 'content_text', textNodes)]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-testimonial', cells });
  const out = [];
  const heading = element.querySelector('.customerReviews-title');
  if (heading && clean(heading.textContent)) {
    const h2 = document.createElement('h2');
    h2.textContent = clean(heading.textContent);
    out.push(h2);
  }
  out.push(block);
  element.replaceWith(...out);
}

export default function parse(element, { document, params }) {
  const base = (params && params.originalURL) || BASE_URL;
  if (!element.querySelector('.realstories-main-container') && element.querySelector('.card')) {
    parseReviewCards(element, document);
    return;
  }
  const slides = Array.from(element.querySelectorAll('.realstories-main-container'))
    .filter((s) => !s.closest('.slick-cloned') && !s.classList.contains('slick-cloned'));

  const cells = [];
  slides.forEach((slide) => {
    const img = resolveImg(slide.querySelector('.cutomer-img'), base);
    const textNodes = [
      ...para(document, slide.querySelector('.reallife-title'), false),
      ...para(document, slide.querySelector('.realife-pretitle'), true),
      ...para(document, slide.querySelector('.reallife-description'), false),
      ...para(document, slide.querySelector('.customer-name'), true),
      ...para(document, slide.querySelector('.customer-profession'), false),
    ];
    cells.push([fieldCell(document, 'media_image', [img]), fieldCell(document, 'content_text', textNodes)]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-testimonial', cells });
  element.replaceWith(block);
}
