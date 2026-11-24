/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-promo-tile. Base: cards (xwalk model cards-promo-tile-item: image, text).
 * Source: https://www.indiafirstlife.com/ — selector: .insurance-kitab .cmp-container
 * One row per .teaser-with-picture-tag tile:
 *  [illustration | logo image, description with inline links, CTA link].
 * (Block JS moves the illustration after the body at render time.)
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
  let items = Array.from(element.querySelectorAll('.teaser-with-picture-tag'));
  if (!items.length) items = Array.from(element.querySelectorAll('.teaser'));
  items = items.filter((it, i, arr) => !arr.some((o) => o !== it && o.contains(it)));

  const cells = [];
  items.forEach((item) => {
    const illustration = resolveImg(item.querySelector('.cmp-teaser__picture-wrap img, .cmp-teaser__image img'), base);
    const textNodes = [];

    const desc = item.querySelector('.cmp-teaser__content .cmp-teaser__description');
    if (desc) {
      Array.from(desc.querySelectorAll(':scope > p')).forEach((p) => {
        const imgs = Array.from(p.querySelectorAll('img'));
        imgs.forEach((img) => {
          // logo: give it its own paragraph so it is not mixed with the copy
          const ok = resolveImg(img, base);
          if (ok) {
            const ip = document.createElement('p');
            ip.appendChild(ok);
            textNodes.push(ip);
          } else {
            img.remove();
          }
        });
        p.querySelectorAll('br').forEach((br) => {
          // drop leading line breaks left behind by the removed logo
          if (!clean(br.previousSibling ? br.previousSibling.textContent : '') || !br.previousSibling) br.remove();
        });
        if (clean(p.textContent)) textNodes.push(p);
      });
    }

    item.querySelectorAll('.cmp-teaser__action-container a[href]').forEach((link) => {
      const label = clean(link.textContent);
      if (!label) return;
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.setAttribute('href', link.getAttribute('href'));
      a.textContent = label;
      p.appendChild(a);
      textNodes.push(p);
    });

    cells.push([fieldCell(document, 'image', [illustration]), fieldCell(document, 'text', textNodes)]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-promo-tile', cells });
  element.replaceWith(block);
}
