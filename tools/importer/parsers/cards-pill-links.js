/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-pill-links. Base: cards (xwalk model cards-pill-links-item: image, text).
 * Source: https://www.indiafirstlife.com/ — selector: .frequently-searched-main .fs-main
 * One row per .fs-links button: [empty image | one link].
 * Label is read from the classed span.cmp-button__text (class-less spans get unwrapped).
 */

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

export default function parse(element, { document }) {
  let links = Array.from(element.querySelectorAll('.fs-links a.cmp-button'));
  if (!links.length) links = Array.from(element.querySelectorAll('a[href]'));

  const cells = [];
  links.forEach((link) => {
    const labelEl = link.querySelector('.cmp-button__text');
    const label = clean(labelEl ? labelEl.textContent : link.textContent);
    const href = link.getAttribute('href');
    if (!label) return;
    const p = document.createElement('p');
    if (href) {
      const a = document.createElement('a');
      a.setAttribute('href', href);
      a.textContent = label;
      p.appendChild(a);
    } else {
      p.textContent = label;
    }
    cells.push(['', fieldCell(document, 'text', [p])]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-pill-links', cells });
  element.replaceWith(block);
}
