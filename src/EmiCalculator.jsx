import { useState } from "react";
import { calculateEmi, validate } from "./emi.js";

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const pct = (n) => `${n.toFixed(1)}%`;

const INITIAL = { amount: "0", rate: "0", tenure: "0", unit: "years" };

/* ---------- small presentational pieces ---------- */

function Field({ id, label, hint, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-800">
        {label}
      </label>
      {children}
      {error ? (
        <p id={id + "-err"} role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm text-red-700">
          <svg viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-.75-11.5a.75.75 0 011.5 0v4a.75.75 0 01-1.5 0v-4zm.75 7a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}

function Donut({ principalPct }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const p = (principalPct / 100) * c;
  return (
    <svg viewBox="0 0 140 140" className="h-36 w-36 shrink-0 -rotate-90" role="img"
         aria-label={`Principal ${pct(principalPct)}, interest ${pct(100 - principalPct)}`}>
      <circle cx="70" cy="70" r={r} fill="none" strokeWidth="16" className="stroke-gold-500" />
      <circle cx="70" cy="70" r={r} fill="none" strokeWidth="16" className="stroke-brand-600"
              strokeDasharray={`${p} ${c - p}`} />
    </svg>
  );
}

const inputWrap = (invalid) =>
  "flex items-stretch overflow-hidden rounded-md border bg-white transition " +
  "focus-within:ring-2 focus-within:ring-brand-600/30 " +
  (invalid
    ? "border-red-600 focus-within:border-red-600 focus-within:ring-red-600/20"
    : "border-slate-300 hover:border-slate-400 focus-within:border-brand-600");

const inputCls =
  "min-w-0 flex-1 bg-transparent px-3.5 py-3 text-base tabular-nums text-slate-900 outline-none";

/* ---------- main component ---------- */

export default function EmiCalculator() {
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);

  const set = (name) => (e) => {
    setForm((f) => ({ ...f, [name]: e.target.value }));
    if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }));
  };

  const onCalculate = (e) => {
    e?.preventDefault();
    const { errors: errs, values } = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return setResult(null);
    setResult({
      ...calculateEmi(values.amount, values.rate, values.months),
      principal: values.amount,
      months: values.months,
      rate: values.rate,
    });
  };

  const onReset = () => {
    setForm(INITIAL);
    setErrors({});
    setResult(null);
  };

  const aria = (name) => ({
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? name + "-err" : undefined,
  });

  const principalPct = result ? (result.principal / result.totalPayment) * 100 : 0;

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top bar */}
      <header className="bg-navy-950 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded bg-gold-500 font-serif text-lg font-semibold text-navy-950">₹</span>
            <span className="font-serif text-lg font-semibold tracking-wide">FinCalc</span>
          </div>
          <span className="hidden text-xs uppercase tracking-widest text-slate-400 sm:block">Loan Planning Tools</span>
        </div>
      </header>

      {/* Hero band */}
      <div className="bg-linear-to-b from-navy-900 to-navy-800 pb-24 pt-10 text-white sm:pb-28 sm:pt-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-500">EMI Calculator</p>
          <h1 className="font-serif text-3xl font-semibold leading-tight sm:text-4xl">Loan EMI calculator</h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
            Estimate your monthly instalment, total interest and total repayment for home, car or personal loans.
          </p>
        </div>
      </div>

      {/* Content */}
      <main className="mx-auto -mt-16 w-full max-w-6xl flex-1 px-4 pb-12 sm:-mt-20 sm:px-6 lg:px-8">
        <div className="grid items-start gap-6 lg:grid-cols-5">
          {/* Form */}
          <section aria-labelledby="form-title" className="rounded-lg border border-slate-200 bg-white shadow-lg shadow-slate-900/5 lg:col-span-2">
            <div className="border-b border-slate-200 px-5 py-4 sm:px-7">
              <h2 id="form-title" className="font-serif text-lg font-semibold text-navy-900">Loan details</h2>
              <p className="mt-0.5 text-sm text-slate-500">Enter the details and select Calculate EMI.</p>
            </div>

            <form onSubmit={onCalculate} noValidate className="space-y-5 px-5 py-6 sm:px-7">
              <Field id="amount" label="Loan amount" hint="Between ₹1 and ₹1,00,00,00,000" error={errors.amount}>
                <div className={inputWrap(errors.amount)}>
                  <span className="grid place-items-center border-r border-slate-200 bg-slate-50 px-3.5 text-slate-500">₹</span>
                  <input id="amount" type="number" inputMode="decimal" min="0" step="any"
                         value={form.amount} onChange={set("amount")} onFocus={(e) => e.target.select()}
                         className={inputCls} {...aria("amount")} />
                </div>
              </Field>

              <Field id="rate" label="Interest rate (per year)" hint="Between 0% and 50%" error={errors.rate}>
                <div className={inputWrap(errors.rate)}>
                  <input id="rate" type="number" inputMode="decimal" min="0" step="any"
                         value={form.rate} onChange={set("rate")} onFocus={(e) => e.target.select()}
                         className={inputCls} {...aria("rate")} />
                  <span className="grid place-items-center border-l border-slate-200 bg-slate-50 px-3.5 text-slate-500">%</span>
                </div>
              </Field>

              <Field id="tenure" label="Loan tenure" hint="Up to 40 years (480 months)" error={errors.tenure}>
                <div className={inputWrap(errors.tenure)}>
                  <input id="tenure" type="number" inputMode="decimal" min="0" step="any"
                         value={form.tenure} onChange={set("tenure")} onFocus={(e) => e.target.select()}
                         className={inputCls} {...aria("tenure")} />
                  <select aria-label="Tenure unit" value={form.unit} onChange={set("unit")}
                          className="cursor-pointer border-l border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 outline-none">
                    <option value="years">Years</option>
                    <option value="months">Months</option>
                  </select>
                </div>
              </Field>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                <button type="button" onClick={onReset}
                        className="rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600">
                  Reset
                </button>
                <button type="submit"
                        className="flex-1 rounded-md bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600">
                  Calculate EMI
                </button>
              </div>
            </form>
          </section>

          {/* Results */}
          <section aria-live="polite" aria-label="Results"
                   className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg shadow-slate-900/5 lg:col-span-3">
            {result ? (
              <>
                <div className="bg-navy-900 px-5 py-6 text-white sm:px-8 sm:py-7">
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-300">Monthly EMI</p>
                  <p className="mt-1 break-words font-serif text-4xl font-semibold tabular-nums sm:text-5xl">
                    {money.format(result.emi)}
                  </p>
                  <p className="mt-2 text-sm text-slate-300">
                    for {result.months} month{result.months === 1 ? "" : "s"} at {result.rate}% p.a.
                  </p>
                </div>

                <div className="grid gap-6 px-5 py-6 sm:px-8 md:grid-cols-[auto_1fr] md:items-center">
                  <div className="flex justify-center">
                    <Donut principalPct={principalPct} />
                  </div>
                  <dl className="divide-y divide-slate-200 text-sm sm:text-base">
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="flex items-center gap-2 text-slate-600">
                        <span className="h-3 w-3 rounded-sm bg-brand-600" aria-hidden="true" /> Principal
                        <span className="text-xs text-slate-400">({pct(principalPct)})</span>
                      </dt>
                      <dd className="font-semibold tabular-nums">{money.format(result.principal)}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="flex items-center gap-2 text-slate-600">
                        <span className="h-3 w-3 rounded-sm bg-gold-500" aria-hidden="true" /> Total interest
                        <span className="text-xs text-slate-400">({pct(100 - principalPct)})</span>
                      </dt>
                      <dd className="font-semibold tabular-nums">{money.format(result.totalInterest)}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="font-semibold text-navy-900">Total payable</dt>
                      <dd className="font-serif text-lg font-semibold tabular-nums text-navy-900">{money.format(result.totalPayment)}</dd>
                    </div>
                  </dl>
                </div>

                <p className="border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-500 sm:px-8">
                  Figures are estimates based on a fixed rate with monthly reducing balance. Actual lender terms, fees and rounding may differ.
                </p>
              </>
            ) : (
              <div className="grid min-h-72 place-items-center px-6 py-14 text-center">
                <div>
                  <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-slate-400">
                    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                      <rect x="5" y="3" width="14" height="18" rx="2" />
                      <path d="M8 7h8M8 11h2m4 0h2M8 15h2m4 0h2" strokeLinecap="round" />
                    </svg>
                  </div>
                  <p className="font-serif text-lg font-semibold text-navy-900">No calculation yet</p>
                  <p className="mx-auto mt-1 max-w-xs text-sm text-slate-500">
                    Your monthly EMI and total interest will appear here.
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 text-center text-xs text-slate-500 sm:px-6 sm:text-left lg:px-8">
          For illustration only. This calculator does not constitute financial advice or a loan offer.
        </div>
      </footer>
    </div>
  );
}
