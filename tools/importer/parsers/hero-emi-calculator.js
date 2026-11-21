/* eslint-disable */
/* global WebImporter */

/**
 * Parser: hero-emi-calculator (Tata Capital)
 * Source: .banner-calc.teaser
 * Model fields: image (reference), text (richtext), calculator (richtext)
 * Rows: 1) banner image, 2) H1 + highlights + rating link, 3) calculator heading + CTA.
 */
const ORIGIN = 'https://www.tatacapital.com';

function abs(url) {
  if (!url) return '';
  const u = url.trim().split(/\s+/)[0];
  if (u.startsWith('//')) return `https:${u}`;
  if (u.startsWith('/')) return `${ORIGIN}${u}`;
  return u;
}

function hint(frag, name, document) {
  frag.appendChild(document.createComment(` field:${name} `));
}

export default function parse(element, { document }) {
  const cells = [];

  // Row 1: banner image (desktop <source> is the real banner; the <img> is a placeholder)
  const picture = element.querySelector('picture.banner-clip-img, picture');
  let imgSrc = '';
  if (picture) {
    const desktop = picture.querySelector('source[media*="1200"]') || picture.querySelector('source[srcset]');
    if (desktop) imgSrc = abs(desktop.getAttribute('srcset'));
    if (!imgSrc) {
      const pimg = picture.querySelector('img');
      if (pimg) imgSrc = abs(pimg.getAttribute('src'));
    }
  }
  if (imgSrc) {
    const img = document.createElement('img');
    img.src = imgSrc;
    img.alt = '';
    const frag = document.createDocumentFragment();
    hint(frag, 'image', document);
    frag.appendChild(img);
    cells.push([frag]);
  } else {
    cells.push(['']);
  }

  // Row 2: mobile banner (source <source> used below 1200px), optional
  const mobile = picture && picture.querySelector('source[media*="767"], source[media*="768"]');
  const mobileSrc = mobile ? abs(mobile.getAttribute('srcset')) : '';
  if (mobileSrc && mobileSrc !== imgSrc) {
    const img = document.createElement('img');
    img.src = mobileSrc;
    img.alt = '';
    const frag = document.createDocumentFragment();
    hint(frag, 'mobileImage', document);
    frag.appendChild(img);
    cells.push([frag]);
  } else {
    cells.push(['']);
  }

  // Row 3: heading (keeps the bold half, see transformers onLoad), highlights, rating link
  const textFrag = document.createDocumentFragment();
  hint(textFrag, 'text', document);
  const h1 = element.querySelector('.calc-banner-text h1, h1');
  if (h1) {
    const h = document.createElement('h1');
    h1.childNodes.forEach((n) => {
      if ((n.nodeName === 'STRONG' || n.nodeName === 'B') && n.textContent.trim()) {
        const s = document.createElement('b');
        s.textContent = n.textContent.replace(/\s+/g, ' ').trim();
        h.append(' ', s);
      } else if (n.nodeType === 3 || n.nodeType === 1) {
        h.append(n.textContent.replace(/\s+/g, ' '));
      }
    });
    h.innerHTML = h.innerHTML.replace(/\s+/g, ' ').trim();
    textFrag.appendChild(h);
  }
  const list = element.querySelector('.calc-banner-text ul');
  if (list) {
    const ul = document.createElement('ul');
    [...list.querySelectorAll(':scope > li')].forEach((li) => {
      const t = li.textContent.replace(/\s+/g, ' ').trim();
      if (!t) return;
      const nli = document.createElement('li');
      nli.textContent = t;
      ul.appendChild(nli);
    });
    if (ul.children.length) textFrag.appendChild(ul);
  }
  const rating = element.querySelector('a.banner-rating-review');
  if (rating) {
    const label = [...rating.querySelectorAll('.rating-texts')]
      .map((s) => s.textContent.replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .join(' ')
      .replace(/\(\s+/g, '(');
    if (label) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = rating.getAttribute('href');
      a.textContent = label;
      p.appendChild(a);
      textFrag.appendChild(p);
    }
  }
  cells.push([textFrag]);

  // Row 3: calculator heading + CTA (inputs/result are built by the block)
  const calcFrag = document.createDocumentFragment();
  hint(calcFrag, 'calculator', document);
  const calcWrap = element.querySelector('.banner-calc-wrap');
  const calcTitle = calcWrap && calcWrap.querySelector('.semibold');
  if (calcTitle && calcTitle.textContent.trim()) {
    const h2 = document.createElement('h2');
    h2.textContent = calcTitle.textContent.replace(/\s+/g, ' ').trim();
    calcFrag.appendChild(h2);
  }
  const cta = (calcWrap || element).querySelector('a.btn-blue');
  if (cta) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = cta.getAttribute('href');
    a.textContent = cta.textContent.replace(/\s+/g, ' ').trim();
    p.appendChild(a);
    calcFrag.appendChild(p);
  }
  cells.push([calcFrag]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-emi-calculator', cells });
  element.replaceWith(block);
}
