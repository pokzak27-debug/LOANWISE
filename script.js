/**
 * LoanWise - Loan Calculator
 * Supports multiple currencies.
 * Optimized to avoid forced layout and reduce main-thread blocking.
 */

const CURRENCIES = ['USD', 'EUR', 'GBP', 'MAD', 'CAD', 'AUD', 'CHF', 'JPY', 'AED'];

document.addEventListener('DOMContentLoaded', () => {
  // Defer init to avoid blocking LCP; use idle callback with fallback
  const run = () => requestAnimationFrame(initCalculator);
  if ('requestIdleCallback' in window) {
    requestIdleCallback(run, { timeout: 80 });
  } else {
    requestAnimationFrame(run);
  }
});

function initCalculator() {
  // Early bailout for pages without calculator (about, contact, etc.)
  const currencySelect = document.getElementById('currency');
  if (!currencySelect) return;

  const loanAmountInput = document.getElementById('loanAmount');
  const interestRateInput = document.getElementById('interestRate');
  const loanTermInput = document.getElementById('loanTerm');
  const calculateBtn = document.getElementById('calculateBtn');
  const monthlyPaymentOutput = document.getElementById('monthlyPayment');
  const totalPaymentOutput = document.getElementById('totalPayment');
  if (!loanAmountInput || !interestRateInput || !loanTermInput || !calculateBtn) return;
  const totalInterestOutput = document.getElementById('totalInterest');

  function formatCurrency(amount, currency) {
    const validCurrency = CURRENCIES.includes(currency) ? currency : 'USD';
    const options = {
      style: 'currency',
      currency: validCurrency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    };
    if (validCurrency === 'JPY') {
      options.minimumFractionDigits = 0;
      options.maximumFractionDigits = 0;
    }
    return new Intl.NumberFormat('en-US', options).format(amount);
  }

  // Batched DOM writes: all textContent first, then all classList, to avoid read-write interleaving
  function clearResults() {
    if (monthlyPaymentOutput) monthlyPaymentOutput.textContent = '—';
    if (totalPaymentOutput) totalPaymentOutput.textContent = '—';
    if (totalInterestOutput) totalInterestOutput.textContent = '—';
    if (monthlyPaymentOutput) monthlyPaymentOutput.classList.remove('has-value');
    if (totalPaymentOutput) totalPaymentOutput.classList.remove('has-value');
    if (totalInterestOutput) totalInterestOutput.classList.remove('has-value');
  }

  // Batched DOM writes: all textContent first, then all classList, to avoid layout thrashing
  function setResults(monthly, total, interest, currency) {
    const monthlyStr = formatCurrency(monthly, currency);
    const totalStr = formatCurrency(total, currency);
    const interestStr = formatCurrency(interest, currency);

    if (monthlyPaymentOutput) monthlyPaymentOutput.textContent = monthlyStr;
    if (totalPaymentOutput) totalPaymentOutput.textContent = totalStr;
    if (totalInterestOutput) totalInterestOutput.textContent = interestStr;
    if (monthlyPaymentOutput) monthlyPaymentOutput.classList.add('has-value');
    if (totalPaymentOutput) totalPaymentOutput.classList.add('has-value');
    if (totalInterestOutput) totalInterestOutput.classList.add('has-value');
  }

  const error = document.createElement('p');
  error.setAttribute('role', 'status');
  calculateBtn.insertAdjacentElement('afterend', error);

  function handleCalculate() {
    const principal = LoanMath.number(loanAmountInput.value, 1);
    const annualRate = LoanMath.number(interestRateInput.value, 0, 100);
    const months = LoanMath.number(loanTermInput.value, 1, 600, true);
    const currency = currencySelect.value;

    error.textContent = principal === null ? 'Enter a loan amount of at least 1.'
      : annualRate === null ? 'Enter a rate between 0% and 100%.'
      : months === null ? 'Enter a whole term from 1 to 600 months.' : '';
    if (error.textContent) {
      clearResults();
      return;
    }

    const payment = LoanMath.monthlyPayment(principal, annualRate, months);
    if (!Number.isFinite(payment * months)) {
      error.textContent = 'The loan amount is too large to calculate.';
      clearResults();
      return;
    }

    const totalPayment = payment * months;
    const totalInterest = totalPayment - principal;

    setResults(payment, totalPayment, totalInterest, currency);
  }

  function onEnterKey(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCalculate();
    }
  }

  calculateBtn.addEventListener('click', handleCalculate);

  if (loanAmountInput.hasAttribute('data-prefill')) {
    const params = new URLSearchParams(location.search);
    const amount = LoanMath.number(params.get('amount') ?? '', 1);
    const term = LoanMath.number(params.get('months') ?? '', 1, 600, true);
    if (amount !== null) loanAmountInput.value = amount;
    if (term !== null) loanTermInput.value = term;
  }

  const formInputs = [currencySelect, loanAmountInput, interestRateInput, loanTermInput];
  for (let i = 0; i < formInputs.length; i++) {
    const el = formInputs[i];
    if (el) el.addEventListener('keydown', onEnterKey);
  }
}
