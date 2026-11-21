/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-city-slider (Tata Capital)
 * Source: .jsHomeLoanCitySlider
 * Card model fields: image (reference), text (richtext)
 * One row per city: [icon image | paragraph with "Personal Loan in <City>" link].
 * The SVG icon gets a query string so html2md keeps it as an image reference.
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

// html2md turns <img src="*.svg"> into ":name:" icon tokens, which have no
// matching /icons/ file and break the image reference field. A query string
// keeps the SVG a real image reference.
function keepSvg(u) {
  return /\.svg$/i.test(u) ? `${u}?v=1` : u;
}

export default function parse(element, { document }) {
  const cells = [];
  const cards = [...element.querySelectorAll('.instant-col')]
    .filter((c) => !c.closest('.slick-cloned'));

  cards.forEach((card) => {
    const link = card.querySelector('a.city-title-link[href], .city-right-content a[href], a[href]');
    if (!link) return;

    let imageCell = '';
    const srcImg = card.querySelector('.city-left-img img, img');
    const src = srcImg && (srcImg.getAttribute('src') || srcImg.getAttribute('data-src'));
    if (src && !/src-validator/i.test(src)) {
      const img = document.createElement('img');
      img.src = keepSvg(abs(src));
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

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-city-slider', cells });
  element.replaceWith(block);
}
