// UI wiring for Zero-Based Budget.
import { $, money, pct, num, kpis, table, rowEditor, readForm, writeForm, onInput, store, ready, toCSV, download } from './ui.js';
import { donutChart } from './chart.js';
import { remaining, shares, total } from './calc.js';

const DEFAULTS = [
  { name: 'Rent', amount: 1650 },
  { name: 'Groceries', amount: 612.4 },
  { name: 'Car payment', amount: 389.17 },
  { name: 'Insurance', amount: 214 },
  { name: 'Hydro and gas', amount: 168.55 },
  { name: 'Phone and internet', amount: 135 },
  { name: 'TFSA', amount: 400 },
  { name: 'Fun money', amount: 250 },
];
const saved = store('zero-based-budget');
const first = saved.get({ income: 4000, lines: DEFAULTS });

const editor = rowEditor($('#lines'), {
  columns: [
    { key: 'name', label: 'Category', type: 'text', placeholder: 'e.g. Rent' },
    { key: 'amount', label: 'Monthly ($)', type: 'number', min: 0 },
  ],
  rows: first.lines,
  blank: { name: '', amount: 0 },
  addLabel: '+ Add category',
  onChange: () => render(),
});
writeForm($('#inputs'), { income: first.income });

function render() {
  const { income } = readForm($('#inputs'));
  const lines = editor.get();
  saved.set({ income, lines });

  const left = remaining(income, lines);
  const cents = Math.round(left * 100); // compare in cents so float noise cannot fake a non-zero
  const tone = cents === 0 ? 'good' : cents > 0 ? 'warn' : 'bad';
  const share = shares(lines, income);

  kpis($('#kpis'), [
    { label: 'Left to assign', value: money(left), tone },
    { label: 'Total assigned', value: money(total(lines)), tone: 'main' },
    { label: 'Monthly income', value: money(income) },
    { label: 'Categories', value: num(lines.length) },
  ]);

  $('#verdict').textContent = cents === 0
    ? 'Every dollar has a job. Nothing is left to assign.'
    : cents > 0
      ? `${money(left)} has no job yet. Give it a line, or move it into savings.`
      : `The lines are ${money(-left)} more than your income. Lower an amount or remove a line.`;

  table($('#table'), ['Category', 'Monthly', 'Share of income'],
    [...lines.map((l, i) => [l.name || 'Untitled', money(Number(l.amount) || 0), pct(share[i])]),
      ['Total assigned', money(total(lines)), pct(income > 0 ? total(lines) / income : 0)]],
    { num: [1, 2] });

  const labels = lines.map((l) => l.name || 'Untitled');
  const data = lines.map((l) => Math.max(0, Number(l.amount) || 0));
  if (cents > 0) { labels.push('Left to assign'); data.push(left); }
  donutChart($('#chart'), { labels, data, y: (v) => money(v, 0) });
}

$('#export').addEventListener('click', () => {
  const lines = editor.get();
  const income = readForm($('#inputs')).income;
  const share = shares(lines, income);
  download('monthly-budget.csv', toCSV([
    ['Category', 'Monthly', 'Share of income'],
    ...lines.map((l, i) => [l.name, (Number(l.amount) || 0).toFixed(2), (share[i] * 100).toFixed(2)]),
    ['Total assigned', total(lines).toFixed(2), income > 0 ? (total(lines) / income * 100).toFixed(2) : '0.00'],
    ['Left to assign', remaining(income, lines).toFixed(2), ''],
  ]));
});
$('#reset').addEventListener('click', () => {
  saved.clear();
  writeForm($('#inputs'), { income: 4000 });
  editor.set(DEFAULTS);
});
onInput($('#inputs'), render);

render();
ready();
