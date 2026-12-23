# Debt Snowball vs Avalanche Calculator

Free, client-side debt payoff calculator: https://yeogreenji.github.io/debt-payoff-calculator/

Enter debts (balance, APR, minimum payment) and a monthly payment. It shows the debt-free date, months, total interest and payoff order for both the snowball (smallest balance first) and avalanche (highest APR first) methods. Nothing leaves the browser.

- `calc.js`: pure simulation (monthly interest = balance × APR / 12, minimums first, extra and freed-up payments roll to the next target in the same month).
- `index.html`: UI.

Want a spreadsheet version with a monthly budget and expense tracker? [2027 Budget & Debt Payoff Spreadsheet](https://studioyeodan.gumroad.com/l/budget-sheet) (Google Sheets + Excel).

Estimates only, not financial advice. MIT License.
