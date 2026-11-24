/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-quick-links. Base: cards (xwalk model cards-quick-links-item: image, text).
 * Source: https://www.indiafirstlife.com/ — selector: .redirection-card .rc-card-wrapper
 * One row per a.rc-card: [arrow icon | linked label].
 * Label is read from the classed span.rc-card-text (class-less spans get unwrapped by the importer).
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
  let items = Array.from(element.querySelectorAll('a.rc-card'));
  if (!items.length) items = Array.from(element.querySelectorAll('a[href]'));

  const cells = [];
  items.forEach((item) => {
    // The source arrow icon is decorative (same on every card) and the block CSS draws
    // its own chevron, so the image cell stays empty (authoring analysis: "image: empty").
    const labelEl = item.querySelector('.rc-card-text, .rc-card-left');
    const label = clean(labelEl ? labelEl.textContent : item.textContent);

    const textNodes = [];
    if (label) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.setAttribute('href', item.getAttribute('href') || '#');
      a.textContent = label;
      p.appendChild(a);
      textNodes.push(p);
    }

    cells.push(['', fieldCell(document, 'text', textNodes)]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-quick-links', cells });
  element.replaceWith(block);
}
