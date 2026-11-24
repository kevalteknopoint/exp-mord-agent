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

function isImageOnly(col) {
  const pic = col.querySelector('picture');
  if (!pic) return false;
  const clone = col.cloneNode(true);
  clone.querySelectorAll('picture').forEach((p) => p.remove());
  return !clone.textContent.trim();
}

export default function decorate(block) {
  const cols = [...(block.firstElementChild?.children || [])];
  block.classList.add(`columns-media-${cols.length}-cols`);

  [...block.children].forEach((row) => {
    row.classList.add('columns-media-row');
    [...row.children].forEach((col, idx) => {
      if (isImageOnly(col)) {
        col.classList.add('columns-media-img-col');
        if (idx === 0) row.classList.add('columns-media-row-img-first');
      } else {
        col.classList.add('columns-media-text-col');
        // numbered step lists (e.g. "How does a term plan work")
        col.querySelectorAll(':scope > ol').forEach((ol) => ol.classList.add('columns-media-steps'));
      }
    });
    // row looks: text only (heading beside small print), numbered steps, heading-led intro
    if (!row.querySelector('.columns-media-img-col')) {
      row.classList.add('columns-media-row-text-only');
    } else if (row.querySelector('.columns-media-steps')) {
      row.classList.add('columns-media-row-steps');
    } else if (row.querySelector('.columns-media-text-col > :is(h1, h2, h3):first-child')) {
      row.classList.add('columns-media-row-intro');
    }
  });
  optimizePictures(block);
}
