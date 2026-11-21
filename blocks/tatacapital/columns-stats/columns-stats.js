/*
 * Columns Stats
 * One row, one cell per stat. Each cell: label paragraph, value paragraph, optional link.
 */
export default function decorate(block) {
  const firstRow = block.firstElementChild;
  const cols = firstRow ? [...firstRow.children] : [];
  block.classList.add(`columns-stats-${cols.length}-cols`);

  [...block.children].forEach((row) => {
    row.classList.add('columns-stats-row');
    [...row.children].forEach((cell) => {
      cell.classList.add('columns-stats-item');
      const paras = [...cell.querySelectorAll(':scope > p, :scope > h3, :scope > h4')];
      const textParas = paras.filter((p) => !p.querySelector('a') || p.textContent.trim() !== p.querySelector('a').textContent.trim());
      if (textParas[0]) textParas[0].classList.add('columns-stats-label');
      if (textParas[1]) textParas[1].classList.add('columns-stats-value');
      // single text node cells: treat lone paragraph as value
      if (textParas.length === 1) {
        textParas[0].classList.replace('columns-stats-label', 'columns-stats-value');
      }
      cell.querySelectorAll('a').forEach((a) => a.classList.add('columns-stats-link'));
    });
  });
}
