/*
 * Columns CTA Strip
 * One row, two cells: icon + message | CTA button.
 */
export default function decorate(block) {
  [...block.children].forEach((row) => {
    row.classList.add('columns-cta-strip-row');
    const cells = [...row.children];
    cells.forEach((cell, i) => {
      cell.classList.add('columns-cta-strip-col');
      const onlyLinks = cell.querySelector('a')
        && [...cell.querySelectorAll('a')].map((a) => a.textContent).join('').trim() === cell.textContent.trim();
      if (onlyLinks || (i === cells.length - 1 && cells.length > 1)) {
        cell.classList.add('columns-cta-strip-action');
      } else {
        cell.classList.add('columns-cta-strip-message');
        const pic = cell.querySelector('picture');
        if (pic) {
          const wrap = pic.closest('p') || pic;
          wrap.classList.add('columns-cta-strip-icon');
        }
      }
    });
  });
}
