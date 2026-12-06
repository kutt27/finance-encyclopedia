/**
 * Pure calculator functions. No DOM. Registry keys match the
 * `calculator` frontmatter field on concepts.
 */

export interface Field {
  name: string;
  label: string;
  symbol: string;
  hint?: string;
  default: number;
}

export interface CalculatorDef {
  id: string;
  title: string;
  fields: Field[];
  /** Return rows of {label, value} for display, or an error string. */
  compute: (v: Record<string, number>) => { label: string; value: string }[] | string;
}

const money = (n: number) =>
  Number.isFinite(n)
    ? n.toLocaleString('en-US', { maximumFractionDigits: 2 })
    : '-';
const pct = (n: number) => (Number.isFinite(n) ? `${(n * 100).toFixed(2)}%` : '-');
const num = (n: number, d = 4) => (Number.isFinite(n) ? n.toFixed(d) : '-');

export const calculators: Record<string, CalculatorDef> = {
  npv: {
    id: 'npv',
    title: 'Net Present Value',
    fields: [
      { name: 'c0', label: 'Initial investment', symbol: 'C₀', default: 100000 },
      { name: 'cf', label: 'Annual cash flow', symbol: 'CF', default: 25000 },
      { name: 'r', label: 'Discount rate', symbol: 'r', hint: 'e.g. 0.10 for 10%', default: 0.1 },
      { name: 'n', label: 'Number of periods', symbol: 'n', default: 5 },
    ],
    compute: ({ c0, cf, r, n }) => {
      if (n <= 0) return 'Periods must be positive.';
      let npv = -Math.abs(c0);
      for (let t = 1; t <= Math.round(n); t++) npv += cf / Math.pow(1 + r, t);
      return [
        { label: 'NPV', value: money(npv) },
        { label: 'Verdict', value: npv >= 0 ? 'Accept (positive NPV)' : 'Reject (negative NPV)' },
      ];
    },
  },
  wacc: {
    id: 'wacc',
    title: 'Weighted Average Cost of Capital',
    fields: [
      { name: 'e', label: 'Market value of equity', symbol: 'E', default: 600 },
      { name: 'd', label: 'Market value of debt', symbol: 'D', default: 400 },
      { name: 're', label: 'Cost of equity', symbol: 'rₑ', hint: 'e.g. 0.12', default: 0.12 },
      { name: 'rd', label: 'Pre-tax cost of debt', symbol: 'r_d', hint: 'e.g. 0.06', default: 0.06 },
      { name: 't', label: 'Tax rate', symbol: 'T', hint: 'e.g. 0.25', default: 0.25 },
    ],
    compute: ({ e, d, re, rd, t }) => {
      const v = e + d;
      if (v <= 0) return 'Total capital must be positive.';
      const wacc = (e / v) * re + (d / v) * rd * (1 - t);
      return [
        { label: 'WACC', value: pct(wacc) },
        { label: 'Equity weight', value: pct(e / v) },
        { label: 'Debt weight', value: pct(d / v) },
        { label: 'After-tax cost of debt', value: pct(rd * (1 - t)) },
      ];
    },
  },
  'current-ratio': {
    id: 'current-ratio',
    title: 'Current Ratio',
    fields: [
      { name: 'ca', label: 'Current assets', symbol: 'CA', default: 250000 },
      { name: 'cl', label: 'Current liabilities', symbol: 'CL', default: 150000 },
      { name: 'inv', label: 'Inventory (for quick ratio)', symbol: 'Inv', default: 40000 },
    ],
    compute: ({ ca, cl, inv }) => {
      if (cl <= 0) return 'Current liabilities must be positive.';
      return [
        { label: 'Current ratio', value: num(ca / cl, 2) },
        { label: 'Quick ratio', value: num((ca - inv) / cl, 2) },
        { label: 'Working capital', value: money(ca - cl) },
      ];
    },
  },
  'dcf-terminal': {
    id: 'dcf-terminal',
    title: 'DCF Terminal Value (Gordon Growth)',
    fields: [
      { name: 'fcf', label: 'Final-year free cash flow', symbol: 'FCF', default: 50000 },
      { name: 'g', label: 'Perpetual growth rate', symbol: 'g', hint: 'e.g. 0.02', default: 0.02 },
      { name: 'r', label: 'Discount rate (WACC)', symbol: 'r', hint: 'e.g. 0.09', default: 0.09 },
      { name: 'n', label: 'Forecast years', symbol: 'n', default: 5 },
    ],
    compute: ({ fcf, g, r, n }) => {
      if (r <= g) return 'Discount rate must exceed growth rate.';
      const tv = (fcf * (1 + g)) / (r - g);
      const pv = tv / Math.pow(1 + r, n);
      return [
        { label: 'Terminal value (year n)', value: money(tv) },
        { label: 'PV of terminal value', value: money(pv) },
      ];
    },
  },
  'bond-duration': {
    id: 'bond-duration',
    title: 'Modified Duration & Price Sensitivity',
    fields: [
      { name: 'face', label: 'Face value', symbol: 'F', default: 1000 },
      { name: 'coupon', label: 'Annual coupon rate', symbol: 'c', hint: 'e.g. 0.05', default: 0.05 },
      { name: 'ytm', label: 'Yield to maturity', symbol: 'y', hint: 'e.g. 0.06', default: 0.06 },
      { name: 'years', label: 'Years to maturity', symbol: 'n', default: 10 },
      { name: 'freq', label: 'Coupons per year', symbol: 'm', default: 2 },
      { name: 'dy', label: 'Yield change (bps)', symbol: 'Δy', hint: 'e.g. 100 = 1%', default: 100 },
    ],
    compute: ({ face, coupon, ytm, years, freq, dy }) => {
      const m = Math.round(freq);
      const n = Math.round(years) * m;
      if (m <= 0 || n <= 0) return 'Invalid periods.';
      const c = (coupon * face) / m;
      const y = ytm / m;
      let price = 0;
      let weighted = 0;
      for (let t = 1; t <= n; t++) {
        const cf = t === n ? c + face : c;
        const pv = cf / Math.pow(1 + y, t);
        price += pv;
        weighted += (t / m) * pv;
      }
      const macaulay = weighted / price;
      const modified = macaulay / (1 + y);
      const change = -modified * (dy /10000);
      return [
        { label: 'Price', value: money(price) },
        { label: 'Macaulay duration', value: `${num(macaulay, 2)} yrs` },
        { label: 'Modified duration', value: num(modified, 2) },
        { label: `Est. price change (${dy}bps)`, value: pct(change) },
      ];
    },
  },
  'black-scholes': {
    id: 'black-scholes',
    title: 'Black-Scholes Call Option',
    fields: [
      { name: 's', label: 'Spot price', symbol: 'S', default: 100 },
      { name: 'k', label: 'Strike price', symbol: 'K', default: 100 },
      { name: 't', label: 'Time to expiry (years)', symbol: 'T', default: 1 },
      { name: 'r', label: 'Risk-free rate', symbol: 'r', hint: 'e.g. 0.05', default: 0.05 },
      { name: 'vol', label: 'Volatility', symbol: 'σ', hint: 'e.g. 0.2', default: 0.2 },
    ],
    compute: ({ s, k, t, r, vol }) => {
      if (t <= 0 || vol <= 0) return 'Time and volatility must be positive.';
      const d1 = (Math.log(s / k) + (r + 0.5 * vol * vol) * t) / (vol * Math.sqrt(t));
      const d2 = d1 - vol * Math.sqrt(t);
      const call = s * normCdf(d1) - k * Math.exp(-r * t) * normCdf(d2);
      return [
        { label: 'Call price', value: num(call, 4) },
        { label: 'd₁', value: num(d1, 4) },
        { label: 'd₂', value: num(d2, 4) },
        { label: 'Delta (call)', value: num(normCdf(d1), 4) },
      ];
    },
  },
};

function normCdf(x: number): number {
  // Abramowitz-Stegun approximation
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const d = 0.3989423 * Math.exp((-x * x) / 2);
  const p =
    d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return x > 0 ? 1 - p : p;
}

/** Wire an interactive calculator form. */
export function mountCalculator(root: HTMLElement, def: CalculatorDef) {
  const form = root.querySelector('form');
  const out = root.querySelector<HTMLElement>('[data-calc-output]');
  if (!form || !out) return;

  const run = () => {
    const values: Record<string, number> = {};
    for (const f of def.fields) {
      const input = form.querySelector<HTMLInputElement>(`[name="${f.name}"]`);
      values[f.name] = input ? Number(input.value) : f.default;
    }
    const result = def.compute(values);
    if (typeof result === 'string') {
      out.innerHTML = `<p class="calc-error">${result}</p>`;
      return;
    }
    out.innerHTML = result
      .map(
        (row) =>
          `<div class="calc-row"><span class="label">${row.label}</span><b>${row.value}</b></div>`
      )
      .join('');
  };

  form.addEventListener('input', run);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    run();
  });
  run();
}
