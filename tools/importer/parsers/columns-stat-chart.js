/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-stat-chart. Base: columns (xwalk: columns block, no field hints).
 * Source: https://www.indiafirstlife.com/ — selector: .compassionate-claim-main-container .teaser-with-picture-tag
 * One row, two columns:
 *  [H2 pretitle, stat (strong p), description with inline link, CTA link | chart image].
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

function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

export default function parse(element, { document, params }) {
  const base = (params && params.originalURL) || BASE_URL;
  const left = [];

  const pretitle = element.querySelector('.cmp-teaser__pretitle');
  if (pretitle && clean(pretitle.textContent)) {
    const h2 = document.createElement('h2');
    h2.textContent = clean(pretitle.textContent);
    left.push(h2);
  }
  const title = element.querySelector('.cmp-teaser__title');
  if (title && clean(title.textContent)) {
    const p = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = clean(title.textContent);
    p.appendChild(strong);
    left.push(p);
  }
  const desc = element.querySelector('.cmp-teaser__description');
  if (desc) {
    const paras = Array.from(desc.querySelectorAll(':scope > p')).filter((p) => clean(p.textContent));
    if (paras.length) paras.forEach((p) => left.push(p));
    else if (clean(desc.textContent)) {
      const p = document.createElement('p');
      p.textContent = clean(desc.textContent);
      left.push(p);
    }
  }
  element.querySelectorAll('.cmp-teaser__action-container a[href]').forEach((link) => {
    const label = clean(link.textContent);
    if (!label) return;
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.setAttribute('href', link.getAttribute('href'));
    a.textContent = label;
    p.appendChild(a);
    left.push(p);
  });

  const img = resolveImg(element.querySelector('.cmp-teaser__image img, picture img'), base);

  const cells = [[left, img ? [img] : '']];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-stat-chart', cells });
  element.replaceWith(block);
}
