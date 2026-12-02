# Loan EMI Calculator

A small React (JavaScript) + Vite component that computes the monthly EMI, total interest and total payable for a loan.

## Features
- Inputs: loan amount, annual interest rate, tenure (years or months). All start at `0`.
- Results appear only after pressing **Calculate EMI**.
- Validation: amount 1 – 1,00,00,00,000; rate 0 – 50%; tenure whole months, up to 480 (40 years). Errors show inline.
- Styled with Tailwind CSS v4 (via `@tailwindcss/vite`); fully responsive from phones to desktops.
- Business-style fonts: IBM Plex Sans (UI) and IBM Plex Serif (headings/figures), with system fallbacks.
- Results include a principal-vs-interest donut breakdown.

## Formula
`EMI = P · r · (1 + r)^n / ((1 + r)^n − 1)`
where `P` = principal, `r` = annual rate / 12 / 100, `n` = months.
At 0% interest, `EMI = P / n`. Total interest = `EMI · n − P`.

## Run
```bash
npm install
npm run dev     # start locally
npm test        # verify the EMI logic
npm run build   # production build
```

## Structure
- `src/emi.js` – calculation + validation (pure functions)
- `src/EmiCalculator.jsx` – the component
- `src/index.css` – Tailwind import + theme tokens (colors, fonts)

## Share it
- **GitHub:** `git init && git add . && git commit -m "EMI calculator"`, create a repo, then `git remote add origin <url> && git push -u origin main`.
- **CodeSandbox:** import the repo via *Create → Import from GitHub*, or drag this folder in.
