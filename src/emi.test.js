import assert from "node:assert";
import { calculateEmi, validate } from "./emi.js";

// 10,00,000 @ 10% for 12 months -> EMI 87,915.89 (standard reference value)
const a = calculateEmi(1_000_000, 10, 12);
assert.ok(Math.abs(a.emi - 87915.89) < 0.01);
assert.ok(Math.abs(a.totalInterest - 54990.68) < 0.1);

// zero-interest edge case
const b = calculateEmi(120000, 0, 12);
assert.strictEqual(b.emi, 10000);
assert.strictEqual(b.totalInterest, 0);

// validation of initial (zero) state
const v = validate({ amount: "0", rate: "0", tenure: "0", unit: "years" });
assert.ok(v.errors.amount && v.errors.tenure && !v.errors.rate);

console.log("All tests passed");
