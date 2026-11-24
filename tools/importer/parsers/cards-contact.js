/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-contact. Base: cards (xwalk model cards-contact-item: image, text).
 * Source: https://www.indiafirstlife.com/
 * Two source shapes:
 *  - .contact-info-main strip: children with .icon-container + .text-num-wrapper
 *    (.buy-online-txt label, .buy-number-txt value link or text)
 *  - .cmp-experiencefragment--contact-details-cards .layoutCont: .conCard teasers
 *    (.cmp-teaser__title-link value, .cmp-teaser__description label, .cmp-teaser__image icon)
 * One row per contact item: [icon | label p + value p (link)].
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

function textP(document, text) {
  if (!clean(text)) return null;
  const p = document.createElement('p');
  p.textContent = clean(text);
  return p;
}

function valueP(document, el) {
  if (!el || !clean(el.textContent)) return null;
  const href = el.tagName === 'A' ? el.getAttribute('href') : '';
  if (!href) return textP(document, el.textContent);
  const p = document.createElement('p');
  const a = document.createElement('a');
  a.setAttribute('href', href);
  a.textContent = clean(el.textContent);
  p.appendChild(a);
  return p;
}

export default function parse(element, { document, params }) {
  const base = (params && params.originalURL) || BASE_URL;
  const cells = [];

  const conCards = Array.from(element.querySelectorAll('.conCard, .teaser'))
    .filter((c, i, arr) => !arr.some((o) => o !== c && o.contains(c)));

  if (conCards.length) {
    // Shape B: contact detail teaser cards
    conCards.forEach((card) => {
      const img = resolveImg(card.querySelector('.cmp-teaser__image img'), base);
      const desc = card.querySelector('.cmp-teaser__description');
      const labelNodes = [];
      if (desc) {
        const paras = Array.from(desc.querySelectorAll(':scope > p'));
        if (paras.length) paras.forEach((p) => labelNodes.push(textP(document, p.textContent)));
        else labelNodes.push(textP(document, desc.textContent));
      }
      const valueEl = card.querySelector('.cmp-teaser__title-link') || card.querySelector('.cmp-teaser__title');
      const textNodes = [...labelNodes, valueP(document, valueEl)];
      cells.push([fieldCell(document, 'image', [img]), fieldCell(document, 'text', textNodes)]);
    });
  } else {
    // Shape A: contact strip (skip .verticle-line separators)
    const items = Array.from(element.querySelectorAll('.icon-container'))
      .map((icon) => icon.parentElement)
      .filter((item, i, arr) => item && arr.indexOf(item) === i);
    items.forEach((item) => {
      const img = resolveImg(item.querySelector('.icon-container img, img'), base);
      const label = item.querySelector('.buy-online-txt');
      const value = item.querySelector('.buy-number-txt');
      const textNodes = [label ? textP(document, label.textContent) : null, valueP(document, value)];
      cells.push([fieldCell(document, 'image', [img]), fieldCell(document, 'text', textNodes)]);
    });
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-contact', cells });
  element.replaceWith(block);
}
