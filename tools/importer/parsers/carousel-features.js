/* eslint-disable */
/* global WebImporter */

/**
 * Parser: carousel-features (Tata Capital)
 * Source: .instant-personal-slider
 * Item model fields: media_image (reference), content_text (richtext)
 * One row per feature card: [icon image | H3 title + description].
 * Source icons are icon-font glyphs (no image), so the image cell is usually empty.
 */
const ORIGIN = 'https://www.tatacapital.com';

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

function abs(u) {
  if (!u) return '';
  if (u.startsWith('//')) return `https:${u}`;
  if (u.startsWith('/')) return `${ORIGIN}${u}`;
  return u;
}

export default function parse(element, { document }) {
  const cells = [];
  const items = [...element.querySelectorAll('li.key-features-card')]
    .filter((li) => !li.classList.contains('slick-cloned') && !li.closest('.slick-cloned'));

  items.forEach((item) => {
    // image cell
    let imageCell = '';
    const srcImg = item.querySelector('.instant-top img, img');
    if (srcImg && srcImg.getAttribute('src')) {
      const img = document.createElement('img');
      img.src = abs(srcImg.getAttribute('src'));
      img.alt = srcImg.getAttribute('alt') || '';
      const f = document.createDocumentFragment();
      f.appendChild(document.createComment(' field:media_image '));
      f.appendChild(img);
      imageCell = f;
    }

    // text cell
    const textFrag = document.createDocumentFragment();
    let hasText = false;
    const title = item.querySelector('.key-feature-card-title, h3');
    if (title && clean(title.textContent)) {
      const h3 = document.createElement('h3');
      h3.textContent = clean(title.textContent);
      textFrag.appendChild(h3);
      hasText = true;
    }
    const desc = item.querySelector('.cmp-teaser__description');
    if (desc) {
      const paras = [...desc.querySelectorAll('p')];
      if (paras.length) {
        paras.forEach((p) => {
          if (!clean(p.textContent)) return;
          const np = document.createElement('p');
          np.innerHTML = p.innerHTML;
          textFrag.appendChild(np);
          hasText = true;
        });
      } else if (clean(desc.textContent)) {
        const np = document.createElement('p');
        np.textContent = clean(desc.textContent);
        textFrag.appendChild(np);
        hasText = true;
      }
    }
    if (hasText) textFrag.insertBefore(document.createComment(' field:content_text '), textFrag.firstChild);

    cells.push([imageCell, hasText ? textFrag : '']);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-features', cells });
  element.replaceWith(block);
}
