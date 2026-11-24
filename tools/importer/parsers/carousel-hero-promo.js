/* eslint-disable */
/* global WebImporter */

/**
 * Parser for carousel-hero-promo. Base: carousel
 * (xwalk model carousel-hero-promo-item: media_image, content_text).
 * Source: https://www.indiafirstlife.com/ — selectors: #jsBannerSlider, .jsBannerSlider .cmp-container
 * One row per real slide (slick clones skipped): [banner image | eyebrow p, H2 title, description, CTA links].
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

export default function parse(element, { document, params }) {
  const base = (params && params.originalURL) || BASE_URL;
  const slides = Array.from(element.querySelectorAll('.teaser-with-picture-tag, .teaser'))
    .filter((s, i, arr) => !s.closest('.slick-cloned') && !arr.some((o) => o !== s && o.contains(s)));

  const cells = [];
  slides.forEach((slide) => {
    const img = resolveImg(slide.querySelector('.cmp-teaser__image img, picture img, img'), base);

    const textNodes = [];
    const pretitle = slide.querySelector('.cmp-teaser__pretitle');
    if (pretitle && clean(pretitle.textContent)) {
      const p = document.createElement('p');
      p.textContent = clean(pretitle.textContent);
      textNodes.push(p);
    }
    const title = slide.querySelector('.cmp-teaser__title');
    if (title && clean(title.textContent)) {
      const h2 = document.createElement('h2');
      h2.textContent = clean(title.textContent);
      textNodes.push(h2);
    }
    const desc = slide.querySelector('.cmp-teaser__description');
    if (desc) {
      const paras = Array.from(desc.querySelectorAll(':scope > p'));
      if (paras.length) {
        paras.forEach((p) => { if (clean(p.textContent)) textNodes.push(p); });
      } else if (clean(desc.textContent)) {
        const p = document.createElement('p');
        p.textContent = clean(desc.textContent);
        textNodes.push(p);
      }
    }
    slide.querySelectorAll('.cmp-teaser__action-container a[href]').forEach((link) => {
      const label = clean(link.textContent);
      if (!label) return;
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.setAttribute('href', link.getAttribute('href'));
      a.textContent = label;
      p.appendChild(a);
      textNodes.push(p);
    });

    cells.push([fieldCell(document, 'media_image', [img]), fieldCell(document, 'content_text', textNodes)]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-hero-promo', cells });
  element.replaceWith(block);
}
