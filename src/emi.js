/**
 * EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 *   P = principal, r = monthly rate (annual % / 12 / 100), n = months.
 * With 0% interest the formula divides by zero, so EMI = P / n.
 */
export function calculateEmi(principal, annualRatePct, months) {
  const r = annualRatePct / 12 / 100;
  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  const totalPayment = emi * months;
  return { emi, totalPayment, totalInterest: totalPayment - principal };
}

export const LIMITS = {
  amount: { min: 1, max: 1_000_000_000 },
  rate: { min: 0, max: 50 },
  months: { min: 1, max: 480 },
};

/** Returns { errors, values } — values are numbers, tenure converted to months. */
export function validate({ amount, rate, tenure, unit }) {
  const errors = {};
  const num = (s) => (String(s).trim() === "" ? NaN : Number(s));
  const a = num(amount);
  const r = num(rate);
  const t = num(tenure);

  if (!Number.isFinite(a) || a < LIMITS.amount.min)
    errors.amount = "Enter a loan amount greater than 0.";
  else if (a > LIMITS.amount.max)
    errors.amount = "Loan amount cannot exceed 1,00,00,00,000.";

  if (!Number.isFinite(r)) errors.rate = "Enter an interest rate (0 or more).";
  else if (r < LIMITS.rate.min || r > LIMITS.rate.max)
    errors.rate = "Interest rate must be between 0% and 50%.";

  const months = unit === "years" ? t * 12 : t;
  if (!Number.isFinite(t) || t <= 0) errors.tenure = "Enter a tenure greater than 0.";
  else if (!Number.isInteger(months))
    errors.tenure = "Tenure must resolve to a whole number of months.";
  else if (months > LIMITS.months.max)
    errors.tenure = "Tenure cannot exceed 40 years (480 months).";

  return { errors, values: { amount: a, rate: r, months } };
}
