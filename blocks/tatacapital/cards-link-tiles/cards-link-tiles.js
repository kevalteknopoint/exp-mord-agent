import { createOptimizedPicture } from '../../../scripts/aem.js';
import { moveInstrumentation } from '../../../scripts/scripts.js';

/*
 * Cards Link Tiles
 * One row per tile. Cells: optional image/icon, text with a link (the whole tile is clickable).
 * Shows the first 6 tiles; a "Read More" / "Read Less" toggle reveals the rest.
 */

const VISIBLE = 6;

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-link-tiles-list';
  ul.id = `cards-link-tiles-${Math.random().toString(36).slice(2, 8)}`;

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-link-tiles-item';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((cell) => {
      if (cell.querySelector('picture') && !cell.textContent.trim()) cell.className = 'cards-link-tiles-image';
      else if (!cell.textContent.trim() && !cell.children.length) cell.remove();
      else cell.className = 'cards-link-tiles-body';
    });
    const link = li.querySelector('a');
    if (link) {
      link.classList.remove('button');
      link.closest('.button-container')?.classList.remove('button-container');
      link.classList.add('cards-link-tiles-link');
    }
    ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const pic = createOptimizedPicture(img.src, img.alt, false, [{ width: '200' }]);
    moveInstrumentation(img, pic.querySelector('img'));
    img.closest('picture').replaceWith(pic);
  });

  block.textContent = '';
  block.append(ul);

  const items = [...ul.children];
  if (items.length > VISIBLE) {
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'cards-link-tiles-toggle button';
    toggle.setAttribute('aria-controls', ul.id);
    const setExpanded = (expanded) => {
      toggle.setAttribute('aria-expanded', expanded);
      toggle.textContent = expanded ? 'Read Less' : 'Read More';
      items.forEach((li, i) => { li.hidden = !expanded && i >= VISIBLE; });
    };
    toggle.addEventListener('click', () => setExpanded(toggle.getAttribute('aria-expanded') !== 'true'));
    setExpanded(false);
    const wrap = document.createElement('div');
    wrap.className = 'cards-link-tiles-toggle-wrap';
    wrap.append(toggle);
    block.append(wrap);
  }
}
