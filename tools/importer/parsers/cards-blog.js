/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-blog (Tata Capital)
 * Source: .js-fi-slider
 * Card model fields: image (reference), text (richtext)
 * One row per post: [photo | tag paragraph + H3 link + date paragraph].
 * The share menu is rebuilt by the block, so it is not imported.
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
  const items = [...element.querySelectorAll('.financial-insights-item')]
    .filter((el) => !el.closest('.slick-cloned'));

  items.forEach((item) => {
    const link = item.querySelector('.fi-card-mid a[href]');
    const titleEl = item.querySelector('.financial-insight-title') || link;
    const title = clean(titleEl && titleEl.textContent);
    if (!title) return;

    let imageCell = '';
    const srcImg = item.querySelector('.fi-thumbnail-img img');
    const src = realSrc(srcImg);
    if (src) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = srcImg.getAttribute('alt') || '';
      const f = document.createDocumentFragment();
      f.appendChild(document.createComment(' field:image '));
      f.appendChild(img);
      imageCell = f;
    }

    const textFrag = document.createDocumentFragment();
    textFrag.appendChild(document.createComment(' field:text '));
    const tag = item.querySelector('.fi-insight-tag');
    if (tag && clean(tag.textContent)) {
      const p = document.createElement('p');
      p.textContent = clean(tag.textContent);
      textFrag.appendChild(p);
    }
    const h3 = document.createElement('h3');
    if (link) {
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      a.textContent = title;
      h3.appendChild(a);
    } else {
      h3.textContent = title;
    }
    textFrag.appendChild(h3);
    const date = item.querySelector('.time-stamp');
    if (date && clean(date.textContent)) {
      const p = document.createElement('p');
      p.textContent = clean(date.textContent);
      textFrag.appendChild(p);
    }

    cells.push([imageCell, textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-blog', cells });
  element.replaceWith(block);
}
