/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-link-tiles (Tata Capital)
 * Source: .cash-loans-box .mx-944 / .cash-loan-card
 * Card model fields: image (reference), text (richtext)
 * One row per tile: [optional image | paragraph with a single link].
 */
const ORIGIN = 'https://www.tatacapital.com';

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

function abs(u) {
  if (!u) return '';
  if (u.startsWith('//')) return `https:${u}`;
  if (u.startsWith('/')) return `${ORIGIN}${u}`;
  return u;
}

export default function parse(element, { document }) {
  const cells = [];
  const rows = [...element.querySelectorAll('li.cash-loan-row')];

  rows.forEach((row) => {
    const link = row.querySelector('a[href]');
    if (!link) return;

    let imageCell = '';
    const srcImg = row.querySelector('img');
    const src = srcImg && srcImg.getAttribute('src');
    if (src && !/src-validator/i.test(src)) {
      const img = document.createElement('img');
      img.src = abs(src);
      img.alt = srcImg.getAttribute('alt') || '';
      const f = document.createDocumentFragment();
      f.appendChild(document.createComment(' field:image '));
      f.appendChild(img);
      imageCell = f;
    }

    const textFrag = document.createDocumentFragment();
    textFrag.appendChild(document.createComment(' field:text '));
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = link.getAttribute('href');
    a.textContent = clean(link.textContent);
    p.appendChild(a);
    textFrag.appendChild(p);

    cells.push([imageCell, textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-link-tiles', cells });
  element.replaceWith(block);
}
