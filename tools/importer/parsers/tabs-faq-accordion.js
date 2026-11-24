/* eslint-disable */
/* global WebImporter */

/**
 * Parser for tabs-faq-accordion. Base: tabs
 * (xwalk model tabs-faq-accordion-item: title, content_richtext).
 * Sources / selectors:
 *  - https://www.indiafirstlife.com/ : .faq-component .tabs.panelcontainer
 *  - https://www.indiafirstlife.com/term-insurance-plans : .faq-component .tabs.panelcontainer
 * One row per tab: [tab label | repeated H3 question + answer content].
 * Every panel is read from the DOM (inactive panels are only hidden by CSS); panels are
 * paired to tabs by id (tab id = panel id + "-tab"), falling back to document order.
 * The hidden CF "Answer" <dt> labels are not imported.
 * Answer tables (term page): md2jcr drops the first row of a table nested in a richtext
 * cell (and loses section rows), so tables are converted to a lossless list structure:
 *  - single-cell (colspan) rows -> section heading paragraph (h5 kept)
 *  - all-<th> header row -> bold "H1 – H2" paragraph (2 columns) or inline "Hn:" labels (3+)
 *  - data rows -> <li><strong>first cell</strong> – rest</li>
 * Images are stripped from answers (xwalk richtext cannot hold images).
 */
const BASE_URL = 'https://www.indiafirstlife.com/';

function fieldCell(document, field, nodes) {
  const list = nodes.filter(Boolean);
  if (!list.length) return '';
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${field} `));
  list.forEach((n) => frag.appendChild(n));
  return frag;
}

function clean(text) {
  return (text || '').replace(/[\s ]+/g, ' ').trim();
}

function absUrl(url, base) {
  if (!url) return '';
  if (/^(#|mailto:|tel:|javascript:)/i.test(url)) return url;
  try { return new URL(url, base).href; } catch (e) { return url; }
}

/** Copies inline content; block children (p, div, h*) are joined with <br>; lists are skipped. */
function copyInline(document, from, to, base) {
  let first = true;
  Array.from(from.childNodes).forEach((n) => {
    if (n.nodeType === 3) {
      if (clean(n.textContent)) {
        to.appendChild(document.createTextNode(n.textContent.replace(/[\s ]+/g, ' ')));
        first = false;
      }
      return;
    }
    if (n.nodeType !== 1) return;
    const tag = n.tagName;
    if (/^(IMG|PICTURE|UL|OL|TABLE|SCRIPT|STYLE)$/.test(tag)) return;
    if (tag === 'BR') {
      if (!first) to.appendChild(document.createElement('br'));
      return;
    }
    if (/^(P|DIV|H[1-6])$/.test(tag)) {
      if (!clean(n.textContent)) return;
      if (!first) to.appendChild(document.createElement('br'));
      copyInline(document, n, to, base);
      first = false;
      return;
    }
    let el;
    if (tag === 'A') {
      el = document.createElement('a');
      el.setAttribute('href', absUrl(n.getAttribute('href'), base));
    } else if (tag === 'B' || tag === 'STRONG') el = document.createElement('strong');
    else if (tag === 'I' || tag === 'EM') el = document.createElement('em');
    else if (/^(SUP|SUB|U)$/.test(tag)) el = document.createElement(tag.toLowerCase());
    if (!el) {
      copyInline(document, n, to, base);
      first = false;
      return;
    }
    copyInline(document, n, el, base);
    if (clean(el.textContent)) {
      to.appendChild(el);
      first = false;
    }
  });
  while (to.lastChild && to.lastChild.nodeType === 1 && to.lastChild.tagName === 'BR') to.lastChild.remove();
  return to;
}

function copyList(document, list, base) {
  const out = document.createElement(list.tagName.toLowerCase());
  Array.from(list.children).filter((li) => li.tagName === 'LI').forEach((li) => {
    const item = copyInline(document, li, document.createElement('li'), base);
    Array.from(li.children).filter((c) => c.tagName === 'UL' || c.tagName === 'OL')
      .forEach((sub) => item.appendChild(copyList(document, sub, base)));
    if (clean(item.textContent)) out.appendChild(item);
  });
  return out;
}

function tableToNodes(document, table, base) {
  const nodes = [];
  const rows = Array.from(table.querySelectorAll('tr')).filter((tr) => tr.closest('table') === table);
  const matrix = rows.map((tr) => Array.from(tr.children).filter((c) => c.tagName === 'TD' || c.tagName === 'TH'));
  const maxCols = Math.max(1, ...matrix.map((r) => r.length));
  let header = null;
  let list = null;

  matrix.forEach((cells) => {
    if (!cells.some((c) => clean(c.textContent))) return;
    if (cells.length === 1 && maxCols > 1) {
      // section row spanning the table
      const h = cells[0].querySelector('h1, h2, h3, h4, h5, h6');
      const el = document.createElement(h ? h.tagName.toLowerCase() : 'p');
      if (h) el.textContent = clean(cells[0].textContent);
      else {
        const strong = document.createElement('strong');
        strong.textContent = clean(cells[0].textContent);
        el.appendChild(strong);
      }
      nodes.push(el);
      list = null;
      return;
    }
    if (!header && cells.every((c) => c.tagName === 'TH')) {
      header = cells.map((c) => clean(c.textContent));
      if (maxCols <= 2) {
        const p = document.createElement('p');
        const strong = document.createElement('strong');
        strong.textContent = header.filter(Boolean).join(' – ');
        p.appendChild(strong);
        nodes.push(p);
      }
      return;
    }
    if (!list) {
      list = document.createElement('ul');
      nodes.push(list);
    }
    const li = document.createElement('li');
    cells.forEach((cell, i) => {
      const inline = copyInline(document, cell, document.createElement('span'), base);
      const lists = Array.from(cell.querySelectorAll(':scope > ul, :scope > ol'));
      if (i === 0) {
        const strong = document.createElement('strong');
        strong.append(...inline.childNodes);
        li.appendChild(strong);
      } else if (maxCols > 2 && header && header[i]) {
        li.appendChild(document.createElement('br'));
        const em = document.createElement('em');
        em.textContent = `${header[i]}:`;
        li.appendChild(em);
        li.appendChild(document.createTextNode(' '));
        li.append(...inline.childNodes);
      } else if (clean(inline.textContent)) {
        li.appendChild(document.createTextNode(i === 1 ? ' – ' : ' | '));
        li.append(...inline.childNodes);
      }
      lists.forEach((l) => li.appendChild(copyList(document, l, base)));
    });
    list.appendChild(li);
  });
  return nodes;
}

/** Normalises an answer block: tables -> lists, images removed. */
function answerNodes(document, el, base) {
  if (el.tagName === 'TABLE') return tableToNodes(document, el, base);
  el.querySelectorAll('img, picture').forEach((img) => img.remove());
  const nested = Array.from(el.querySelectorAll('table'));
  if (!nested.length) return clean(el.textContent) ? [el] : [];
  // a wrapper holding a table: split into its children
  return Array.from(el.children).flatMap((c) => answerNodes(document, c, base));
}

export default function parse(element, { document, params }) {
  const base = (params && params.originalURL) || BASE_URL;
  const tabs = Array.from(element.querySelectorAll('.cmp-tabs__tab'));
  const panels = Array.from(element.querySelectorAll('.cmp-tabs__tabpanel'));

  const cells = [];
  tabs.forEach((tab, idx) => {
    const label = clean(tab.textContent);
    const panelId = (tab.getAttribute('id') || '').replace(/-tab$/, '');
    const panel = panels.find((p) => panelId && p.getAttribute('id') === panelId) || panels[idx];

    const content = [];
    if (panel) {
      const articles = Array.from(panel.querySelectorAll('article'));
      articles.forEach((article) => {
        const q = article.querySelector('.cmp-contentfragment__title, h1, h2, h3, h4, h5, h6');
        if (q && clean(q.textContent)) {
          const h3 = document.createElement('h3');
          h3.textContent = clean(q.textContent);
          content.push(h3);
        }
        const answer = article.querySelector('.cmp-contentfragment__element--answer dd')
          || article.querySelector('dd');
        if (answer) {
          answer.querySelectorAll('a[href]').forEach((a) => a.setAttribute('href', absUrl(a.getAttribute('href'), base)));
          const blocks = Array.from(answer.children).filter((c) => clean(c.textContent));
          if (blocks.length) {
            blocks.forEach((b) => answerNodes(document, b, base).forEach((n) => content.push(n)));
          } else if (clean(answer.textContent)) {
            const p = document.createElement('p');
            p.textContent = clean(answer.textContent);
            content.push(p);
          }
        }
      });
      if (!articles.length && clean(panel.textContent)) {
        Array.from(panel.querySelectorAll('p, ul, ol, table'))
          .filter((b) => !b.parentElement.closest('p, ul, ol, table'))
          .forEach((b) => answerNodes(document, b, base).forEach((n) => content.push(n)));
      }
    }

    cells.push([
      label ? fieldCell(document, 'title', [document.createTextNode(label)]) : '',
      fieldCell(document, 'content_richtext', content),
    ]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'tabs-faq-accordion', cells });
  element.replaceWith(block);
}
