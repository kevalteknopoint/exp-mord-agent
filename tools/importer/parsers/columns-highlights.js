/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-highlights. Base: columns (xwalk columns block: no field hints).
 * Source: https://www.indiafirstlife.com/term-insurance-plans
 * Selector: .benefit-light-orange-container .teaser-with-picture-tag
 * One row, two columns:
 *  [H2 (h2.cmp-teaser__pretitle) + intro paragraph (p.cmp-teaser__title)
 *   | ul of statements (one li per .picture-rte paragraph, bold lead kept) + decorative image].
 * The block JS expects the statements as a list directly in the cell and treats an
 * image-only paragraph next to it as the decorative blob.
 */
const BASE_URL = 'https://www.indiafirstlife.com/';

function clean(text) {
  return (text || '').replace(/[\s ]+/g, ' ').trim();
}

function absUrl(url, base) {
  if (!url) return '';
  if (/^(#|mailto:|tel:|javascript:)/i.test(url)) return url;
  try { return new URL(url, base).href; } catch (e) { return url; }
}

function resolveImg(document, img, base) {
  if (!img) return null;
  let src = img.getAttribute('src');
  if (!src || src.startsWith('data:')) {
    src = img.getAttribute('data-src') || '';
    if (!src) {
      const srcset = img.getAttribute('srcset') || img.getAttribute('data-srcset');
      if (srcset) src = srcset.split(',')[0].trim().split(/\s+/)[0];
    }
    if (!src) {
      const source = img.closest('picture') && img.closest('picture').querySelector('source[srcset], source[data-srcset]');
      if (source) src = (source.getAttribute('srcset') || source.getAttribute('data-srcset')).split(',')[0].trim().split(/\s+/)[0];
    }
    if (!src) return null;
  }
  const out = document.createElement('img');
  out.setAttribute('src', src.startsWith('./') ? src : absUrl(src, base));
  out.setAttribute('alt', img.getAttribute('alt') || '');
  return out;
}

function copyInline(document, from, to, base) {
  Array.from(from.childNodes).forEach((n) => {
    if (n.nodeType === 3) {
      to.appendChild(document.createTextNode(n.textContent.replace(/ /g, ' ')));
    } else if (n.nodeType === 1) {
      if (n.tagName === 'IMG' || n.tagName === 'PICTURE' || n.tagName === 'BR') return;
      if (n.tagName === 'A') {
        const a = document.createElement('a');
        a.setAttribute('href', absUrl(n.getAttribute('href'), base));
        a.textContent = clean(n.textContent);
        if (a.textContent) to.appendChild(a);
      } else if (/^(B|STRONG|EM|I|U|SUP|SUB)$/.test(n.tagName)) {
        const tag = n.tagName === 'B' ? 'strong' : n.tagName === 'I' ? 'em' : n.tagName.toLowerCase();
        const el = document.createElement(tag);
        copyInline(document, n, el, base);
        if (clean(el.textContent)) to.appendChild(el);
      } else {
        copyInline(document, n, to, base);
      }
    }
  });
  return to;
}

export default function parse(element, { document, params }) {
  const base = (params && params.originalURL) || BASE_URL;
  const teaser = element.querySelector('.cmp-teaser') || element;

  const left = [];
  const pre = teaser.querySelector('.cmp-teaser__content .cmp-teaser__pretitle');
  const title = teaser.querySelector('.cmp-teaser__content .cmp-teaser__title');
  const desc = teaser.querySelector('.cmp-teaser__content .cmp-teaser__description');
  if (pre && clean(pre.textContent)) {
    const h2 = document.createElement('h2');
    h2.textContent = clean(pre.textContent);
    left.push(h2);
  }
  [title, desc].forEach((el) => {
    if (!el || !clean(el.textContent)) return;
    const paras = Array.from(el.querySelectorAll('p')).filter((p) => clean(p.textContent));
    (paras.length ? paras : [el]).forEach((p) => left.push(copyInline(document, p, document.createElement('p'), base)));
  });

  const right = [];
  const rte = teaser.querySelector('.picture-rte');
  if (rte) {
    const ul = document.createElement('ul');
    const items = Array.from(rte.querySelectorAll('li'));
    const sources = items.length ? items : Array.from(rte.querySelectorAll('p')).filter((p) => clean(p.textContent));
    sources.forEach((s) => {
      const li = copyInline(document, s, document.createElement('li'), base);
      if (clean(li.textContent)) ul.appendChild(li);
    });
    if (ul.children.length) right.push(ul);
  }
  const img = resolveImg(document, teaser.querySelector('.cmp-teaser__image img, picture img'), base);
  if (img) {
    const p = document.createElement('p');
    p.appendChild(img);
    right.push(p);
  }

  const cells = [[left.length ? left : '', right.length ? right : '']];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-highlights', cells });
  element.replaceWith(block);
}
