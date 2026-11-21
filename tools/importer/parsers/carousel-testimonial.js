/* eslint-disable */
/* global WebImporter */

/**
 * Parser: carousel-testimonial (Tata Capital)
 * Source: .customer-say-slider
 * Item model fields: media_image (reference), content_text (richtext)
 * One row per testimonial: [image (usually empty) | quote + "Personal Loan | <date>" (+ rating if not 5)].
 * Text is read from classed parents (p.loan-date) because class-less spans are
 * unwrapped by the importer before parsers run.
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
  const items = [...element.querySelectorAll('.customer-say-details')]
    .filter((el) => !el.closest('.slick-cloned'));

  items.forEach((item) => {
    const quoteParas = [...item.querySelectorAll('.customer-top p')].filter((p) => clean(p.textContent));
    const meta = item.querySelector('.customer-bottom .loan-date, .loan-date');
    if (!quoteParas.length && !meta) return;

    let imageCell = '';
    const srcImg = item.querySelector('img');
    const src = srcImg && srcImg.getAttribute('src');
    if (src && !/src-validator|\.svg$/i.test(src)) {
      const img = document.createElement('img');
      img.src = abs(src);
      img.alt = srcImg.getAttribute('alt') || '';
      const f = document.createDocumentFragment();
      f.appendChild(document.createComment(' field:media_image '));
      f.appendChild(img);
      imageCell = f;
    }

    const textFrag = document.createDocumentFragment();
    textFrag.appendChild(document.createComment(' field:content_text '));
    quoteParas.forEach((qp) => {
      const p = document.createElement('p');
      p.textContent = clean(qp.textContent);
      textFrag.appendChild(p);
    });
    if (meta && clean(meta.textContent)) {
      const p = document.createElement('p');
      p.textContent = clean(meta.textContent).replace(/\s*\|\s*/, ' | ');
      textFrag.appendChild(p);
    }
    const stars = item.querySelector('[data-rating]');
    const rating = stars && parseFloat(stars.getAttribute('data-rating'));
    if (rating && rating !== 5) {
      const p = document.createElement('p');
      p.textContent = `${rating}/5`;
      textFrag.appendChild(p);
    }

    cells.push([imageCell, textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-testimonial', cells });
  element.replaceWith(block);
}
