// Debt snowball / avalanche simulation. Pure functions, no DOM.
(function (root) {
  const MAX_MONTHS = 600;
  const r2 = (x) => Math.round(x * 100) / 100;

  function validate(debts, budget) {
    if (!debts.length) return 'Add at least one debt with a balance above 0.';
    for (const d of debts) {
      if (!(d.apr >= 0) || d.apr > 100) return `Check the APR for "${d.name}" (0–100%).`;
      if (!(d.min > 0)) return `Enter a minimum payment above 0 for "${d.name}".`;
    }
    const mins = debts.reduce((s, d) => s + d.min, 0);
    if (!(budget >= mins - 1e-9))
      return `Your monthly payment ($${budget || 0}) is below the sum of minimums ($${r2(mins).toFixed(2)}). Raise it to at least the minimums.`;
    return '';
  }

  function pickTarget(state, method) {
    let best = -1;
    for (let i = 0; i < state.length; i++) {
      if (state[i].bal <= 0) continue;
      if (best < 0) { best = i; continue; }
      const a = state[i], b = state[best];
      if (method === 'snowball') {
        if (a.bal < b.bal - 1e-9 || (Math.abs(a.bal - b.bal) <= 1e-9 && a.apr > b.apr)) best = i;
      } else {
        if (a.apr > b.apr + 1e-9 || (Math.abs(a.apr - b.apr) <= 1e-9 && a.bal < b.bal)) best = i;
      }
    }
    return best;
  }

  // Target order is fixed at the start (by starting balance for snowball),
  // matching how the method is usually taught.
  function simulate(debts, budget, method) {
    const state = debts.map((d, i) => ({ i, name: d.name, bal: d.balance, apr: d.apr, min: d.min, done: 0 }));
    const order = [...state].sort((a, b) =>
      method === 'snowball'
        ? a.bal - b.bal || b.apr - a.apr || a.i - b.i
        : b.apr - a.apr || a.bal - b.bal || a.i - b.i
    );
    let interest = 0, paid = 0, month = 0;
    while (state.some((d) => d.bal > 0.005)) {
      month++;
      if (month > MAX_MONTHS) {
        const grow = state.filter((d) => d.bal > 0.005).map((d) => d.name).join(', ');
        return { error: `With this payment the debts are not paid off within 50 years (${grow}). Increase the monthly payment.` };
      }
      for (const d of state) {
        if (d.bal <= 0.005) continue;
        const int = r2(d.bal * d.apr / 1200);
        d.bal = r2(d.bal + int);
        interest += int;
      }
      let left = budget;
      for (const d of state) {
        if (d.bal <= 0.005) continue;
        const p = Math.min(d.min, d.bal, left);
        d.bal = r2(d.bal - p); left = r2(left - p); paid += p;
      }
      for (const d of order) {
        if (left <= 0.005) break;
        if (d.bal <= 0.005) continue;
        const p = Math.min(d.bal, left);
        d.bal = r2(d.bal - p); left = r2(left - p); paid += p;
      }
      for (const d of state) if (d.bal <= 0.005 && !d.done) { d.bal = 0; d.done = month; }
    }
    const done = [...state].sort((a, b) => a.done - b.done || a.i - b.i);
    return {
      months: month,
      interest: r2(interest),
      paid: r2(paid),
      order: done.map((d) => ({ name: d.name, month: d.done })),
    };
  }

  const api = { validate, simulate, pickTarget };
  if (typeof module !== 'undefined') module.exports = api;
  root.DebtCalc = api;
})(typeof window !== 'undefined' ? window : globalThis);
