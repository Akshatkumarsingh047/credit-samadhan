import { useState } from "react";
import { calculateEmi, validate } from "./emi.js";

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const INITIAL = { amount: "", rate: "", tenure: "", unit: "years" };

export default function EmiCalculator() {
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);

  const set = (name) => (e) => {
    setForm((f) => ({ ...f, [name]: e.target.value }));
    if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }));
  };

  const onCalculate = () => {
    const { errors: errs, values } = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return setResult(null);
    setResult({ ...calculateEmi(values.amount, values.rate, values.months), principal: values.amount });
  };

  const onReset = () => {
    setForm(INITIAL);
    setErrors({});
    setResult(null);
  };

  const field = (name, label, suffix) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <div className={"control" + (errors[name] ? " invalid" : "")}>
        <input
          id={name}
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          value={form[name]}
          onChange={set(name)}
          onFocus={(e) => e.target.select()}
          aria-invalid={!!errors[name]}
          aria-describedby={errors[name] ? name + "-err" : undefined}
        />
        {suffix}
      </div>
      {errors[name] && (
        <p className="error" id={name + "-err"} role="alert">{errors[name]}</p>
      )}
    </div>
  );

  return (
    <main className="shell">
      <section className="card" aria-labelledby="title">
        <h1 id="title">Loan EMI calculator</h1>
        <p className="lede">Enter the loan details and select Calculate EMI.</p>

        {field("amount", "Loan amount", <span className="suffix">₹</span>)}
        {field("rate", "Interest rate (per year)", <span className="suffix">%</span>)}
        {field(
          "tenure",
          "Loan tenure",
          <select
            aria-label="Tenure unit"
            value={form.unit}
            onChange={set("unit")}
          >
            <option value="years">Years</option>
            <option value="months">Months</option>
          </select>
        )}

        <div className="actions">
          <button className="primary" type="button" onClick={onCalculate}>Calculate EMI</button>
          <button className="secondary" type="button" onClick={onReset}>Reset</button>
        </div>
      </section>

      <section className="card results" aria-live="polite" aria-label="Results">
        {result ? (
          <>
            <p className="label">Monthly EMI</p>
            <p className="emi">{money.format(result.emi)}</p>
            <dl>
              <div><dt>Principal</dt><dd>{money.format(result.principal)}</dd></div>
              <div><dt>Total interest</dt><dd>{money.format(result.totalInterest)}</dd></div>
              <div className="total"><dt>Total payable</dt><dd>{money.format(result.totalPayment)}</dd></div>
            </dl>
          </>
        ) : (
          <p className="empty">Your monthly EMI and total interest will appear here.</p>
        )}
      </section>
    </main>
  );
}
