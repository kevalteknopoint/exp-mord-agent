/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-stats. Base: cards (xwalk model cards-stats-item: image, text).
 * Source: https://www.indiafirstlife.com/ — selector: .why-ifl-container .ifl-teaser-wrap
 * One row per stat teaser: [icon | stat value (strong p), caption p].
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
  let items = Array.from(element.querySelectorAll('.why-ifl-teaser'));
  if (!items.length) items = Array.from(element.querySelectorAll('.teaser'));

  const cells = [];
  items.forEach((item) => {
    const img = resolveImg(item.querySelector('.cmp-teaser__image img, img'), base);
    const textNodes = [];

    const title = item.querySelector('.cmp-teaser__title');
    if (title && clean(title.textContent)) {
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = clean(title.textContent);
      p.appendChild(strong);
      textNodes.push(p);
    }
    const desc = item.querySelector('.cmp-teaser__description');
    if (desc) {
      const paras = Array.from(desc.querySelectorAll(':scope > p')).filter((p) => clean(p.textContent));
      if (paras.length) paras.forEach((p) => textNodes.push(p));
      else if (clean(desc.textContent)) {
        const p = document.createElement('p');
        p.textContent = clean(desc.textContent);
        textNodes.push(p);
      }
    }

    cells.push([fieldCell(document, 'image', [img]), fieldCell(document, 'text', textNodes)]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-stats', cells });
  element.replaceWith(block);
}
