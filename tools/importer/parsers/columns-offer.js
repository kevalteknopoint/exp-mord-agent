/* eslint-disable */
/* global WebImporter */

/**
 * Parser: columns-offer (Tata Capital)
 * Source: .check-loan-wrap
 * Columns block (no field hints): one row, three cells
 *   [H2 + paragraph + CTA | product image | highlights list + CTA]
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

function linkPara(document, link) {
  const p = document.createElement('p');
  const a = document.createElement('a');
  a.href = link.getAttribute('href');
  a.textContent = clean(link.textContent);
  p.appendChild(a);
  return p;
}

export default function parse(element, { document }) {
  const left = element.querySelector('.check-loan-eligibility-box-left') || element;
  const right = element.querySelector('.check-loan-eligibility-box-right') || element;

  // Cell 1: intro
  const intro = [];
  const heading = left.querySelector('.best-deals-heading, .heading36, h2');
  if (heading && clean(heading.textContent)) {
    const h2 = document.createElement('h2');
    h2.textContent = clean(heading.textContent);
    intro.push(h2);
  }
  left.querySelectorAll('.cmp-text p').forEach((p) => {
    const t = clean(p.textContent);
    if (!t) return;
    const np = document.createElement('p');
    np.textContent = t;
    intro.push(np);
  });
  const introCta = left.querySelector('a.check-pre-approve-btn[href], a.btn-blue[href]');
  if (introCta) intro.push(linkPara(document, introCta));

  // Cell 2: image
  const media = [];
  const srcImg = right.querySelector('img.check-loan-img, img');
  const src = srcImg && (srcImg.getAttribute('src') || srcImg.getAttribute('data-src'));
  if (src && !/src-validator/i.test(src)) {
    const img = document.createElement('img');
    img.src = abs(src);
    img.alt = srcImg.getAttribute('alt') || '';
    media.push(img);
  }

  // Cell 3: highlights + CTA
  const highlights = [];
  const sub = right.querySelector('.best-deals-subheading');
  if (sub && clean(sub.textContent)) {
    const h3 = document.createElement('h3');
    h3.textContent = clean(sub.textContent);
    highlights.push(h3);
  }
  const lis = [...right.querySelectorAll('.check-loan-eligibility-points li')];
  if (lis.length) {
    const ul = document.createElement('ul');
    lis.forEach((li) => {
      const t = clean(li.textContent);
      if (!t) return;
      const nli = document.createElement('li');
      nli.textContent = t;
      ul.appendChild(nli);
    });
    if (ul.children.length) highlights.push(ul);
  }
  const offerCta = right.querySelector('a.check-eligibility-btn[href], .card-body a[href]');
  if (offerCta) highlights.push(linkPara(document, offerCta));

  const cells = [[
    intro.length ? intro : '',
    media.length ? media : '',
    highlights.length ? highlights : '',
  ]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-offer', cells });
  element.replaceWith(block);
}
