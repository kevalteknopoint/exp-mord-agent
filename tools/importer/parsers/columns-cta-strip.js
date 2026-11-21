/* eslint-disable */
/* global WebImporter */

/**
 * Parser: columns-cta-strip (Tata Capital)
 * Source: .tata-whatsapp-box
 * Columns block (no field hints): one row, two cells
 *   [icon image + message text | CTA link]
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

// html2md turns <img src="*.svg"> into ":name:" icon tokens; a query string
// keeps the SVG as a real image.
function keepSvg(u) {
  return /\.svg$/i.test(u) ? `${u}?v=1` : u;
}

export default function parse(element, { document }) {
  const leftEl = element.querySelector('.whatsapp-left') || element;

  const left = [];
  const srcImg = leftEl.querySelector('img');
  const src = srcImg && (srcImg.getAttribute('src') || srcImg.getAttribute('data-src'));
  if (src && !/src-validator/i.test(src)) {
    const img = document.createElement('img');
    img.src = keepSvg(abs(src));
    img.alt = srcImg.getAttribute('alt') || '';
    left.push(img);
  }
  const msg = leftEl.querySelector('.component-title-dynamic-tag, .component-title .heading20, .component-title');
  if (msg && clean(msg.textContent)) {
    const p = document.createElement('p');
    p.textContent = clean(msg.textContent);
    left.push(p);
  }

  const right = [];
  const cta = element.querySelector('.apply-whatsapp a[href], a.btn-blue[href]');
  if (cta) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = cta.getAttribute('href');
    a.textContent = clean(cta.textContent);
    p.appendChild(a);
    right.push(p);
  }

  const cells = [[left.length ? left : '', right.length ? right : '']];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-cta-strip', cells });
  element.replaceWith(block);
}
