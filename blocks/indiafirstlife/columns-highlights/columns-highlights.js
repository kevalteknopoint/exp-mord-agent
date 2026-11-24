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
  [...block.children].forEach((row) => {
    row.classList.add('columns-highlights-row');
    [...row.children].forEach((col) => {
      const list = col.querySelector(':scope > ul, :scope > ol');
      if (list) {
        col.classList.add('columns-highlights-list-col');
        list.classList.add('columns-highlights-list');
        [...list.children].forEach((li) => li.classList.add('columns-highlights-item'));
        // optional decorative image authored with the list
        col.querySelectorAll(':scope > p').forEach((p) => {
          if (p.querySelector('picture') && !p.textContent.trim()) p.classList.add('columns-highlights-decor');
        });
      } else {
        col.classList.add('columns-highlights-text-col');
      }
    });
  });
  optimizePictures(block);
}
