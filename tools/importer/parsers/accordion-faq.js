/* eslint-disable */
/* global WebImporter */

/**
 * Parser: accordion-faq (Tata Capital)
 * Source: .popular-faq .cmp-accordion
 * Item model fields: summary (text), text (richtext)
 * One row per question: [question | answer paragraphs/lists].
 */
function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

const RICH = 'p, ul, ol, table, h4, h5, h6, blockquote';

function stripAttrs(node) {
  [node, ...node.querySelectorAll('*')].forEach((el) => {
    [...el.attributes].forEach((attr) => {
      if (!['href', 'src', 'alt', 'colspan', 'rowspan'].includes(attr.name)) el.removeAttribute(attr.name);
    });
  });
  return node;
}

export default function parse(element, { document }) {
  const cells = [];
  const items = [...element.querySelectorAll('.cmp-accordion__item')]
    .filter((el) => el.parentElement && el.parentElement.closest('.cmp-accordion') === element);

  items.forEach((item) => {
    const q = item.querySelector('.cmp-accordion__button, .faq-heading');
    const question = clean(q && q.textContent);
    if (!question) return;

    const panel = item.querySelector('.cmp-accordion__panel') || item;
    const nodes = [...panel.querySelectorAll(RICH)]
      .filter((n) => !n.parentElement.closest(RICH) || !panel.contains(n.parentElement.closest(RICH)))
      .filter((n) => clean(n.textContent));

    const summary = document.createDocumentFragment();
    summary.appendChild(document.createComment(' field:summary '));
    summary.appendChild(document.createTextNode(question));

    let answer = '';
    if (nodes.length) {
      answer = document.createDocumentFragment();
      answer.appendChild(document.createComment(' field:text '));
      nodes.forEach((n) => answer.appendChild(stripAttrs(n.cloneNode(true))));
    } else if (clean(panel.textContent)) {
      answer = document.createDocumentFragment();
      answer.appendChild(document.createComment(' field:text '));
      const p = document.createElement('p');
      p.textContent = clean(panel.textContent);
      answer.appendChild(p);
    }

    cells.push([summary, answer]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'accordion-faq', cells });
  element.replaceWith(block);
}
