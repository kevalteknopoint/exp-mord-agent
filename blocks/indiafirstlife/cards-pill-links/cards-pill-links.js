import { createOptimizedPicture } from '../../../scripts/aem.js';
import { moveInstrumentation } from '../../../scripts/scripts.js';

function optimizePictures(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    // keep external (not yet uploaded) and SVG images as authored
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });
}

// number of pills visible before "View All"
const VISIBLE = 14;

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-pill-links-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-pill-links-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) {
        div.className = 'cards-pill-links-card-image';
      } else if (!div.textContent.trim() && !div.querySelector('picture, img')) {
        // empty image cell (link-only items): keep it for the editor, hide it in CSS
        div.className = 'cards-pill-links-card-image cards-pill-links-card-empty';
      } else {
        div.className = 'cards-pill-links-card-body';
      }
    });
    ul.append(li);
  });
  optimizePictures(ul);
  block.replaceChildren(ul);

  const items = [...ul.children];
  if (items.length > VISIBLE) {
    items.slice(VISIBLE).forEach((li) => li.classList.add('cards-pill-links-extra'));
    block.classList.add('cards-pill-links-collapsed');
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'cards-pill-links-toggle';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'View All';
    toggle.addEventListener('click', () => {
      const collapsed = block.classList.toggle('cards-pill-links-collapsed');
      toggle.setAttribute('aria-expanded', String(!collapsed));
      toggle.textContent = collapsed ? 'View All' : 'View Less';
    });
    block.append(toggle);
  }
}
