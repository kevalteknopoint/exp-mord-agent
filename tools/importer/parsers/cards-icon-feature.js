/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-icon-feature. Base: cards
 * (xwalk model cards-icon-feature-item: image(+imageAlt), text).
 * Source: https://www.indiafirstlife.com/term-insurance-plans
 * Selectors: .how-to-buyspacing .how-to-buy-main | .calci-card-section__wrapper:has(> #container-82c21637f3)
 *            | .cards-with-direction-cont | .how-to-buybg-light .how-to-buy-main
 * One row per AEM teaser (.cmp-teaser): [icon | optional eyebrow p, H3 title, description].
 * Shapes handled:
 *  - p.cmp-teaser__pretitle ("Step N") + h3.cmp-teaser__title + description p
 *  - p.cmp-teaser__title (no pretitle) + description ul of links (li > p > a + br/&nbsp;)
 *  - h3.cmp-teaser__pretitle used as the title (no .cmp-teaser__title)
 */
const BASE_URL = 'https://www.indiafirstlife.com/';

function clean(text) {
  return (text || '').replace(/[\s ]+/g, ' ').trim();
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

function fieldCell(document, field, nodes) {
  const list = nodes.filter(Boolean);
  if (!list.length) return '';
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${field} `));
  list.forEach((n) => frag.appendChild(n));
  return frag;
}

/** Copies inline content (text, a, b/strong, em) into target, dropping br/&nbsp; padding. */
function copyInline(document, from, to, base) {
  Array.from(from.childNodes).forEach((n) => {
    if (n.nodeType === 3) {
      to.appendChild(document.createTextNode(n.textContent.replace(/ /g, ' ')));
    } else if (n.nodeType === 1) {
      if (n.tagName === 'BR') return;
      if (n.tagName === 'IMG') return;
      if (n.tagName === 'A') {
        const a = document.createElement('a');
        a.setAttribute('href', absUrl(n.getAttribute('href'), base));
        a.textContent = clean(n.textContent);
        if (a.textContent) to.appendChild(a);
      } else if (/^(B|STRONG|EM|I|U)$/.test(n.tagName)) {
        const el = document.createElement(n.tagName === 'B' ? 'strong' : n.tagName === 'I' ? 'em' : n.tagName.toLowerCase());
        copyInline(document, n, el, base);
        if (clean(el.textContent)) to.appendChild(el);
      } else {
        copyInline(document, n, to, base);
      }
    }
  });
  return to;
}

/** Normalises a teaser description into clean block nodes (p / ul / ol). */
function descriptionNodes(document, desc, base) {
  const out = [];
  if (!desc) return out;
  Array.from(desc.children).forEach((child) => {
    if (child.tagName === 'UL' || child.tagName === 'OL') {
      const list = document.createElement(child.tagName.toLowerCase());
      Array.from(child.children).filter((li) => li.tagName === 'LI').forEach((li) => {
        const item = copyInline(document, li, document.createElement('li'), base);
        if (clean(item.textContent)) list.appendChild(item);
      });
      if (list.children.length) out.push(list);
    } else if (clean(child.textContent)) {
      const p = copyInline(document, child, document.createElement(/^H[1-6]$/.test(child.tagName) ? child.tagName.toLowerCase() : 'p'), base);
      out.push(p);
    }
  });
  if (!out.length && clean(desc.textContent)) {
    const p = document.createElement('p');
    p.textContent = clean(desc.textContent);
    out.push(p);
  }
  return out;
}

export default function parse(element, { document, params }) {
  const base = (params && params.originalURL) || BASE_URL;
  const teasers = Array.from(element.querySelectorAll('.cmp-teaser'))
    .filter((t) => !t.closest('.slick-cloned'));

  const cells = [];
  teasers.forEach((teaser) => {
    const img = resolveImg(document, teaser.querySelector('.cmp-teaser__image img, img'), base);
    const text = [];
    const pretitle = teaser.querySelector('.cmp-teaser__pretitle');
    const title = teaser.querySelector('.cmp-teaser__title');

    let titleText = title ? clean(title.textContent) : '';
    if (pretitle && clean(pretitle.textContent)) {
      if (!titleText && /^H[1-6]$/.test(pretitle.tagName)) {
        titleText = clean(pretitle.textContent);
      } else {
        const p = document.createElement('p');
        p.textContent = clean(pretitle.textContent);
        text.push(p);
      }
    }
    if (titleText) {
      const h3 = document.createElement('h3');
      const link = teaser.querySelector('.cmp-teaser__title a[href]');
      if (link) {
        const a = document.createElement('a');
        a.setAttribute('href', absUrl(link.getAttribute('href'), base));
        a.textContent = titleText;
        h3.appendChild(a);
      } else {
        h3.textContent = titleText;
      }
      text.push(h3);
    }
    descriptionNodes(document, teaser.querySelector('.cmp-teaser__description'), base).forEach((n) => text.push(n));

    Array.from(teaser.querySelectorAll('.cmp-teaser__action-container a[href], a.cmp-teaser__action-link'))
      .filter((a, i, arr) => arr.indexOf(a) === i && clean(a.textContent))
      .forEach((link) => {
        const p = document.createElement('p');
        const a = document.createElement('a');
        a.setAttribute('href', absUrl(link.getAttribute('href'), base));
        a.textContent = clean(link.textContent);
        p.appendChild(a);
        text.push(p);
      });

    if (!img && !text.length) return;
    cells.push([
      img ? fieldCell(document, 'image', [img]) : '',
      fieldCell(document, 'text', text),
    ]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-icon-feature', cells });
  element.replaceWith(block);
}
