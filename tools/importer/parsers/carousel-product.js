/* eslint-disable */
/* global WebImporter */

/**
 * Parser for carousel-product. Base: carousel
 * (xwalk model carousel-product-item: media_image(+media_imageAlt), content_text).
 * Source: https://www.indiafirstlife.com/term-insurance-plans
 * Selector: .explore-our-term-plan-container .term-plan-main
 * One row per real slick slide (.explore-our-term-plan-cont-main, clones removed by cleanup):
 *  [product image | eyebrow p ("Products"), tag p (dropdownField), H3 plan name,
 *   description p, benefits ul, Calculate Premium link (bold), Learn More link].
 * The CF field labels (<dt>) and the duplicate h3.cmp-contentfragment__title are not imported.
 */
const BASE_URL = 'https://www.indiafirstlife.com/';

function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

function absUrl(url, base) {
  if (!url) return '';
  try { return new URL(url, base).href; } catch (e) { return url; }
}

function resolveImg(document, img, base) {
  if (!img) return null;
  let src = img.getAttribute('src');
  if (!src || src.startsWith('data:')) {
    src = img.getAttribute('data-src') || '';
    if (!src) {
      const srcset = img.getAttribute('srcset') || img.getAttribute('data-srcset');
      if (srcset) src = srcset.split(',')[0].trim().split(/\s+/)[0];
    }
    if (!src) {
      const source = img.closest('picture') && img.closest('picture').querySelector('source[srcset], source[data-srcset]');
      if (source) src = (source.getAttribute('srcset') || source.getAttribute('data-srcset')).split(',')[0].trim().split(/\s+/)[0];
    }
    if (!src) return null;
  }
  const out = document.createElement('img');
  out.setAttribute('src', src.startsWith('./') ? src : absUrl(src, base));
  out.setAttribute('alt', img.getAttribute('alt') || '');
  return out;
}

function fieldCell(document, field, nodes) {
  const list = nodes.filter(Boolean);
  if (!list.length) return '';
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${field} `));
  list.forEach((n) => frag.appendChild(n));
  return frag;
}

function textP(document, text) {
  const p = document.createElement('p');
  p.textContent = clean(text);
  return p;
}

function linkP(document, link, base, bold) {
  if (!link || !link.getAttribute('href') || !clean(link.textContent)) return null;
  const p = document.createElement('p');
  const a = document.createElement('a');
  a.setAttribute('href', absUrl(link.getAttribute('href'), base));
  a.textContent = clean(link.textContent);
  if (bold) {
    const strong = document.createElement('strong');
    strong.appendChild(a);
    p.appendChild(strong);
  } else {
    p.appendChild(a);
  }
  return p;
}

export default function parse(element, { document, params }) {
  const base = (params && params.originalURL) || BASE_URL;
  let slides = Array.from(element.querySelectorAll('.explore-our-term-plan-cont-main'))
    .filter((s) => !s.classList.contains('slick-cloned'));
  if (!slides.length) slides = Array.from(element.querySelectorAll('article')).map((a) => a.closest('.slick-slide') || a);

  const cells = [];
  slides.forEach((slide) => {
    const img = resolveImg(document, slide.querySelector('.explore-our-term-plan-container-section1 img, picture img, img'), base);
    const article = slide.querySelector('article') || slide;
    const text = [];

    const eyebrow = slide.querySelector('.explore-our-term-plan-product-text');
    if (eyebrow && clean(eyebrow.textContent)) text.push(textP(document, eyebrow.textContent));

    const tag = article.querySelector('.cmp-contentfragment__element--dropdownField dd');
    if (tag && clean(tag.textContent)) text.push(textP(document, tag.textContent));

    const nameEl = article.querySelector('.cmp-contentfragment__element--productName .cmp-contentfragment__element-value')
      || article.querySelector('.cmp-contentfragment__title');
    if (nameEl && clean(nameEl.textContent)) {
      const h3 = document.createElement('h3');
      h3.textContent = clean(nameEl.textContent);
      text.push(h3);
    }

    const desc = article.querySelector('.cmp-contentfragment__element--productDescription dd');
    if (desc) {
      const paras = Array.from(desc.querySelectorAll(':scope > p')).filter((p) => clean(p.textContent));
      if (paras.length) paras.forEach((p) => text.push(textP(document, p.textContent)));
      else if (clean(desc.textContent)) text.push(textP(document, desc.textContent));
    }

    const benefits = article.querySelector('.cmp-contentfragment__element--productBenefits ul');
    if (benefits) {
      const ul = document.createElement('ul');
      Array.from(benefits.querySelectorAll('li')).forEach((li) => {
        if (!clean(li.textContent)) return;
        const item = document.createElement('li');
        item.textContent = clean(li.textContent);
        ul.appendChild(item);
      });
      if (ul.children.length) text.push(ul);
    }

    // Calculate Premium (primary, bold) then Learn More
    const calc = article.querySelector('.cmp-contentfragment__element--porductDetailPageUrl a[href], .cmp-contentfragment__element--productDetailPageUrl a[href]');
    const learn = article.querySelector('.cmp-contentfragment__element--productBuyNowUrlAndCtaText a[href]');
    text.push(linkP(document, calc, base, true));
    text.push(linkP(document, learn, base, false));

    cells.push([
      img ? fieldCell(document, 'media_image', [img]) : '',
      fieldCell(document, 'content_text', text),
    ]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-product', cells });
  element.replaceWith(block);
}
