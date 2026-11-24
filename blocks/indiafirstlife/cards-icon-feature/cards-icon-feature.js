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

function decorateBody(body) {
  const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) {
    let prev = heading.previousElementSibling;
    while (prev) {
      if (prev.tagName === 'P') prev.classList.add('cards-icon-feature-eyebrow');
      prev = prev.previousElementSibling;
    }
  }
  body.querySelectorAll(':scope > ul, :scope > ol').forEach((list) => {
    const items = [...list.children];
    const allLinks = items.length && items.every((li) => {
      const a = li.querySelector('a[href]');
      return a && li.textContent.trim() === a.textContent.trim();
    });
    list.classList.add(allLinks ? 'cards-icon-feature-links' : 'cards-icon-feature-bullets');
  });
}

/* below 768px the list is a swipeable row; dots show and set the current card */
function decorateDots(block, ul) {
  const cards = [...ul.children];
  if (cards.length < 2) return;
  const dots = document.createElement('div');
  dots.className = 'cards-icon-feature-dots';
  cards.forEach((card, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Show card ${i + 1} of ${cards.length}`);
    if (!i) dot.setAttribute('aria-current', 'true');
    dots.append(dot);
  });
  dots.addEventListener('click', (e) => {
    const dot = e.target.closest('button');
    if (!dot) return;
    const card = cards[[...dots.children].indexOf(dot)];
    ul.scrollTo({ left: card.offsetLeft - cards[0].offsetLeft, behavior: 'smooth' });
  });
  let ticking = false;
  ul.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const start = ul.scrollLeft + cards[0].offsetLeft;
      let current = 0;
      cards.forEach((card, i) => {
        if (Math.abs(card.offsetLeft - start) < Math.abs(cards[current].offsetLeft - start)) {
          current = i;
        }
      });
      if (ul.scrollLeft + ul.clientWidth >= ul.scrollWidth - 2) current = cards.length - 1;
      [...dots.children].forEach((dot, i) => {
        if (i === current) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    });
  }, { passive: true });
  block.append(dots);
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-icon-feature-list';
  const count = block.children.length;
  block.classList.add(`cards-icon-feature-${count}-items`);
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-icon-feature-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) {
        div.className = 'cards-icon-feature-card-image';
      } else if (!div.textContent.trim() && !div.querySelector('picture, img')) {
        // empty icon cell: keep it for the editor, hide it in CSS
        div.className = 'cards-icon-feature-card-image cards-icon-feature-card-empty';
      } else {
        div.className = 'cards-icon-feature-card-body';
        decorateBody(div);
      }
    });
    ul.append(li);
  });
  optimizePictures(ul);
  // content shape drives the look: "Step N" eyebrows, or link-list cards
  if (ul.querySelector('.cards-icon-feature-eyebrow')) block.classList.add('cards-icon-feature-has-eyebrow');
  if (ul.querySelector('.cards-icon-feature-links')) block.classList.add('cards-icon-feature-has-links');
  block.replaceChildren(ul);
  decorateDots(block, ul);
}
