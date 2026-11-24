/*
 * Table Orange Header
 * Table with a highlighted header row (adapted from the boilerplate table block).
 * Options (block classes): no-header, striped, bordered, narrow.
 */

import { moveInstrumentation } from '../../../scripts/scripts.js';

export default async function decorate(block) {
  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const tbody = document.createElement('tbody');
  const header = !block.classList.contains('no-header');

  // Imported document-based content carries md2jcr markers (the `filter` row and a
  // leading row-component id cell); in JCR-rendered content they are consumed.
  const FILTER_ROW = /^table-orange-header(-\d-columns)?$/;
  const ROW_ID = /^table-orange-header-(row|col-\d)$/;
  [...block.children].forEach((row) => {
    const rowCells = [...row.children];
    if (rowCells.length === 1 && FILTER_ROW.test(rowCells[0].textContent.trim())) {
      row.remove();
      return;
    }
    if (rowCells.length > 1 && ROW_ID.test(rowCells[0].textContent.trim())) rowCells[0].remove();
  });

  const cols = block.firstElementChild?.children.length || 0;
  if (cols) block.classList.add(`table-orange-header-${cols}-cols`);

  [...block.children].forEach((row, i) => {
    const tr = document.createElement('tr');
    moveInstrumentation(row, tr);

    [...row.children].forEach((cell) => {
      const td = document.createElement(i === 0 && header ? 'th' : 'td');
      if (i === 0 && header) td.setAttribute('scope', 'col');
      td.innerHTML = cell.innerHTML;
      tr.append(td);
    });
    if (i === 0 && header) thead.append(tr);
    else tbody.append(tr);
  });
  table.append(thead, tbody);

  const wrapper = document.createElement('div');
  // not `-wrapper`: EDS already gives the block's parent that class
  wrapper.className = 'table-orange-header-scroll';
  wrapper.append(table);
  block.replaceChildren(wrapper);
}
