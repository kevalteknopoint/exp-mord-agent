/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-announce. Base: cards (xwalk model cards-announce-item: image, text).
 * Source: https://www.indiafirstlife.com/ — selector: .banner-desclaimer
 * One row: [megaphone icon | announcement paragraph(s), linked to the teaser URL].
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
  let teasers = Array.from(element.querySelectorAll('.cmp-teaser'));
  if (!teasers.length) teasers = [element];

  const cells = [];
  teasers.forEach((teaser) => {
    const img = resolveImg(teaser.querySelector('.cmp-teaser__image img, img'), base);
    const linkEl = teaser.querySelector('a.cmp-teaser__link, a[href]');
    const href = linkEl ? linkEl.getAttribute('href') : '';
    const desc = teaser.querySelector('.cmp-teaser__description');

    const textNodes = [];
    const paras = desc ? Array.from(desc.querySelectorAll(':scope > p')) : [];
    if (paras.length) {
      paras.forEach((srcP, idx) => {
        const p = document.createElement('p');
        if (href && idx === 0) {
          const a = document.createElement('a');
          a.setAttribute('href', href);
          while (srcP.firstChild) a.appendChild(srcP.firstChild);
          p.appendChild(a);
        } else {
          while (srcP.firstChild) p.appendChild(srcP.firstChild);
        }
        textNodes.push(p);
      });
    } else if (desc && desc.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = desc.textContent.replace(/\s+/g, ' ').trim();
      textNodes.push(p);
    }

    cells.push([fieldCell(document, 'image', [img]), fieldCell(document, 'text', textNodes)]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-announce', cells });
  element.replaceWith(block);
}
