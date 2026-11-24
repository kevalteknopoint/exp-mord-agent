/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-media. Base: columns (xwalk columns block: no field hints).
 * Source: https://www.indiafirstlife.com/term-insurance-plans
 * Selectors: .features-term-insu-container-revamp .features-term-insu-container | .term-plan-work .teaser
 *            | .new-insurance-plan-section .teaser | .left_right_section:has(.right_container-disclaimer)
 * One row, two columns: [text | image] (or [image | text] where the source shows the image on
 * the left: .new-insurance-plan-section). Shapes handled:
 *  - text teaser (h2 pretitle + paragraphs) + sibling picture teaser (image)
 *  - single teaser: description (numbered ul -> ol, nested lists) + teaser image
 *  - Disclaimer: .left_container big_title p (-> H2) | .right_container-disclaimer text (no image)
 * Images without any usable src (empty AEM placeholders) are skipped.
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

/** Deep-copies rich text, keeping p, h1-h6, ul/ol/li/a/strong/em/sup/sub/br; drops images and padding. */
function copyRich(document, from, to, base) {
  Array.from(from.childNodes).forEach((n) => {
    if (n.nodeType === 3) {
      to.appendChild(document.createTextNode(n.textContent.replace(/ /g, ' ')));
      return;
    }
    if (n.nodeType !== 1) return;
    const tag = n.tagName;
    if (tag === 'IMG' || tag === 'PICTURE' || tag === 'SCRIPT' || tag === 'STYLE') return;
    if (tag === 'BR') {
      to.appendChild(document.createElement('br'));
      return;
    }
    let el;
    if (tag === 'A') {
      el = document.createElement('a');
      el.setAttribute('href', absUrl(n.getAttribute('href'), base));
    } else if (tag === 'B') el = document.createElement('strong');
    else if (tag === 'I') el = document.createElement('em');
    else if (/^(P|H[1-6]|UL|OL|LI|STRONG|EM|SUP|SUB|U)$/.test(tag)) el = document.createElement(tag.toLowerCase());
    else {
      copyRich(document, n, to, base); // unwrap div/span/font wrappers
      return;
    }
    copyRich(document, n, el, base);
    to.appendChild(el);
  });
  return to;
}

/** Removes trailing/leading <br> and whitespace-only paragraphs left by the source CMS. */
function tidy(root) {
  root.querySelectorAll('p, li, h1, h2, h3, h4, h5, h6').forEach((el) => {
    while (el.lastChild && ((el.lastChild.nodeType === 1 && el.lastChild.tagName === 'BR')
      || (el.lastChild.nodeType === 3 && !clean(el.lastChild.textContent)))) el.lastChild.remove();
    while (el.firstChild && el.firstChild.nodeType === 1 && el.firstChild.tagName === 'BR') el.firstChild.remove();
  });
  root.querySelectorAll('p, h1, h2, h3, h4, h5, h6').forEach((el) => {
    if (!clean(el.textContent)) el.remove();
  });
  // a heading inside a list item -> bold lead paragraph (keeps the list a valid rich text list)
  root.querySelectorAll('li > h1, li > h2, li > h3, li > h4, li > h5, li > h6').forEach((h) => {
    const doc = h.ownerDocument;
    const strong = doc.createElement('strong');
    strong.textContent = clean(h.textContent);
    const br = doc.createElement('br');
    h.replaceWith(strong, br);
  });
  return root;
}

function teaserText(document, teaser, base) {
  const wrap = document.createElement('div');
  const content = teaser.querySelector('.cmp-teaser__content');
  if (!content) return wrap;
  const pre = content.querySelector('.cmp-teaser__pretitle');
  const title = content.querySelector('.cmp-teaser__title');
  if (pre && clean(pre.textContent)) {
    const isHeading = /^H[1-6]$/.test(pre.tagName);
    const el = document.createElement(isHeading ? pre.tagName.toLowerCase() : 'p');
    el.textContent = clean(pre.textContent);
    wrap.appendChild(el);
  }
  if (title && clean(title.textContent)) {
    const el = document.createElement(/^H[1-6]$/.test(title.tagName) ? title.tagName.toLowerCase() : 'h2');
    el.textContent = clean(title.textContent);
    wrap.appendChild(el);
  }
  const desc = content.querySelector('.cmp-teaser__description');
  if (desc) copyRich(document, desc, wrap, base);
  content.querySelectorAll('.cmp-teaser__action-container a[href]').forEach((link) => {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.setAttribute('href', absUrl(link.getAttribute('href'), base));
    a.textContent = clean(link.textContent);
    p.appendChild(a);
    wrap.appendChild(p);
  });
  // numbered-list ULs render as ordered steps on the source
  wrap.querySelectorAll('ul').forEach((ul) => {
    if (!desc || !desc.querySelector('ul.numbered-list')) return;
    if (ul.parentElement !== wrap) return;
    const ol = document.createElement('ol');
    ol.append(...ul.childNodes);
    ul.replaceWith(ol);
  });
  return tidy(wrap);
}

function toCell(wrap) {
  const nodes = Array.from(wrap.childNodes).filter((n) => n.nodeType === 1 || clean(n.textContent));
  // wrap stray inline runs into paragraphs
  const out = [];
  let para = null;
  nodes.forEach((n) => {
    if (n.nodeType === 1 && /^(P|H[1-6]|UL|OL)$/.test(n.tagName)) {
      para = null;
      out.push(n);
    } else {
      if (!para) {
        para = n.ownerDocument.createElement('p');
        out.push(para);
      }
      para.appendChild(n);
    }
  });
  return out.filter((n) => clean(n.textContent));
}

export default function parse(element, { document, params }) {
  const base = (params && params.originalURL) || BASE_URL;
  let textCell = [];
  let imageCell = [];

  const left = element.querySelector('.left_container');
  const right = element.querySelector('.right_container-disclaimer');
  if (left && right) {
    // Disclaimer: title paragraph styled as a heading | small print
    const titleText = clean(left.textContent);
    if (titleText) {
      const h2 = document.createElement('h2');
      h2.textContent = titleText;
      textCell.push(h2);
    }
    const wrap = document.createElement('div');
    right.querySelectorAll('.cmp-text').forEach((t) => copyRich(document, t, wrap, base));
    imageCell = toCell(tidy(wrap)); // second column holds the text here
  } else {
    const teasers = element.classList.contains('cmp-teaser')
      ? [element]
      : Array.from(element.querySelectorAll('.cmp-teaser'));
    const roots = teasers.length ? teasers : [element];
    roots.forEach((teaser) => {
      textCell = textCell.concat(toCell(teaserText(document, teaser, base)));
      teaser.querySelectorAll('.cmp-teaser__image img, picture img').forEach((img) => {
        const resolved = resolveImg(document, img, base);
        if (resolved) imageCell.push(resolved);
      });
    });
    imageCell = imageCell.slice(0, 1);
  }

  const imageLeft = !!element.closest('.new-insurance-plan-section');
  const row = imageLeft ? [imageCell, textCell] : [textCell, imageCell];
  const cells = [row.map((c) => (c.length ? c : ''))];

  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-media', cells });
  element.replaceWith(block);
}
