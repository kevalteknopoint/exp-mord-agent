/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-promo-box. Base: columns (xwalk columns block: no field hints).
 * Source: https://www.indiafirstlife.com/term-insurance-plans
 * Selectors: .calculate-premium-with-bg .teaser (x2) | .talk-to-advisory .teaser
 * One row, two columns: [illustration | optional eyebrow p, H2 title, description,
 * CTA links (first = primary, bold; second = secondary, italic)].
 * The teaser title is a <p> on some instances and an <h2> on others; it is always an H2 here.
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
      if (n.tagName === 'IMG' || n.tagName === 'PICTURE') return;
      if (n.tagName === 'BR') {
        to.appendChild(document.createElement('br'));
      } else if (n.tagName === 'A') {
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
  const teaser = element.classList.contains('cmp-teaser') ? element : (element.querySelector('.cmp-teaser') || element);

  const img = resolveImg(document, teaser.querySelector('.cmp-teaser__image img, picture img, img'), base);

  const text = [];
  const pre = teaser.querySelector('.cmp-teaser__pretitle');
  if (pre && clean(pre.textContent)) {
    const p = document.createElement('p');
    p.textContent = clean(pre.textContent);
    text.push(p);
  }
  const title = teaser.querySelector('.cmp-teaser__title');
  if (title && clean(title.textContent)) {
    const h2 = document.createElement('h2');
    h2.textContent = clean(title.textContent);
    text.push(h2);
  }
  const desc = teaser.querySelector('.cmp-teaser__description');
  if (desc) {
    const blocks = Array.from(desc.children).filter((c) => clean(c.textContent));
    if (blocks.length) {
      blocks.forEach((b) => {
        if (b.tagName === 'UL' || b.tagName === 'OL') {
          const list = document.createElement(b.tagName.toLowerCase());
          Array.from(b.querySelectorAll(':scope > li')).forEach((li) => list.appendChild(copyInline(document, li, document.createElement('li'), base)));
          text.push(list);
        } else {
          const p = copyInline(document, b, document.createElement('p'), base);
          while (p.lastChild && p.lastChild.nodeType === 1 && p.lastChild.tagName === 'BR') p.lastChild.remove();
          text.push(p);
        }
      });
    } else if (clean(desc.textContent)) {
      const p = document.createElement('p');
      p.textContent = clean(desc.textContent);
      text.push(p);
    }
  }

  const links = Array.from(teaser.querySelectorAll('.cmp-teaser__action-container a[href], a.cmp-teaser__action-link'))
    .filter((a, i, arr) => arr.indexOf(a) === i && clean(a.textContent));
  links.forEach((link, idx) => {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.setAttribute('href', absUrl(link.getAttribute('href'), base));
    a.textContent = clean(link.textContent);
    const wrap = document.createElement(idx === 0 ? 'strong' : 'em');
    wrap.appendChild(a);
    p.appendChild(wrap);
    text.push(p);
  });

  const cells = [[img || '', text.length ? text : '']];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-promo-box', cells });
  element.replaceWith(block);
}
