import { createOptimizedPicture } from '../../../scripts/aem.js';
import { moveInstrumentation } from '../../../scripts/scripts.js';

/*
 * Hero with an EMI calculator.
 * Rows: 1) optional background/decorative image, 2) content (H1, bullets, rating link),
 * 3) calculator cell (heading, optional range lines, CTA link).
 * Optional range lines in the calculator cell override the defaults, e.g.
 *   "Loan Amount: 40000 - 3500000, 500000"
 *   "Tenure: 1 - 6, 3"            (years)
 *   "Interest Rate: 10.99 - 35, 12"
 */

const DEFAULTS = {
  amount: {
    min: 40000, max: 3500000, value: 100000, step: 1000,
  },
  tenure: {
    min: 1, max: 6, value: 2, step: 1,
  },
  rate: {
    min: 10.99, max: 35, value: 10.99, step: 0.01,
  },
};

const RANGE_LINE = /^\s*(loan amount|amount|tenure|loan tenure|interest rate|rate)\s*[:|]\s*([\d.,]+)\s*-\s*([\d.,]+)(?:\s*[,|]\s*([\d.,]+))?\s*$/i;

const num = (s) => parseFloat(String(s).replace(/,/g, ''));
const formatINR = (n) => Math.round(n).toLocaleString('en-IN');

function keyFor(label) {
  const l = label.toLowerCase();
  if (l.includes('amount')) return 'amount';
  if (l.includes('tenure')) return 'tenure';
  return 'rate';
}

export function calculateEmi(principal, annualRate, months) {
  const r = annualRate / 12 / 100;
  if (!months) return 0;
  if (!r) return principal / months;
  const f = (1 + r) ** months;
  return (principal * r * f) / (f - 1);
}

let calcId = 0;

function buildField(id, label, cfg, unitPrefix = '', unitSuffix = '') {
  const field = document.createElement('div');
  field.className = 'hero-emi-calculator-field';
  field.innerHTML = `
    <div class="hero-emi-calculator-field-head">
      <label for="${id}-input">${label}</label>
      <span class="hero-emi-calculator-field-value">
        ${unitPrefix ? `<span class="hero-emi-calculator-unit">${unitPrefix}</span>` : ''}
        <input id="${id}-input" type="text" inputmode="decimal" class="hero-emi-calculator-input">
        ${unitSuffix ? `<span class="hero-emi-calculator-unit">${unitSuffix}</span>` : ''}
      </span>
    </div>
    <input id="${id}-range" type="range" class="hero-emi-calculator-range"
      min="${cfg.min}" max="${cfg.max}" step="${cfg.step}" value="${cfg.value}" aria-label="${label}">
    <div class="hero-emi-calculator-field-limits"><span></span><span></span></div>`;
  return field;
}

function buildCalculator(cell) {
  calcId += 1;
  const id = `hero-emi-${calcId}`;
  const cfg = structuredClone(DEFAULTS);

  // consume optional range lines
  [...cell.querySelectorAll('p')].forEach((p) => {
    const m = p.textContent.match(RANGE_LINE);
    if (!m) return;
    const key = keyFor(m[1]);
    cfg[key].min = num(m[2]);
    cfg[key].max = num(m[3]);
    if (m[4]) cfg[key].value = num(m[4]);
    cfg[key].value = Math.min(Math.max(cfg[key].value, cfg[key].min), cfg[key].max);
    p.remove();
  });

  const heading = cell.querySelector('h1, h2, h3, h4, h5, h6')
    || [...cell.querySelectorAll('p')].find((p) => !p.querySelector('a'));
  if (heading) heading.classList.add('hero-emi-calculator-title');

  const form = document.createElement('form');
  form.className = 'hero-emi-calculator-form';
  form.setAttribute('novalidate', '');

  const amountField = buildField(`${id}-amount`, 'Loan amount', cfg.amount, '₹');
  const tenureField = buildField(`${id}-tenure`, 'Tenure', cfg.tenure);
  const rateField = buildField(`${id}-rate`, 'Interest Rates', cfg.rate, '', '%');

  // tenure unit toggle (years / months)
  const toggle = document.createElement('div');
  toggle.className = 'hero-emi-calculator-toggle';
  toggle.setAttribute('role', 'group');
  toggle.setAttribute('aria-label', 'Tenure unit');
  toggle.innerHTML = `
    <button type="button" data-unit="yr" aria-pressed="true">Yr</button>
    <button type="button" data-unit="mo" aria-pressed="false">Mo</button>`;
  tenureField.querySelector('.hero-emi-calculator-field-value').after(toggle);

  const result = document.createElement('div');
  result.className = 'hero-emi-calculator-result';
  result.innerHTML = `<span class="hero-emi-calculator-result-label">Monthly EMI</span>
    <span class="hero-emi-calculator-result-currency" aria-hidden="true">₹</span>
    <output class="hero-emi-calculator-result-value" for="${id}-amount-range ${id}-tenure-range ${id}-rate-range" aria-live="polite"></output>`;

  form.append(amountField, tenureField, rateField);

  let tenureUnit = 'yr';
  const fields = {
    amount: { el: amountField, cfg: cfg.amount, fmt: formatINR },
    tenure: { el: tenureField, cfg: cfg.tenure, fmt: (v) => String(v) },
    rate: { el: rateField, cfg: cfg.rate, fmt: (v) => String(Number(v).toFixed(2)).replace(/\.00$/, '') },
  };

  const tenureCfg = () => (tenureUnit === 'yr'
    ? cfg.tenure
    : {
      min: cfg.tenure.min * 12, max: cfg.tenure.max * 12, step: 1, value: cfg.tenure.value * 12,
    });

  const setLimits = (key) => {
    const { el, fmt } = fields[key];
    const c = key === 'tenure' ? tenureCfg() : fields[key].cfg;
    const range = el.querySelector('.hero-emi-calculator-range');
    range.min = c.min;
    range.max = c.max;
    range.step = c.step;
    const [lo, hi] = el.querySelectorAll('.hero-emi-calculator-field-limits span');
    const suffix = key === 'tenure' ? ` ${tenureUnit === 'yr' ? 'Yr' : 'Mo'}` : '';
    lo.textContent = `${key === 'amount' ? '₹' : ''}${fmt(c.min)}${key === 'rate' ? '%' : suffix}`;
    hi.textContent = `${key === 'amount' ? '₹' : ''}${fmt(c.max)}${key === 'rate' ? '%' : suffix}`;
  };

  const update = (force = false) => {
    const amount = num(amountField.querySelector('.hero-emi-calculator-range').value);
    const tenureVal = num(tenureField.querySelector('.hero-emi-calculator-range').value);
    const rate = num(rateField.querySelector('.hero-emi-calculator-range').value);
    const months = tenureUnit === 'yr' ? tenureVal * 12 : tenureVal;
    Object.entries(fields).forEach(([, { el, fmt }]) => {
      const range = el.querySelector('.hero-emi-calculator-range');
      const input = el.querySelector('.hero-emi-calculator-input');
      if (force || document.activeElement !== input) input.value = fmt(range.value);
      const pct = ((range.value - range.min) / (range.max - range.min)) * 100;
      range.style.setProperty('--progress', `${pct}%`);
    });
    result.querySelector('output').textContent = formatINR(calculateEmi(amount, rate, months));
  };

  Object.entries(fields).forEach(([key, { el }]) => {
    const range = el.querySelector('.hero-emi-calculator-range');
    const input = el.querySelector('.hero-emi-calculator-input');
    range.addEventListener('input', () => update());
    input.addEventListener('change', () => {
      const v = num(input.value);
      if (!Number.isNaN(v)) {
        range.value = Math.min(Math.max(v, num(range.min)), num(range.max));
      }
      update(true);
    });
    input.addEventListener('blur', () => update(true));
    setLimits(key);
  });

  toggle.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.unit === tenureUnit) return;
      const range = tenureField.querySelector('.hero-emi-calculator-range');
      const current = num(range.value);
      tenureUnit = btn.dataset.unit;
      toggle.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === btn));
      setLimits('tenure');
      range.value = tenureUnit === 'mo' ? current * 12 : Math.max(1, Math.round(current / 12));
      update(true);
    });
  });

  form.addEventListener('submit', (e) => e.preventDefault());

  const widget = document.createElement('div');
  widget.className = 'hero-emi-calculator-widget';
  if (heading) widget.append(heading);
  widget.append(form, result);

  // remaining authored content (CTA links, notes) goes after the result
  const actions = document.createElement('div');
  actions.className = 'hero-emi-calculator-actions';
  actions.append(...cell.childNodes);
  if (actions.textContent.trim() || actions.querySelector('a')) widget.append(actions);

  update(true);
  return widget;
}

// "4.8/5 (263 reviews)" rating link: split score and count for styling
function decorateRating(content) {
  [...content.querySelectorAll('a')].forEach((a) => {
    const m = a.textContent.trim().match(/^(\d+(?:\.\d+)?\s*\/\s*\d+)\s*(.*)$/);
    if (!m) return;
    const [, scoreText, countText] = m;
    const score = document.createElement('strong');
    score.textContent = scoreText;
    const count = document.createElement('span');
    count.textContent = countText;
    a.replaceChildren(score, count);
    a.classList.remove('button');
    a.classList.add('hero-emi-calculator-rating');
    const p = a.closest('.button-container');
    if (p) p.classList.replace('button-container', 'hero-emi-calculator-rating-wrap');
  });
}

const isImageOnly = (cell) => cell
  && cell.querySelector('picture')
  && !cell.textContent.trim();

export default function decorate(block) {
  const rows = [...block.children];
  const cells = rows.map((row) => row.firstElementChild || row);

  // image rows: desktop banner, then the optional mobile banner
  const imageRows = [];
  const textRows = [];
  rows.forEach((row, i) => {
    if (imageRows.length < 2 && isImageOnly(cells[i])) imageRows.push(row);
    else if (cells[i] && (cells[i].textContent.trim() || cells[i].children.length)) {
      textRows.push(row);
    }
  });

  const inner = document.createElement('div');
  inner.className = 'hero-emi-calculator-inner';

  const [contentRow, calcRow] = textRows;
  const content = document.createElement('div');
  content.className = 'hero-emi-calculator-content';
  if (contentRow) {
    moveInstrumentation(contentRow, content);
    content.append(...(contentRow.firstElementChild || contentRow).childNodes);
  }
  decorateRating(content);
  inner.append(content);

  const calcCell = document.createElement('div');
  if (calcRow) {
    moveInstrumentation(calcRow, calcCell);
    calcCell.append(...(calcRow.firstElementChild || calcRow).childNodes);
  }
  const widget = buildCalculator(calcCell);
  moveInstrumentation(calcCell, widget);
  inner.append(widget);

  const [imageRow, mobileImageRow] = imageRows;
  const bg = document.createElement('div');
  bg.className = 'hero-emi-calculator-bg';
  if (imageRow) {
    moveInstrumentation(imageRow, bg);
    const img = imageRow.querySelector('img');
    const url = img && new URL(img.src, window.location.href);
    if (url && url.origin === window.location.origin && !/\.svg$/i.test(url.pathname)) {
      const pic = createOptimizedPicture(img.src, img.alt, true, [{ media: '(min-width: 900px)', width: '2000' }, { width: '900' }]);
      moveInstrumentation(img, pic.querySelector('img'));
      bg.append(pic);
    } else if (img) {
      bg.append(img.closest('picture') || img);
    }
  }

  // mobile banner (source switches below 1200px)
  const picture = bg.querySelector('picture');
  const mobileImg = mobileImageRow?.querySelector('img');
  if (picture && mobileImg) {
    const source = document.createElement('source');
    source.media = '(max-width: 1199px)';
    source.srcset = mobileImg.src;
    moveInstrumentation(mobileImageRow, source);
    picture.prepend(source);
  }

  block.textContent = '';
  if (imageRow) block.append(bg);
  block.append(inner);
}
