/**
 * Lead / quote capture form (no submission backend: shows a thank-you message).
 * Authored rows (UE fields in order): title, fields, buttonLabel, successMessage, leadSource.
 *
 * The "fields" row is a list; each item describes one field:
 *   Label | type | placeholder (text-like types) or comma-separated options (select, radio)
 * Supported types: text (default), email, tel, number, date, select, radio.
 * Add "(optional)" to the label to make a field not required.
 */
const TYPES = ['text', 'email', 'tel', 'number', 'date', 'select', 'radio'];
const AUTOCOMPLETE = {
  email: 'email',
  tel: 'tel',
  date: 'bday',
};

let instanceId = 0;

function cellText(row) {
  return row ? row.textContent.trim() : '';
}

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'field';
}

function parseFields(row) {
  if (!row) return [];
  const items = [...row.querySelectorAll('li')];
  const lines = items.length
    ? items.map((li) => li.textContent)
    : [...row.querySelectorAll('p')].map((p) => p.textContent);
  return lines
    .map((line) => line.split('|').map((part) => part.trim()))
    .filter(([label]) => label)
    .map(([rawLabel, rawType = 'text', extra = '']) => {
      const optional = /\(optional\)/i.test(rawLabel);
      const label = rawLabel.replace(/\(optional\)/i, '').trim();
      const type = TYPES.includes(rawType.toLowerCase()) ? rawType.toLowerCase() : 'text';
      const isChoice = type === 'select' || type === 'radio';
      return {
        label,
        type,
        required: !optional,
        placeholder: isChoice ? '' : extra,
        options: isChoice ? extra.split(',').map((o) => o.trim()).filter(Boolean) : [],
      };
    });
}

function buildField(field, formId) {
  const name = slugify(field.label);
  const id = `${formId}-${name}`;
  const wrapper = document.createElement('div');
  wrapper.className = `form-lead-capture-field form-lead-capture-field-${field.type}`;

  if (field.type === 'radio') {
    const fieldset = document.createElement('fieldset');
    fieldset.className = 'form-lead-capture-radios';
    const legend = document.createElement('legend');
    legend.className = 'form-lead-capture-label';
    legend.textContent = field.label;
    fieldset.append(legend);
    field.options.forEach((option, idx) => {
      const optionId = `${id}-${idx}`;
      const label = document.createElement('label');
      label.className = 'form-lead-capture-radio';
      label.htmlFor = optionId;
      const input = document.createElement('input');
      input.type = 'radio';
      input.id = optionId;
      input.name = name;
      input.value = option;
      if (idx === 0) input.checked = true;
      if (field.required) input.required = true;
      const span = document.createElement('span');
      span.textContent = option;
      label.append(input, span);
      fieldset.append(label);
    });
    wrapper.append(fieldset);
    return wrapper;
  }

  const label = document.createElement('label');
  label.className = 'form-lead-capture-label';
  label.htmlFor = id;
  label.textContent = field.label;

  let control;
  if (field.type === 'select') {
    control = document.createElement('select');
    const empty = document.createElement('option');
    empty.value = '';
    empty.textContent = field.placeholder || `Select ${field.label}`;
    control.append(empty);
    field.options.forEach((option) => {
      const opt = document.createElement('option');
      opt.value = option;
      opt.textContent = option;
      control.append(opt);
    });
  } else {
    control = document.createElement('input');
    control.type = field.type;
    if (field.placeholder) control.placeholder = field.placeholder;
    if (AUTOCOMPLETE[field.type]) control.autocomplete = AUTOCOMPLETE[field.type];
    if (field.type === 'tel') control.pattern = '[0-9+ ]{10,14}';
  }
  control.id = id;
  control.name = name;
  control.className = 'form-lead-capture-input';
  if (field.required) control.required = true;
  wrapper.append(label, control);
  return wrapper;
}

export default function decorate(block) {
  instanceId += 1;
  const formId = `form-lead-capture-${instanceId}`;
  const rows = [...block.children];
  const [titleRow, fieldsRow, buttonRow, messageRow, leadSourceRow] = rows;

  const title = document.createElement('div');
  title.className = 'form-lead-capture-title';
  if (titleRow) {
    const cell = titleRow.lastElementChild || titleRow;
    title.append(...cell.childNodes);
  }

  const fields = parseFields(fieldsRow?.lastElementChild || fieldsRow);
  const buttonLabel = cellText(buttonRow) || 'Submit';
  const successMessage = cellText(messageRow) || 'Thank you! Our team will get in touch with you shortly.';
  const leadSource = cellText(leadSourceRow);

  const form = document.createElement('form');
  form.className = 'form-lead-capture-form';

  const grid = document.createElement('div');
  grid.className = 'form-lead-capture-fields';
  fields.forEach((field) => grid.append(buildField(field, formId)));
  form.append(grid);

  if (leadSource) {
    const hidden = document.createElement('input');
    hidden.type = 'hidden';
    hidden.name = 'leadSource';
    hidden.value = leadSource;
    form.append(hidden);
  }

  const actions = document.createElement('div');
  actions.className = 'form-lead-capture-actions';
  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'form-lead-capture-submit button';
  button.textContent = buttonLabel;
  actions.append(button);
  form.append(actions);

  const message = document.createElement('p');
  message.className = 'form-lead-capture-message';
  message.setAttribute('role', 'status');
  message.setAttribute('aria-live', 'polite');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    message.textContent = successMessage;
    block.classList.add('form-lead-capture-submitted');
    form.reset();
  });

  // authored rows are configuration only; render title + form instead
  rows.forEach((row) => row.remove());
  if (title.childNodes.length) block.append(title);
  block.append(form, message);
}
