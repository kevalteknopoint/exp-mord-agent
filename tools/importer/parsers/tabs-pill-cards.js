/* eslint-disable */
/* global WebImporter */

/**
 * Parser for tabs-pill-cards. Base: tabs
 * (xwalk model tabs-pill-cards-item: tab, image(+imageAlt), text).
 * Source: https://www.indiafirstlife.com/ — selector: .knowledgecenter .knowledgecenter-main
 * One row per card: [tab name | image | text (tag, linked title, author/date)].
 * Tab labels (span.d-tabs) and panels (.kldc-body) are paired by document order; hidden
 * panels are read too. Video cards have no href on the <a>; the link comes from
 * .kldc-card-head[data-video-link].
 * The "Knowledge Center" title (p.kldc-title) becomes an H2 before the block and the
 * View All link (a.adv-click) a paragraph after it (default content).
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

function textP(document, text) {
  const p = document.createElement('p');
  p.textContent = clean(text);
  return p;
}

export default function parse(element, { document, params }) {
  const base = (params && params.originalURL) || BASE_URL;
  const labels = Array.from(element.querySelectorAll('.kldc-type .d-tabs, .d-tabs'))
    .filter((l, i, arr) => arr.indexOf(l) === i);
  const panels = Array.from(element.querySelectorAll('.kldc-body'));

  const count = Math.max(labels.length, panels.length);
  const cells = [];
  for (let idx = 0; idx < count; idx += 1) {
    const label = labels[idx] ? clean(labels[idx].textContent) : `Tab ${idx + 1}`;
    const panel = panels[idx];
    if (!panel) continue;

    Array.from(panel.querySelectorAll('.kldc-card')).forEach((card) => {
      const link = card.querySelector('a');
      const head = card.querySelector('.kldc-card-head');
      const href = (link && link.getAttribute('href'))
        || (head && head.getAttribute('data-video-link'))
        || '';

      const img = resolveImg(card.querySelector('.kldc-card-head img'), base);
      const text = [];

      const tags = Array.from(card.querySelectorAll('.kldc-tagging .chip-text'))
        .map((t) => clean(t.textContent)).filter(Boolean);
      if (tags.length) text.push(textP(document, tags.join(', ')));

      const title = card.querySelector('.kldc-card-title');
      if (title && clean(title.textContent)) {
        const p = document.createElement('p');
        if (href) {
          const a = document.createElement('a');
          a.setAttribute('href', href);
          a.textContent = clean(title.textContent);
          p.appendChild(a);
        } else {
          p.textContent = clean(title.textContent);
        }
        text.push(p);
      }

      const views = card.querySelector('.views');
      if (views && clean(views.textContent)) text.push(textP(document, views.textContent));

      cells.push([
        fieldCell(document, 'tab', [document.createTextNode(label)]),
        img ? fieldCell(document, 'image', [img]) : '',
        fieldCell(document, 'text', text),
      ]);
    });
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'tabs-pill-cards', cells });

  const out = [];
  const heading = element.querySelector('.kldc-title');
  if (heading && clean(heading.textContent)) {
    const h2 = document.createElement('h2');
    h2.textContent = clean(heading.textContent);
    out.push(h2);
  }
  out.push(block);
  const viewAll = element.querySelector('a.adv-click');
  if (viewAll && viewAll.getAttribute('href')) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.setAttribute('href', viewAll.getAttribute('href'));
    a.textContent = clean(viewAll.textContent) || 'View All';
    p.appendChild(a);
    out.push(p);
  }
  element.replaceWith(...out);
}
