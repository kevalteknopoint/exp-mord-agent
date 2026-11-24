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

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-stats-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-stats-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) {
        div.className = 'cards-stats-card-image';
      } else if (!div.textContent.trim() && !div.querySelector('picture, img')) {
        // empty image cell (link-only items): keep it for the editor, hide it in CSS
        div.className = 'cards-stats-card-image cards-stats-card-empty';
      } else {
        div.className = 'cards-stats-card-body';
      }
    });
    const body = li.querySelector('.cards-stats-card-body');
    if (body) {
      body.querySelectorAll(':scope > p').forEach((p) => {
        const strong = p.querySelector(':scope > strong');
        if (strong && strong.textContent.trim() === p.textContent.trim()) p.classList.add('cards-stats-value');
        else p.classList.add('cards-stats-caption');
      });
    }
    ul.append(li);
  });
  optimizePictures(ul);
  block.replaceChildren(ul);
}
