/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-profile (Tata Capital)
 * Source: .js-personal-loan-slider
 * Card model fields: image (reference), text (richtext)
 * One row per profile: [portrait image | paragraph with link labelled by the card title].
 * The card title (H3) becomes the link label; the href comes from the card CTA.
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

function realSrc(img) {
  if (!img) return '';
  const lazy = img.getAttribute('data-src');
  const src = img.getAttribute('src') || '';
  if (lazy && (!src || /src-validator|placeholder|blank|^data:/i.test(src))) return abs(lazy);
  if (!src || /src-validator/i.test(src) || /^data:/.test(src)) return '';
  return abs(src);
}

export default function parse(element, { document }) {
  const cells = [];
  const items = [...element.querySelectorAll('.about-more-products-items .item, .about-more-products-items')]
    .filter((el) => !el.closest('.slick-cloned'))
    .filter((el, i, arr) => !arr.some((o) => o !== el && el.contains(o)));

  items.forEach((item) => {
    const titleEl = item.querySelector('.personal-wrapper .text h3, h3');
    const title = clean(titleEl && titleEl.textContent);
    const cta = item.querySelector('.btn-holder a[href], a[href]');
    if (!title && !cta) return;

    let imageCell = '';
    const srcImg = item.querySelector('.media-holder img.dsk-img') || item.querySelector('.media-holder img');
    const src = realSrc(srcImg);
    if (src) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = srcImg.getAttribute('alt') || title;
      const f = document.createDocumentFragment();
      f.appendChild(document.createComment(' field:image '));
      f.appendChild(img);
      imageCell = f;
    }

    const textFrag = document.createDocumentFragment();
    textFrag.appendChild(document.createComment(' field:text '));
    const p = document.createElement('p');
    if (cta) {
      const a = document.createElement('a');
      a.href = cta.getAttribute('href');
      a.textContent = title || clean(cta.textContent);
      p.appendChild(a);
    } else {
      p.textContent = title;
    }
    textFrag.appendChild(p);

    cells.push([imageCell, textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-profile', cells });
  element.replaceWith(block);
}
