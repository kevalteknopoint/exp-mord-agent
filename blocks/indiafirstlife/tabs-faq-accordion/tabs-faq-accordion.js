import { createOptimizedPicture } from '../../../scripts/aem.js';
import { moveInstrumentation } from '../../../scripts/scripts.js';

/**
 * Turns each question heading and the content after it (up to the next question)
 * into a details/summary accordion item. Questions are the highest-level headings
 * in the cell; lower-level headings (e.g. h5 sub-headings) stay inside the answer.
 */
function buildAccordion(container, groupName) {
  const headings = [...container.querySelectorAll(':scope > :is(h2, h3, h4, h5, h6)')];
  if (!headings.length) return;
  const level = Math.min(...headings.map((h) => Number(h.tagName[1])));
  const questions = headings.filter((h) => Number(h.tagName[1]) === level);
  questions.forEach((q) => {
    const details = document.createElement('details');
    details.className = 'tabs-faq-accordion-item';
    details.name = groupName;
    const summary = document.createElement('summary');
    summary.className = 'tabs-faq-accordion-question';
    summary.append(...q.childNodes);
    const answer = document.createElement('div');
    answer.className = 'tabs-faq-accordion-answer';
    let next = q.nextElementSibling;
    while (next && !questions.includes(next)) {
      const current = next;
      next = next.nextElementSibling;
      answer.append(current);
    }
    details.append(summary, answer);
    q.replaceWith(details);
  });
}

// createOptimizedPicture is kept for images inside answers
function optimizePictures(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

function selectTab(block, button) {
  block.querySelectorAll('.tabs-faq-accordion-panel').forEach((panel) => {
    panel.setAttribute('aria-hidden', panel.id !== button.getAttribute('aria-controls'));
  });
  block.querySelectorAll('.tabs-faq-accordion-tab').forEach((btn) => {
    const selected = btn === button;
    btn.setAttribute('aria-selected', selected);
    btn.tabIndex = selected ? 0 : -1;
  });
}

// keep track of the number of blocks on the page for unique ids
let blockCount = 0;

export default async function decorate(block) {
  blockCount += 1;
  const tablist = document.createElement('div');
  tablist.className = 'tabs-faq-accordion-list';
  tablist.setAttribute('role', 'tablist');
  tablist.id = `tabs-faq-accordion-tablist-${blockCount}`;

  // the first cell of each row is the tab label
  const tabHeadings = [...block.children]
    .filter((child) => child.firstElementChild && child.firstElementChild.children.length > 0)
    .map((child) => child.firstElementChild);

  tabHeadings.forEach((tab, i) => {
    const id = `tabs-faq-accordion-${blockCount}-panel-${i + 1}`;
    const tabpanel = tab.parentElement;
    tabpanel.className = 'tabs-faq-accordion-panel';
    tabpanel.id = id;
    tabpanel.setAttribute('aria-hidden', !!i);
    tabpanel.setAttribute('aria-labelledby', `tab-${id}`);
    tabpanel.setAttribute('role', 'tabpanel');

    const button = document.createElement('button');
    button.className = 'tabs-faq-accordion-tab';
    button.id = `tab-${id}`;
    button.innerHTML = tab.innerHTML;
    button.setAttribute('aria-controls', id);
    button.setAttribute('aria-selected', !i);
    button.setAttribute('role', 'tab');
    button.setAttribute('type', 'button');
    button.tabIndex = i ? -1 : 0;
    tablist.append(button);

    // remove the label cell (also removes it from the UE tree)
    tab.remove();
    if (button.firstElementChild) moveInstrumentation(button.firstElementChild, null);

    // the content cell holds question headings followed by their answers
    const content = tabpanel.firstElementChild || tabpanel;
    content.classList.add('tabs-faq-accordion-content');
    buildAccordion(content, id);
    optimizePictures(content);
  });

  // source: the first question of the first topic starts expanded
  const first = block.querySelector('.tabs-faq-accordion-item');
  if (first) first.open = true;

  tablist.addEventListener('click', (e) => {
    const button = e.target.closest('.tabs-faq-accordion-tab');
    if (button) selectTab(block, button);
  });

  tablist.addEventListener('keydown', (e) => {
    const keys = ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown', 'Home', 'End'];
    if (!keys.includes(e.key)) return;
    const tabs = [...tablist.querySelectorAll('.tabs-faq-accordion-tab')];
    const current = tabs.indexOf(document.activeElement);
    if (current < 0) return;
    e.preventDefault();
    let next;
    if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (current - 1 + tabs.length) % tabs.length;
    else next = (current + 1) % tabs.length;
    tabs[next].focus();
    selectTab(block, tabs[next]);
  });

  // one open question per topic (fallback for browsers without exclusive <details name>)
  block.addEventListener('toggle', (e) => {
    const item = e.target;
    if (!item.open || !item.classList || !item.classList.contains('tabs-faq-accordion-item')) return;
    item.parentElement.querySelectorAll(':scope > .tabs-faq-accordion-item[open]').forEach((other) => {
      if (other !== item) other.open = false;
    });
  }, true);

  block.prepend(tablist);
}
