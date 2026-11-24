/* eslint-disable */
/* global WebImporter */

/**
 * Parser for form-newsletter (xwalk model form-newsletter: text, placeholder, buttonLabel, action).
 * Source: https://www.indiafirstlife.com/ — selector: .ifl-newsletter
 * .ifl-newsletter holds one .newsletter-main-container per language; only the first
 * (English) one is imported. Rows:
 *  1. text (richtext): intro heading
 *  2. placeholder (text): email input placeholder
 *  3. buttonLabel (text): submit label
 *  4. action (aem-content): no submit endpoint in the source markup -> empty row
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
  const container = element.querySelector('.newsletter-main-container') || element;

  const textNodes = [];
  const titleWrap = container.querySelector('.newsletter-title');
  if (titleWrap) {
    const heading = titleWrap.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading && clean(heading.textContent)) {
      const h2 = document.createElement('h2');
      h2.textContent = clean(heading.textContent);
      textNodes.push(h2);
    } else if (clean(titleWrap.textContent)) {
      const p = document.createElement('p');
      p.textContent = clean(titleWrap.textContent);
      textNodes.push(p);
    }
  }

  const input = container.querySelector('input.newsletter-email, input[type="email"], input');
  const placeholder = clean(input && input.getAttribute('placeholder')) || 'Enter email ID';

  const button = container.querySelector('.newsletter-submit-button, button');
  const buttonLabel = clean(button && button.textContent) || 'Subscribe';

  const form = container.querySelector('form');
  const action = form ? clean(form.getAttribute('action')) : '';
  let actionCell = '';
  if (action) {
    const a = document.createElement('a');
    a.setAttribute('href', action);
    a.textContent = action;
    actionCell = fieldCell(document, 'action', [a]);
  }

  const cells = [
    [fieldCell(document, 'text', textNodes)],
    [fieldCell(document, 'placeholder', [document.createTextNode(placeholder)])],
    [fieldCell(document, 'buttonLabel', [document.createTextNode(buttonLabel)])],
    [actionCell],
  ];

  const block = WebImporter.Blocks.createBlock(document, { name: 'form-newsletter', cells });
  element.replaceWith(block);
}
