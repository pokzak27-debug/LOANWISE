(function () {
  'use strict';

  const get = id => document.getElementById(id);
  const button = get('calculateBtn');
  const type = button.dataset.specialLoan;
  const amount = get({ extra: 'loanAmount', down: 'purchaseAmount', trade: 'carPrice' }[type]);
  const rate = get('interestRate');
  const term = get('loanTerm');
  const extra = get('extraPayment');
  const down = get('downPayment');
  const trade = get('tradeIn');
  const outputIds = type === 'extra'
    ? ['monthlyPayment', 'monthsToPayoff', 'interestSaved', 'monthsSaved']
    : ['amountFinanced', 'monthlyPayment', 'totalPayment', 'totalInterest'];
  const error = document.createElement('p');
  error.setAttribute('role', 'status');
  button.insertAdjacentElement('afterend', error);

  function show(values) {
    outputIds.forEach((id, index) => {
      const output = get(id);
      if (!output) return;
      output.textContent = values?.[index] ?? '—';
      output.classList.toggle('has-value', Boolean(values));
    });
  }

  function calculate() {
    const original = LoanMath.number(amount.value, 1);
    const annualRate = LoanMath.number(rate.value, 0, 100);
    const months = LoanMath.number(term.value, 1, 600, true);
    const downPayment = LoanMath.number(down?.value || '0', 0);
    const tradeIn = LoanMath.number(trade?.value || '0', 0);
    const additionalPayment = LoanMath.number(extra?.value || '0', 0);
    const principal = original - downPayment - tradeIn;
    error.textContent = original === null ? 'Enter an amount of at least 1.'
      : annualRate === null ? 'Enter a rate between 0% and 100%.'
      : months === null ? 'Enter a whole term from 1 to 600 months.'
      : [downPayment, tradeIn, additionalPayment].includes(null) ? 'Payment and trade-in amounts must be zero or more.'
      : principal <= 0 ? 'There must be a positive amount left to finance.' : '';
    if (error.textContent) {
      show();
      return;
    }

    const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: get('currency').value });
    const money = value => currency.format(value);
    const payment = LoanMath.monthlyPayment(principal, annualRate, months);
    const total = payment * months;
    if (!Number.isFinite(total)) {
      error.textContent = 'The loan amount is too large to calculate.';
      show();
      return;
    }

    if (type === 'extra') {
      const result = LoanMath.extraPayments(principal, annualRate, months, additionalPayment);
      const duration = n => n + (n === 1 ? ' month' : ' months');
      show([money(payment), duration(result.months), money(result.interestSaved), duration(months - result.months)]);
    } else {
      show([money(principal), money(payment), money(total), money(Math.max(0, total - principal))]);
    }
  }

  button.addEventListener('click', calculate);
  [amount, rate, term, extra, down, trade].filter(Boolean).forEach(field => {
    field.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        calculate();
      }
    });
  });
})();
