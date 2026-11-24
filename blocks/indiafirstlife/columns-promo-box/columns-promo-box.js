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
  if (!col.querySelector('picture')) return false;
  const clone = col.cloneNode(true);
  clone.querySelectorAll('picture').forEach((p) => p.remove());
  return !clone.textContent.trim();
}

function isLinkOnly(p) {
  const links = [...p.querySelectorAll('a[href]')];
  return links.length > 0
    && p.textContent.trim() === links.map((a) => a.textContent).join('').trim();
}

export default function decorate(block) {
  [...block.children].forEach((row) => {
    row.classList.add('columns-promo-box-row');
    [...row.children].forEach((col) => {
      if (isImageOnly(col)) {
        col.classList.add('columns-promo-box-img-col');
        return;
      }
      col.classList.add('columns-promo-box-text-col');
      const heading = col.querySelector('h1, h2, h3, h4, h5, h6');
      if (heading) {
        let prev = heading.previousElementSibling;
        while (prev) {
          if (prev.tagName === 'P') prev.classList.add('columns-promo-box-eyebrow');
          prev = prev.previousElementSibling;
        }
      }
      const ctas = [...col.querySelectorAll(':scope > p')].filter(isLinkOnly);
      ctas.forEach((p) => p.classList.add('columns-promo-box-cta'));
      if (ctas.length > 1) {
        // group consecutive CTA paragraphs so they can sit on one line
        const group = document.createElement('div');
        group.className = 'columns-promo-box-ctas';
        ctas[0].before(group);
        group.append(...ctas);
      }
    });
  });
  optimizePictures(block);
}
