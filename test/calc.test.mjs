import { test } from 'node:test';
import assert from 'node:assert/strict';
import { total, remaining, shares } from '../js/calc.js';

const near = (a, b, tol = 0.005) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);
const line = (name, amount) => ({ name, amount });

test('income 4000 with lines 1500, 600, 400 leaves 1500 to assign', () => {
  const lines = [line('Rent', 1500), line('Groceries', 600), line('TFSA', 400)];
  near(total(lines), 2500);
  near(remaining(4000, lines), 1500);
});

test('share of a 1500 line on 4000 income is 0.375', () => {
  const lines = [line('Rent', 1500), line('Groceries', 600), line('TFSA', 400)];
  near(shares(lines, 4000)[0], 0.375);
  near(shares(lines, 4000)[1], 0.15);
});

test('lines that exactly match income leave zero', () => {
  near(remaining(2500, [line('Rent', 1500), line('Groceries', 600), line('TFSA', 400)]), 0);
});

test('lines above income leave a negative amount', () => {
  near(remaining(1000, [line('Rent', 1200)]), -200);
});

test('zero income gives zero shares, never Infinity or NaN', () => {
  const s = shares([line('Rent', 1200), line('Fun', 250)], 0);
  assert.deepEqual(s, [0, 0]);
});

test('blank and non-numeric amounts count as zero', () => {
  const lines = [line('Rent', 1000), line('Blank', ''), line('Bad', 'abc'), line('Missing', undefined)];
  near(total(lines), 1000);
  near(remaining(1500, lines), 500);
});

test('default Canadian budget on 4000 income leaves 180.88 to assign', () => {
  // 1650 + 612.40 + 389.17 + 214 + 168.55 + 135 + 400 + 250 = 3819.12
  const lines = [
    line('Rent', 1650), line('Groceries', 612.4), line('Car payment', 389.17),
    line('Insurance', 214), line('Hydro and gas', 168.55), line('Phone and internet', 135),
    line('TFSA', 400), line('Fun money', 250),
  ];
  near(total(lines), 3819.12);
  near(remaining(4000, lines), 180.88);
});
