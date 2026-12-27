export function balance(a, b, x, step) {
  const c = a*x + b;
  const steps = a === 1 ? 2 : 3;
  const solved = step === steps;
  const unknowns = solved ? 1 : a;
  const units = step === 1 ? b : 0;
  const right = solved ? (c-b)/a : step === 1 ? c : c-b;
  const left = (unknowns === 1 ? 'x' : unknowns+'x') + (units ? ' + '+units : '');
  const operation = solved ? 'Solve again' : step === 1 ? 'Subtract '+b : 'Divide by '+a;
  const product = a === 1 ? String(right) : a+'('+right+')';
  const verification = solved && a*right+b === c ? product+' + '+b+' = '+c : '';
  return {steps, unknowns, units, left, right, operation, verification};
}
