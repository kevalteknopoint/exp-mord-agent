/* eslint-disable */
/* global WebImporter */

/**
 * Parser: columns-stats (Tata Capital)
 * Source: .product-loan-box
 * Columns block (no field hints): one row, one cell per stat
 * (label paragraph, value paragraph, optional link paragraph).
 */
function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

export default function parse(element, { document }) {
  const items = [...element.querySelectorAll('li.blue-card-items')];
  const row = items.map((item) => {
    const cell = [];
    item.querySelectorAll('p').forEach((p) => {
      const link = p.querySelector('a[href]');
      const np = document.createElement('p');
      if (link) {
        const a = document.createElement('a');
        a.href = link.getAttribute('href');
        a.textContent = clean(link.textContent);
        if (!a.textContent) return;
        np.appendChild(a);
      } else {
        np.textContent = clean(p.textContent);
        if (!np.textContent) return;
      }
      cell.push(np);
    });
    return cell;
  });

  const cells = [row.length ? row : ['']];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-stats', cells });
  element.replaceWith(block);
}
