/* eslint-disable */
/* global WebImporter */

/**
 * Parser for table-orange-header. Base: table
 * (xwalk rows: table-orange-header-row / -col-2 / -col-3 / -col-4, fields column1text..column4text).
 * Source: https://www.indiafirstlife.com/term-insurance-plans — selector: .document_table table
 * One block row per source <tr> (thead first, then tbody); one cell per column.
 * The source tables have 2, 3 or 4 columns (none wider), so every row maps 1:1 onto
 * table-orange-header-col-N. Short rows are padded with empty cells so the table stays
 * rectangular. Cell content is kept as rich text (p, ul/ol, b, a, h3, br).
 * xwalk: first row = parent `filter` field (table-orange-header-N-columns); each data row
 * starts with the row component id cell (table-orange-header-col-N), which md2jcr consumes.
 * Requires the default "table-orange-header" filter to list the col-2/3/4 row components.
 */
const BASE_URL = 'https://www.indiafirstlife.com/';

function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

function absolutize(root, base) {
  root.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    if (href && !href.startsWith('#') && !/^(mailto|tel|javascript):/i.test(href)) {
      try { a.setAttribute('href', new URL(href, base).href); } catch (e) { /* keep */ }
    }
  });
}

/** Turns a table cell into a list of block-level nodes (inline runs wrapped in <p>). */
function cellNodes(document, cell) {
  const nodes = [];
  let para = null;
  Array.from(cell.childNodes).forEach((node) => {
    const isBlock = node.nodeType === 1
      && /^(P|UL|OL|H[1-6]|DIV|BLOCKQUOTE|TABLE)$/.test(node.tagName);
    if (isBlock) {
      para = null;
      if (node.tagName === 'TABLE') return; // nested tables are not representable in richtext
      if (node.tagName === 'DIV') {
        if (clean(node.textContent)) {
          const p = document.createElement('p');
          p.append(...node.childNodes);
          nodes.push(p);
        }
      } else if (clean(node.textContent)) {
        nodes.push(node);
      }
      return;
    }
    if (node.nodeType === 1 && node.tagName === 'IMG') return;
    if (node.nodeType === 3 && !clean(node.textContent) && !para) return;
    if (!para) {
      para = document.createElement('p');
      nodes.push(para);
    }
    para.appendChild(node);
  });
  return nodes.filter((n) => clean(n.textContent));
}

function fieldCell(document, field, nodes) {
  const list = nodes.filter(Boolean);
  if (!list.length) return '';
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${field} `));
  list.forEach((n) => frag.appendChild(n));
  return frag;
}

export default function parse(element, { document, params }) {
  const base = (params && params.originalURL) || BASE_URL;
  const table = element.tagName === 'TABLE' ? element : element.querySelector('table');
  if (!table) return;
  absolutize(table, base);
  table.querySelectorAll('img').forEach((img) => img.remove());

  const rows = Array.from(table.querySelectorAll('tr'))
    .filter((tr) => tr.closest('table') === table);
  const matrix = rows.map((tr) => Array.from(tr.children)
    .filter((c) => c.tagName === 'TD' || c.tagName === 'TH'));
  const cols = Math.min(4, Math.max(1, ...matrix.map((r) => r.length)));

  // xwalk: md2jcr only maps multi-column rows when the block's `filter` property
  // (parent row) selects the N-column variant and every row names its row component
  // in the first cell (consumed by md2jcr, not rendered).
  const rowModel = cols === 1 ? 'table-orange-header-row' : `table-orange-header-col-${cols}`;
  const filterValue = cols === 1 ? 'table-orange-header' : `table-orange-header-${cols}-columns`;
  const cells = [[fieldCell(document, 'filter', [document.createTextNode(filterValue)])]];
  matrix.forEach((row) => {
    if (!row.some((c) => clean(c.textContent))) return;
    const out = [rowModel];
    for (let i = 0; i < cols; i += 1) {
      // more than 4 source columns (none on the source today): merge the overflow into column 4
      const sources = i === cols - 1 ? row.slice(i) : [row[i]];
      const nodes = sources.filter(Boolean).flatMap((c) => cellNodes(document, c));
      out.push(fieldCell(document, `column${i + 1}text`, nodes));
    }
    cells.push(out);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'table-orange-header', cells });
  element.replaceWith(block);
}
