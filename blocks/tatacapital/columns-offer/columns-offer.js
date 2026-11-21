/*
 * Columns Offer
 * One row, three cells: intro (heading, text, CTA) | product image | highlights list + CTA.
 * Works with any number of cells; image-only cells are flagged as media columns.
 */
export default function decorate(block) {
  const firstRow = block.firstElementChild;
  const cols = firstRow ? [...firstRow.children] : [];
  block.classList.add(`columns-offer-${cols.length}-cols`);

  [...block.children].forEach((row) => {
    row.classList.add('columns-offer-row');
    [...row.children].forEach((cell, i) => {
      cell.classList.add('columns-offer-col');
      const pic = cell.querySelector('picture');
      if (pic && !cell.textContent.trim()) {
        cell.classList.add('columns-offer-media');
      } else {
        cell.classList.add(i === 0 ? 'columns-offer-intro' : 'columns-offer-details');
      }
      cell.querySelectorAll('ul, ol').forEach((list) => list.classList.add('columns-offer-list'));
    });
  });
}
