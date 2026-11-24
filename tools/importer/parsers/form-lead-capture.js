/* eslint-disable */
/* global WebImporter */

/**
 * Parser for form-lead-capture
 * (xwalk model form-lead-capture: title, fields, buttonLabel, successMessage, leadSource).
 * Source: https://www.indiafirstlife.com/term-insurance-plans
 * Selectors: .category-page-form .category-form-wrapper (hero quote form)
 *            | .banner-form-container .get-back-tab (call-back form)
 * Rows (one field per row, in model order):
 *  1. title (richtext): form heading (.first-screen-title); empty for the call-back form
 *  2. fields (richtext): ul, one li per field "Label | type | placeholder-or-options"
 *  3. buttonLabel (text): submit button label
 *  4. successMessage (text): not present in the source markup -> empty row
 *  5. leadSource (text): hidden lead-source input value, when present
 * The hero form is a multi-step quote journey; only the visible first step
 * (.first-screen-form) is imported because the EDS block is a single-step form
 * without a backend. Field types are derived from input type / id / class names;
 * custom dropdowns (.dropdown_container li a) become select options.
 * Commented-out legacy markup in the call-back form is ignored (comments are not elements).
 */

function clean(text) {
  return (text || '').replace(/[\s ]+/g, ' ').trim();
}

function fieldCell(document, field, nodes) {
  const list = nodes.filter(Boolean);
  if (!list.length) return '';
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${field} `));
  list.forEach((n) => frag.appendChild(n));
  return frag;
}

function detectType(input, label) {
  const attrType = (input && input.getAttribute('type') || '').toLowerCase();
  if (['email', 'tel', 'number', 'date'].includes(attrType)) return attrType;
  const hint = `${input ? `${input.id} ${input.className} ${input.getAttribute('name') || ''} ${input.getAttribute('data-validation') || ''}` : ''} ${label}`.toLowerCase();
  if (/date|dob|birth|calender|calendar/.test(hint)) return 'date';
  if (/mobile|phone|contact ?no/.test(hint)) return 'tel';
  if (/e-?mail/.test(hint)) return 'email';
  if (/pin ?code|zip/.test(hint)) return 'number';
  return 'text';
}

function collectFields(root) {
  const fields = [];
  const seen = new Set();
  Array.from(root.querySelectorAll('label')).forEach((label) => {
    if (label.closest('.checkbox-wrapper, .radio-container, .dsp-none')) return;
    const text = clean(label.textContent);
    if (!text || seen.has(text)) return;
    const box = label.parentElement;
    if (!box) return;
    const dropdown = box.querySelector('.dropdown_container, select');
    let line;
    if (dropdown) {
      const opts = dropdown.tagName === 'SELECT'
        ? Array.from(dropdown.querySelectorAll('option')).map((o) => clean(o.textContent))
        : Array.from(dropdown.querySelectorAll('li')).map((li) => clean(li.textContent));
      const options = opts.filter((o, i, arr) => o && !/^select$/i.test(o) && arr.indexOf(o) === i);
      line = `${text} | select | ${options.join(', ')}`;
    } else {
      const input = box.querySelector('input:not([type="hidden"]), textarea');
      if (!input) return;
      const type = detectType(input, text);
      let placeholder = clean(input.getAttribute('placeholder'));
      if (placeholder.toLowerCase() === text.toLowerCase()) placeholder = '';
      line = placeholder ? `${text} | ${type} | ${placeholder}` : `${text} | ${type}`;
    }
    seen.add(text);
    fields.push(line);
  });
  return fields;
}

export default function parse(element, { document, params }) {
  // hero quote form: first step only; call-back form: its live (non-commented) section
  const step = element.querySelector('.first-screen-form')
    || element.querySelector('.getcallback-tab-section')
    || element;

  // title
  const titleNodes = [];
  const titleEl = element.querySelector('.first-screen-title, .term-form-title, .form-title, h1, h2, h3');
  if (titleEl && clean(titleEl.textContent)) {
    const p = document.createElement('p');
    p.textContent = clean(titleEl.textContent);
    titleNodes.push(p);
  }

  // fields
  const lines = collectFields(step);
  const ul = document.createElement('ul');
  lines.forEach((line) => {
    const li = document.createElement('li');
    li.textContent = line;
    ul.appendChild(li);
  });

  // button: the primary action of the imported step
  const button = element.querySelector('.proceed-btn, .submit-feedback-btn, button[type="submit"], button');
  const buttonLabel = clean(button && button.textContent);

  // success message: not present in the source markup
  const success = element.querySelector('.success-msg, .thank-you, .thankyou-msg');
  const successText = clean(success && success.textContent);

  // lead source: hidden input named/id'd like leadSource / lead_source
  let leadSource = '';
  Array.from(element.querySelectorAll('input')).some((input) => {
    const key = `${input.getAttribute('name') || ''} ${input.id || ''} ${input.className || ''}`;
    if (/lead.?source/i.test(key) && clean(input.getAttribute('value'))) {
      leadSource = clean(input.getAttribute('value'));
      return true;
    }
    return false;
  });

  const cells = [
    [fieldCell(document, 'title', titleNodes)],
    [ul.children.length ? fieldCell(document, 'fields', [ul]) : ''],
    [buttonLabel ? fieldCell(document, 'buttonLabel', [document.createTextNode(buttonLabel)]) : ''],
    [successText ? fieldCell(document, 'successMessage', [document.createTextNode(successText)]) : ''],
    [leadSource ? fieldCell(document, 'leadSource', [document.createTextNode(leadSource)]) : ''],
  ];

  const block = WebImporter.Blocks.createBlock(document, { name: 'form-lead-capture', cells });
  element.replaceWith(block);
}
