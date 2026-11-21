import { moveInstrumentation } from '../../../scripts/scripts.js';

/*
 * Accordion FAQ
 * One row per question. Cells: question, answer (paragraphs, lists).
 * Source behaviour (tatacapital .popular-faq): single expansion, first 6 questions visible,
 * "Read More" reveals 3 more per click, "Read Less" (shown once all are visible) resets to 6.
 */

const VISIBLE = 6;
const STEP = 3;
let faqCnt = 0;

export default function decorate(block) {
  faqCnt += 1;
  const list = document.createElement('div');
  list.className = 'accordion-faq-list';
  list.id = `accordion-faq-${faqCnt}`;

  const items = [];
  [...block.children].forEach((row) => {
    const [label, body] = [...row.children];
    if (!label) return;
    const summary = document.createElement('summary');
    summary.className = 'accordion-faq-item-label';
    summary.append(...label.childNodes);
    const answer = body || document.createElement('div');
    answer.className = 'accordion-faq-item-body';
    const details = document.createElement('details');
    details.className = 'accordion-faq-item';
    moveInstrumentation(row, details);
    details.append(summary, answer);
    items.push(details);
    list.append(details);
  });

  // single expansion: opening one question closes the others
  // (toggle does not bubble, so listen in the capture phase)
  list.addEventListener('toggle', (e) => {
    const opened = e.target;
    if (!opened.open || !opened.classList.contains('accordion-faq-item')) return;
    items.forEach((item) => {
      if (item !== opened && item.open) item.open = false;
    });
  }, true);

  block.textContent = '';
  block.append(list);

  if (items.length > VISIBLE) {
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'accordion-faq-toggle';
    toggle.setAttribute('aria-controls', list.id);
    let shown = VISIBLE;
    const render = () => {
      const all = shown >= items.length;
      toggle.setAttribute('aria-expanded', all);
      toggle.textContent = all ? 'Read Less' : 'Read More';
      items.forEach((item, i) => {
        item.hidden = i >= shown;
        if (item.hidden) item.open = false;
      });
    };
    toggle.addEventListener('click', () => {
      if (shown >= items.length) {
        shown = VISIBLE;
        render();
        block.scrollIntoView({ block: 'start' });
      } else {
        shown = Math.min(shown + STEP, items.length);
        render();
      }
    });
    render();
    const wrap = document.createElement('div');
    wrap.className = 'accordion-faq-toggle-wrap';
    wrap.append(toggle);
    block.append(wrap);
  }
}
