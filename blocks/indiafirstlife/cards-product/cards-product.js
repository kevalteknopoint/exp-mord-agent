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

/**
 * Below 1025px the source shows the cards as a swipeable slider with dots
 * (1 card per view on mobile, 2.1 on tablet). The list scrolls natively (CSS
 * scroll-snap); the dots follow the scroll position and scroll to a card on click.
 */
function decorateSlider(block, list) {
  const cards = [...list.children];
  if (cards.length < 2) return;
  const dots = document.createElement('div');
  dots.className = 'cards-product-dots';
  dots.setAttribute('role', 'tablist');
  cards.forEach((card, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'cards-product-dot';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `${i + 1} of ${cards.length}`);
    dot.dataset.index = i;
    dots.append(dot);
  });

  const setActive = (index) => {
    [...dots.children].forEach((dot, i) => {
      const active = i === index;
      dot.classList.toggle('active', active);
      dot.setAttribute('aria-selected', active);
      dot.tabIndex = active ? 0 : -1;
    });
  };

  const currentIndex = () => {
    if (list.scrollLeft + list.clientWidth >= list.scrollWidth - 2) return cards.length - 1;
    const start = list.getBoundingClientRect().left;
    let nearest = 0;
    let best = Infinity;
    cards.forEach((card, i) => {
      const dist = Math.abs(card.getBoundingClientRect().left - start);
      if (dist < best) {
        best = dist;
        nearest = i;
      }
    });
    return nearest;
  };

  dots.addEventListener('click', (e) => {
    const dot = e.target.closest('.cards-product-dot');
    if (!dot) return;
    const index = Number(dot.dataset.index);
    list.scrollTo({ left: cards[index].offsetLeft - cards[0].offsetLeft, behavior: 'smooth' });
    setActive(index);
  });

  let ticking = false;
  list.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      setActive(currentIndex());
      ticking = false;
    });
  }, { passive: true });

  setActive(0);
  block.append(dots);
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-product-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-product-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) {
        div.className = 'cards-product-card-image';
      } else if (!div.textContent.trim() && !div.querySelector('picture, img')) {
        // empty image cell (link-only items): keep it for the editor, hide it in CSS
        div.className = 'cards-product-card-image cards-product-card-empty';
      } else {
        div.className = 'cards-product-card-body';
      }
    });
    const body = li.querySelector('.cards-product-card-body');
    if (body) {
      const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
      if (heading) {
        let prev = heading.previousElementSibling;
        while (prev) {
          if (prev.tagName === 'P') prev.classList.add('cards-product-tag');
          prev = prev.previousElementSibling;
        }
      }
      body.querySelectorAll(':scope > p').forEach((p) => {
        const links = p.querySelectorAll('a[href]');
        if (links.length && p.textContent.trim() === [...links].map((a) => a.textContent).join('').trim()) {
          p.classList.add('cards-product-cta');
        } else if (!p.classList.contains('cards-product-tag')) {
          p.classList.add('cards-product-desc');
        }
      });
      // first CTA is the buy action (filled), the next one the "Learn More" link (outlined)
      body.querySelectorAll(':scope > .cards-product-cta').forEach((p, i) => {
        p.classList.add(i === 0 ? 'cards-product-cta-buy' : 'cards-product-cta-more');
      });
      body.querySelectorAll(':scope > ul').forEach((ul2) => ul2.classList.add('cards-product-benefits'));
    }
    ul.append(li);
  });
  optimizePictures(ul);
  block.replaceChildren(ul);
  decorateSlider(block, ul);
}
