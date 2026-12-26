export function levels(b, d) {
  return [0,1,2,3,4,5,10,15,20].filter(k => k < d).concat(d)
    .map(k => ({ k, count: BigInt(b) ** BigInt(k) }));
}

const units = [
  ['year', 365.25 * 86400], ['day', 86400], ['hour', 3600],
  ['minute', 60], ['second', 1], ['millisecond', .001], ['microsecond', .000001]
];

export function searchTime(count) {
  // One outcome per microsecond. All supported counts fit safely in a Number.
  const seconds = Number(count) / 1e6;
  const [unit, duration] = units.find(([, duration]) => seconds >= duration);
  const value = Number((seconds / duration).toFixed(2));
  return value + ' ' + unit + (value === 1 ? '' : 's');
}

export const exponent = n => String(n).replace(/\d/g, digit => '⁰¹²³⁴⁵⁶⁷⁸⁹'[digit]);
export const exact = count => count.toLocaleString('en-US');

export function treeLabel(count) {
  if (count < 10000000000n) return exact(count);
  const [mantissa, power] = Number(count).toExponential(2).split('e+');
  return mantissa + ' × 10' + exponent(power);
}
