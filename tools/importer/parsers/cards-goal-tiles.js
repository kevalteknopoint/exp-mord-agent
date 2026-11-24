/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-goal-tiles. Base: cards (xwalk model cards-goal-tiles-item: image, text).
 * Source: https://www.indiafirstlife.com/ — selector: .banner-cards
 * One row per goal tile: [image | text (linked label)].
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

export default function parse(element, { document, params }) {
  const base = (params && params.originalURL) || BASE_URL;
  let items = Array.from(element.querySelectorAll('.banner-cards__item'));
  if (!items.length) items = Array.from(element.querySelectorAll('.teaser'));

  const cells = [];
  items.forEach((item) => {
    const img = resolveImg(item.querySelector('.cmp-teaser__image img, img'), base);
    const titleEl = item.querySelector('.cmp-teaser__title');
    const title = titleEl ? titleEl.textContent.replace(/\s+/g, ' ').trim() : '';
    const linkEl = item.querySelector('a.cmp-teaser__link, a[href]');
    const href = linkEl ? linkEl.getAttribute('href') : '';

    const textNodes = [];
    if (title) {
      const p = document.createElement('p');
      if (href) {
        const a = document.createElement('a');
        a.setAttribute('href', href);
        a.textContent = title;
        p.appendChild(a);
      } else {
        p.textContent = title;
      }
      textNodes.push(p);
    }

    cells.push([fieldCell(document, 'image', [img]), fieldCell(document, 'text', textNodes)]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-goal-tiles', cells });
  element.replaceWith(block);
}
