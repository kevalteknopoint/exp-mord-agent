/* eslint-disable */
/* global WebImporter */

/**
 * Parser: tabs-vertical (Tata Capital)
 * Source: .who-can-take-loan-tabs .cmp-tabs
 * Item model fields: title (text), content_heading (text), content_headingType (select, collapsed),
 *   content_image (reference), content_richtext (richtext)
 * One row per tab: [tab label | heading + image + paragraphs/CTA].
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

function hint(frag, name, document) {
  frag.appendChild(document.createComment(` field:${name} `));
}

export default function parse(element, { document }) {
  const cells = [];
  const tabs = [...element.querySelectorAll('.cmp-tabs__tablist [role="tab"], .cmp-tabs__tab')]
    .filter((t, i, arr) => arr.indexOf(t) === i);
  const panels = [...element.querySelectorAll('.cmp-tabs__tabpanel')];

  tabs.forEach((tab, i) => {
    const controls = tab.getAttribute('aria-controls');
    const panel = (controls && panels.find((p) => p.id === controls)) || panels[i];
    const label = clean(tab.textContent);
    if (!label) return;

    const titleFrag = document.createDocumentFragment();
    hint(titleFrag, 'title', document);
    titleFrag.appendChild(document.createTextNode(label));

    const content = document.createDocumentFragment();
    let hasContent = false;
    if (panel) {
      const heading = panel.querySelector('.right-loan-tabs h3, h3, h4');
      if (heading && clean(heading.textContent)) {
        hint(content, 'content_heading', document);
        const h3 = document.createElement('h3');
        h3.textContent = clean(heading.textContent);
        content.appendChild(h3);
        hasContent = true;
      }

      const srcImg = panel.querySelector('.right-loan-img img.desktop-img') || panel.querySelector('.right-loan-img img, img');
      const src = srcImg && (srcImg.getAttribute('src') || srcImg.getAttribute('data-src'));
      if (src && !/src-validator/i.test(src)) {
        hint(content, 'content_image', document);
        const img = document.createElement('img');
        img.src = abs(src);
        img.alt = srcImg.getAttribute('alt') || '';
        content.appendChild(img);
        hasContent = true;
      }

      const rich = [];
      const desc = panel.querySelector('.cmp-teaser__description');
      if (desc) {
        desc.querySelectorAll('p, ul, ol').forEach((n) => {
          if (n.parentElement.closest('ul, ol') && n.parentElement.closest('ul, ol') !== n) return;
          if (!clean(n.textContent)) return;
          const c = n.cloneNode(true);
          c.removeAttribute('class');
          rich.push(c);
        });
      }
      panel.querySelectorAll('.button a[href], a.btn-blue[href]').forEach((link) => {
        if (rich.some((r) => r.contains && r.textContent.includes(clean(link.textContent)) && r.querySelector && r.querySelector(`a[href="${link.getAttribute('href')}"]`))) return;
        const p = document.createElement('p');
        const a = document.createElement('a');
        a.href = link.getAttribute('href');
        a.textContent = clean(link.textContent);
        p.appendChild(a);
        rich.push(p);
      });
      if (rich.length) {
        hint(content, 'content_richtext', document);
        rich.forEach((r) => content.appendChild(r));
        hasContent = true;
      }
    }

    cells.push([titleFrag, hasContent ? content : '']);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'tabs-vertical', cells });
  element.replaceWith(block);
}
