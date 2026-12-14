(function (root) {
  'use strict';

  function number(value, min, max = Infinity, integer = false) {
    if (value.trim() === '') return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= min && parsed <= max
      && (!integer || Number.isInteger(parsed)) ? parsed : null;
  }

  function monthlyPayment(principal, annualRate, months) {
    const rate = annualRate / 1200;
    if (rate === 0) return principal / months;
    return principal * rate / -Math.expm1(-months * Math.log1p(rate));
  }

  function extraPayments(principal, annualRate, months, extra) {
    const payment = monthlyPayment(principal, annualRate, months);
    if (extra === 0) return { payment, months, interestSaved: 0 };

    let balance = principal;
    let paidInterest = 0;
    let elapsed = 0;
    while (balance > 0 && elapsed < months) {
      const interest = balance * annualRate / 1200;
      paidInterest += interest;
      const principalPaid = Math.min(balance, payment + extra - interest);
      balance -= principalPaid;
      elapsed++;
    }

    return { payment, months: elapsed, interestSaved: Math.max(0, payment * months - principal - paidInterest) };
  }

  root.LoanMath = { number, monthlyPayment, extraPayments };
})(globalThis);
