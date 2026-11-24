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
  const cols = [...(block.firstElementChild?.children || [])];
  block.classList.add(`columns-stat-chart-${cols.length}-cols`);

  [...block.children].forEach((row) => {
    row.classList.add('columns-stat-chart-row');
    [...row.children].forEach((col) => {
      const pic = col.querySelector('picture');
      if (pic) {
        const picWrapper = pic.closest('div');
        if (picWrapper && picWrapper.children.length === 1) {
          // picture is the only content in the column
          picWrapper.classList.add('columns-stat-chart-img-col');
        }
      }
      if (!col.classList.contains('columns-stat-chart-img-col')) {
        col.classList.add('columns-stat-chart-text-col');
        col.querySelectorAll(':scope > p').forEach((p) => {
          const strong = p.querySelector(':scope > strong');
          if (strong && strong.textContent.trim() === p.textContent.trim() && !p.querySelector('a')) {
            p.classList.add('columns-stat-chart-stat');
          }
        });
      }
    });
  });
  optimizePictures(block);
}
