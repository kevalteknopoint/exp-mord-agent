/* eslint-disable */
/* global WebImporter */

/**
 * Parser for carousel-icon-cards. Base: carousel
 * (xwalk model carousel-icon-cards-item: media_image(+media_imageAlt), content_text).
 * Sources / selectors:
 *  - https://www.indiafirstlife.com/ : .calci-card-section .calci-card-section__wrapper
 *  - https://www.indiafirstlife.com/term-insurance-plans : .banner-cards-carousel
 *    | .calci-card-section__wrapper:not(:has(> #container-82c21637f3)) | #benefits .how-to-buy-main
 * One row per real slide teaser (.cmp-teaser; slick clones skipped):
 *  [icon | optional eyebrow p (pretitle, e.g. "Step 1"), H3 title (linked when the whole
 *   teaser is wrapped in a.cmp-teaser__link), description paragraphs / bullet list, CTA links].
 * Shapes handled: calculator cards (H3 + Calculate CTA), coverage link tiles (a.cmp-teaser__link
 * > p.cmp-teaser__title), benefit / persona cards (H3 or p title + paragraphs with inline links),
 * "Step N" cards, bullet-list cards (ul > li > p, empty li dropped).
 */
const BASE_URL = 'https://www.indiafirstlife.com/';

function clean(text) {
  return (text || '').replace(/[\s ]+/g, ' ').trim();
}

function absUrl(url, base) {
  if (!url) return '';
  if (/^(#|mailto:|tel:|javascript:)/i.test(url)) return url;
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

/** Copies inline content (text, a, strong/em/sup), dropping images, br and &nbsp; padding. */
function copyInline(document, from, to, base) {
  Array.from(from.childNodes).forEach((n) => {
    if (n.nodeType === 3) {
      to.appendChild(document.createTextNode(n.textContent.replace(/ /g, ' ')));
    } else if (n.nodeType === 1) {
      if (n.tagName === 'BR' || n.tagName === 'IMG' || n.tagName === 'PICTURE') return;
      if (n.tagName === 'A') {
        const a = document.createElement('a');
        a.setAttribute('href', absUrl(n.getAttribute('href'), base));
        a.textContent = clean(n.textContent);
        if (a.textContent) to.appendChild(a);
      } else if (/^(B|STRONG|EM|I|U|SUP|SUB)$/.test(n.tagName)) {
        const tag = n.tagName === 'B' ? 'strong' : n.tagName === 'I' ? 'em' : n.tagName.toLowerCase();
        const el = document.createElement(tag);
        copyInline(document, n, el, base);
        if (clean(el.textContent)) to.appendChild(el);
      } else {
        copyInline(document, n, to, base);
      }
    }
  });
  return to;
}

function descriptionNodes(document, desc, base) {
  const out = [];
  if (!desc) return out;
  Array.from(desc.children).forEach((child) => {
    if (child.tagName === 'UL' || child.tagName === 'OL') {
      const list = document.createElement(child.tagName.toLowerCase());
      Array.from(child.children).filter((li) => li.tagName === 'LI').forEach((li) => {
        const item = copyInline(document, li, document.createElement('li'), base);
        if (clean(item.textContent)) list.appendChild(item);
      });
      if (list.children.length) out.push(list);
    } else if (clean(child.textContent)) {
      out.push(copyInline(document, child, document.createElement('p'), base));
    }
  });
  if (!out.length && clean(desc.textContent)) {
    const p = document.createElement('p');
    p.textContent = clean(desc.textContent);
    out.push(p);
  }
  return out;
}

export default function parse(element, { document, params }) {
  const base = (params && params.originalURL) || BASE_URL;
  let items = Array.from(element.querySelectorAll('.cmp-teaser'));
  if (!items.length) items = Array.from(element.querySelectorAll('.calci-card, .teaser'));
  items = items.filter((item) => !item.closest('.slick-cloned'));

  const cells = [];
  items.forEach((item) => {
    const img = resolveImg(document, item.querySelector('.cmp-teaser__image img, img'), base);
    const textNodes = [];

    const pretitle = item.querySelector('.cmp-teaser__pretitle');
    const title = item.querySelector('.cmp-teaser__title');
    let titleText = title ? clean(title.textContent) : '';
    if (pretitle && clean(pretitle.textContent)) {
      if (!titleText && /^H[1-6]$/.test(pretitle.tagName)) {
        titleText = clean(pretitle.textContent);
      } else {
        const p = document.createElement('p');
        p.textContent = clean(pretitle.textContent);
        textNodes.push(p);
      }
    }
    if (titleText) {
      const h3 = document.createElement('h3');
      const wrapLink = item.querySelector('a.cmp-teaser__link[href]')
        || (title && title.querySelector('a[href]'));
      if (wrapLink) {
        const a = document.createElement('a');
        a.setAttribute('href', absUrl(wrapLink.getAttribute('href'), base));
        a.textContent = titleText;
        h3.appendChild(a);
      } else {
        h3.textContent = titleText;
      }
      textNodes.push(h3);
    }

    descriptionNodes(document, item.querySelector('.cmp-teaser__description'), base)
      .forEach((n) => textNodes.push(n));

    item.querySelectorAll('.cmp-teaser__action-container a[href]').forEach((link) => {
      const label = clean(link.textContent);
      if (!label) return;
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.setAttribute('href', absUrl(link.getAttribute('href'), base));
      a.textContent = label;
      p.appendChild(a);
      textNodes.push(p);
    });

    if (!img && !textNodes.length) return;
    cells.push([
      img ? fieldCell(document, 'media_image', [img]) : '',
      fieldCell(document, 'content_text', textNodes),
    ]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-icon-cards', cells });
  element.replaceWith(block);
}
