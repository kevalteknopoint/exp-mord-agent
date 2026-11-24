/**
 * Newsletter subscribe form.
 * Authored rows (UE fields in order): text, placeholder, buttonLabel, action.
 */
function cellText(row) {
  return row ? row.textContent.trim() : '';
}

export default function decorate(block) {
  const rows = [...block.children];
  const [textRow, placeholderRow, buttonRow, actionRow] = rows;

  const intro = document.createElement('div');
  intro.className = 'form-newsletter-text';
  if (textRow) {
    const cell = textRow.lastElementChild || textRow;
    intro.append(...cell.childNodes);
  }

  const placeholder = cellText(placeholderRow) || 'Enter email ID';
  const label = cellText(buttonRow) || 'Subscribe';
  const action = actionRow?.querySelector('a')?.href || cellText(actionRow);
  const successMessage = 'Thank you for subscribing.';

  const form = document.createElement('form');
  form.className = 'form-newsletter-form';
  const id = `form-newsletter-email-${Math.random().toString(36).slice(2, 8)}`;
  form.innerHTML = `
    <label class="form-newsletter-label" for="${id}"></label>
    <input class="form-newsletter-input" id="${id}" type="email" name="email" required autocomplete="email">
    <button class="form-newsletter-submit button" type="submit"></button>
    <p class="form-newsletter-message" role="status" aria-live="polite"></p>
  `;
  form.querySelector('label').textContent = placeholder;
  form.querySelector('input').placeholder = placeholder;
  form.querySelector('button').textContent = label;
  const message = form.querySelector('.form-newsletter-message');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = form.querySelector('input');
    if (!input.checkValidity()) {
      input.reportValidity();
      return;
    }
    if (action) {
      try {
        await fetch(action, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: { email: input.value } }),
        });
      } catch (err) {
        // eslint-disable-next-line no-console
        console.warn('newsletter submit failed', err);
      }
    }
    message.textContent = successMessage;
    form.reset();
  });

  // keep the authored rows (UE instrumentation) out of view, render text + form
  rows.forEach((row) => row.remove());
  block.append(intro, form);
}
