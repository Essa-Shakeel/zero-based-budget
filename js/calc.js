// Pure math for Zero-Based Budget. No DOM: unit-tested in Node.

const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);

/** Sum of every category amount. Blank or bad amounts count as 0. */
export function total(lines) {
  return (lines || []).reduce((t, l) => t + num(l.amount), 0);
}

/**
 * Income not yet given a job. Zero means every dollar is assigned.
 * Negative means the lines add up to more than the income.
 */
export function remaining(income, lines) {
  return num(income) - total(lines);
}

/**
 * Each line as a fraction of income (0.375 = 37.5%), in the same order as lines.
 * Zero income gives zero shares so the chart and table never show Infinity.
 */
export function shares(lines, income) {
  const inc = num(income);
  return (lines || []).map((l) => (inc > 0 ? Math.max(0, num(l.amount)) / inc : 0));
}
