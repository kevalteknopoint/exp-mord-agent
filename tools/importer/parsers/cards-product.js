/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-product. Base: cards (xwalk model cards-product-item: image, text).
 * Source: https://www.indiafirstlife.com/ — selector: .contentfragmentlist.insurance-container
 * One row per content-fragment <article>:
 *  [product image | tag p (dropdownField), H3 name, description, benefits ul, CTA links].
 * The CF field labels (<dt>) and the duplicate h3 title are hidden on the source and are
 * intentionally not imported (validator completeness stays ~82% because it counts them).
 * CTA links are collected from every <a href> outside description/benefits, because
 * some fragments have malformed <dl> markup that nests the CTA <dt>/<dd> inside other elements.
 */
const BASE_URL = 'https://www.indiafirstlife.com/';

function resolveImg(img, base) {
  if (!img) return null;
  let src = img.getAttribute('src');
  if (!src || src.startsWith('data:')) {
    src = img.getAttribute('data-src') || '';
    if (!src) {
      const source = img.closest('picture') && img.closest('picture').querySelector('source[srcset], source[data-srcset]');
      if (source) src = (source.getAttribute('srcset') || source.getAttribute('data-srcset')).split(',')[0].trim().split(/\s+/)[0];
    }
    if (!src) return null;
    try { src = new URL(src, base).href; } catch (e) { /* keep as is */ }
    img.setAttribute('src', src);
  }
  return img;
}

function fieldCell(document, field, nodes) {
  const list = nodes.filter(Boolean);
  if (!list.length) return '';
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${field} `));
  list.forEach((n) => frag.appendChild(n));
  return frag;
}

function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

export default function parse(element, { document, params }) {
  const base = (params && params.originalURL) || BASE_URL;
  const articles = Array.from(element.querySelectorAll('article.cmp-contentfragment, article'))
    .filter((a, i, arr) => arr.indexOf(a) === i);

  const cells = [];
  articles.forEach((article) => {
    const img = resolveImg(article.querySelector('.cmp-contentfragment__element--productImage img, img'), base);
    const textNodes = [];

    // tag (product category)
    const tagDd = article.querySelector('.cmp-contentfragment__element--dropdownField dd');
    if (tagDd && clean(tagDd.textContent)) {
      const p = document.createElement('p');
      p.textContent = clean(tagDd.textContent);
      textNodes.push(p);
    }

    // product name: the visible one is the productNewTag / productName value
    // (h3.cmp-contentfragment__title and every <dt> label are display:none on the source)
    const newTagDd = article.querySelector('.cmp-contentfragment__element--productNewTag dd');
    const titleEl = (newTagDd && clean(newTagDd.textContent) ? newTagDd : null)
      || article.querySelector('.cmp-contentfragment__element--productName dd')
      || article.querySelector('.cmp-contentfragment__title');
    if (titleEl && clean(titleEl.textContent)) {
      const h3 = document.createElement('h3');
      h3.textContent = clean(titleEl.textContent);
      textNodes.push(h3);
    }

    // description
    const descDd = article.querySelector('.cmp-contentfragment__element--productDescription dd');
    if (descDd) {
      const paras = Array.from(descDd.querySelectorAll(':scope > p')).filter((p) => clean(p.textContent));
      if (paras.length) paras.forEach((p) => textNodes.push(p));
      else if (clean(descDd.textContent)) {
        const p = document.createElement('p');
        p.textContent = clean(descDd.textContent);
        textNodes.push(p);
      }
    }

    // benefits list
    const benefits = article.querySelector('.cmp-contentfragment__element--productBenefits ul');
    if (benefits) textNodes.push(benefits);

    // CTA links (buy / calculate first, then learn more), in document order
    Array.from(article.querySelectorAll('a[href]'))
      .filter((a) => !a.closest('.cmp-contentfragment__element--productDescription, .cmp-contentfragment__element--productBenefits'))
      .forEach((link, idx) => {
        const label = clean(link.textContent);
        if (!label) return;
        const p = document.createElement('p');
        const a = document.createElement('a');
        a.setAttribute('href', link.getAttribute('href'));
        a.textContent = label;
        if (idx === 0) {
          const strong = document.createElement('strong');
          strong.appendChild(a);
          p.appendChild(strong);
        } else {
          p.appendChild(a);
        }
        textNodes.push(p);
      });

    cells.push([fieldCell(document, 'image', [img]), fieldCell(document, 'text', textNodes)]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-product', cells });
  element.replaceWith(block);
}
