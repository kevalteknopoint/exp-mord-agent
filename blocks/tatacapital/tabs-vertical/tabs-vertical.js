import { moveInstrumentation } from '../../../scripts/scripts.js';

/*
 * Tabs Vertical
 * One row per tab. Cells: tab label, tab content (heading, paragraphs, CTA, image).
 * Labels stack in a column on the left; the active panel shows on the right.
 */

let tabBlockCnt = 0;

export default function decorate(block) {
  tabBlockCnt += 1;
  const tablist = document.createElement('div');
  tablist.className = 'tabs-vertical-list';
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-orientation', 'vertical');
  tablist.id = `tabs-vertical-${tabBlockCnt}`;

  const panels = document.createElement('div');
  panels.className = 'tabs-vertical-panels';

  const rows = [...block.children].filter((row) => row.firstElementChild
    && row.firstElementChild.textContent.trim());

  const buttons = [];
  const select = (idx, focus = false) => {
    buttons.forEach((btn, i) => {
      btn.setAttribute('aria-selected', i === idx);
      btn.tabIndex = i === idx ? 0 : -1;
      document.getElementById(btn.getAttribute('aria-controls'))
        ?.setAttribute('aria-hidden', i !== idx);
    });
    if (focus) buttons[idx].focus();
  };

  rows.forEach((row, i) => {
    const id = `tabs-vertical-${tabBlockCnt}-panel-${i + 1}`;
    const [labelCell, ...contentCells] = [...row.children];

    const panel = document.createElement('div');
    panel.className = 'tabs-vertical-panel';
    panel.id = id;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', `${id}-tab`);
    moveInstrumentation(row, panel);
    contentCells.forEach((cell) => {
      cell.classList.add('tabs-vertical-panel-content');
      panel.append(cell);
    });
    // split media from text so the image can sit beside the copy
    const content = panel.querySelector('.tabs-vertical-panel-content');
    if (content) {
      const pictures = [...content.querySelectorAll('picture')];
      if (pictures.length) {
        const media = document.createElement('div');
        media.className = 'tabs-vertical-panel-media';
        pictures.forEach((pic) => {
          const wrap = pic.closest('p');
          media.append(pic);
          if (wrap && !wrap.textContent.trim() && !wrap.children.length) wrap.remove();
        });
        panel.append(media);
      }
    }

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tabs-vertical-tab';
    button.id = `${id}-tab`;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', id);
    button.innerHTML = labelCell.innerHTML;
    if (button.firstElementChild) moveInstrumentation(button.firstElementChild, null);
    button.addEventListener('click', () => select(i));
    button.addEventListener('keydown', (e) => {
      const keys = {
        ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1,
      };
      if (keys[e.key]) {
        e.preventDefault();
        select((i + keys[e.key] + rows.length) % rows.length, true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        select(0, true);
      } else if (e.key === 'End') {
        e.preventDefault();
        select(rows.length - 1, true);
      }
    });
    buttons.push(button);
    tablist.append(button);
    panels.append(panel);
    labelCell.remove();
  });

  block.textContent = '';
  block.append(tablist, panels);
  if (buttons.length) select(0);
}
