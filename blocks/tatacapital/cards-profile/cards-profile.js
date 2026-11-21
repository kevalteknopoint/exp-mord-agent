import { createOptimizedPicture } from '../../../scripts/aem.js';
import { moveInstrumentation } from '../../../scripts/scripts.js';

/*
 * Cards Profile
 * One row per profile card. Cells: portrait photo, text with a linked label
 * (e.g. "Personal Loan for Salaried Employees"). The label overlays the photo bottom
 * and the whole card is clickable.
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-profile-list';

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-profile-item';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((cell) => {
      if (cell.querySelector('picture') && !cell.textContent.trim()) cell.className = 'cards-profile-image';
      else if (!cell.textContent.trim() && !cell.children.length) cell.remove();
      else cell.className = 'cards-profile-label';
    });
    const link = li.querySelector('a');
    if (link) {
      link.classList.remove('button');
      link.closest('.button-container')?.classList.remove('button-container');
      link.classList.add('cards-profile-link');
    }
    ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const pic = createOptimizedPicture(img.src, img.alt, false, [{ width: '600' }]);
    moveInstrumentation(img, pic.querySelector('img'));
    img.closest('picture').replaceWith(pic);
  });

  block.textContent = '';
  block.append(ul);
}
