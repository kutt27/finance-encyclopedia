---
title: 'Net Present Value (NPV)'
domain: 'foundational-finance'
section: 'tvm-capital-budgeting'
summary: 'Net Present Value (NPV) calculates the sum of the present values of all expected cash inflows and outflows over the life of an investment or project.'
formula: '$$NPV = \sum \left( \frac{C_t}{(1 + r)^t} \right) - C_0$$'
tags: ['foundational-finance', 'tvm-capital-budgeting']
calculator: 'npv'
related:
  - present-value-pv
  - discount-rate
  - internal-rate-of-return-irr
  - discounted-cash-flow-dcf-analysis
reviewNeeded: false
quiz:
  - q: 'A project costs $100,000 today and returns $25,000 a year for five years. At a 5% discount rate, should you accept it?'
    options:
      - 'Accept — NPV is roughly +$8,237'
      - 'Reject — NPV is roughly −$5,230'
      - 'Accept — NPV is exactly zero'
      - 'Cannot be determined without the IRR'
    answer: 0
    why: 'Discounting five $25,000 payments at 5% gives about $108,237; subtracting the $100,000 outlay leaves a positive NPV of ~$8,237, so the project adds value.'
  - q: 'What does a discount rate represent in an NPV calculation?'
    options:
      - 'The company’s tax rate'
      - 'The required return that reflects the project’s risk and the opportunity cost of capital'
      - 'The inflation rate alone'
      - 'The coupon rate on the firm’s debt'
    answer: 1
    why: 'The discount rate is the hurdle return investors demand for the project’s risk — it is not the tax rate or a single macro input.'
  - q: 'If two projects are mutually exclusive and both have positive NPV, which should you choose?'
    options:
      - 'The one with the higher IRR'
      - 'The one with the higher NPV'
      - 'The one with the shorter payback period'
      - 'Either — NPV and IRR always agree'
    answer: 1
    why: 'NPV measures value added in absolute dollars, so for mutually exclusive projects it is the correct selector. IRR can mislead when project scale differs or cash flows are unconventional.'
  - q: 'NPV equal to zero means:'
    options:
      - 'The project loses money'
      - 'The project earns exactly its required return — it neither adds nor destroys value'
      - 'The cash flows are all zero'
      - 'The discount rate is zero'
    answer: 1
    why: 'Zero NPV is the break-even point: the project returns exactly the cost of capital. It is the boundary NPV = 0 that IRR solves for.'
---

## Definition

**Net Present Value (NPV)** calculates the sum of the present values of all expected cash inflows and outflows over the life of an investment or project. It represents the net benefit or cost in today's terms and serves as a key decision metric for investments.

The standard equation is $$NPV = \sum \left( \frac{C_t}{(1 + r)^t} \right) - C_0$$, where $C_t$ denotes the net cash inflow or outflow at time $t$, $r$ is the discount rate, $t$ is the time period, and $C_0$ is the initial investment cost.

A positive NPV indicates a profitable investment, suggesting that the project is expected to generate more value than its cost when discounted back to the present.

## Formula

$$NPV = \sum_{t=1}^{n} \frac{C_t}{(1 + r)^t} - C_0$$

| Symbol | Meaning |
|---|---|
| $C_t$ | Net cash flow in period $t$ |
| $r$ | Discount rate (required return) |
| $n$ | Number of periods |
| $C_0$ | Initial investment (a cash outflow) |

The decision rule is simple: **accept when $NPV > 0$**, reject when $NPV < 0$, and be indifferent at $NPV = 0$.

## Worked example

Consider a project that requires **\$100,000 up front** and returns **\$25,000 per year for five years**. The firm's discount rate is **5%**.

| Year | Cash flow | Discount factor $\frac{1}{(1.05)^t}$ | Present value |
|---|---|---|---|
| 0 | −\$100,000 | 1.0000 | −\$100,000.00 |
| 1 | \$25,000 | 0.9524 | \$23,809.52 |
| 2 | \$25,000 | 0.9070 | \$22,675.74 |
| 3 | \$25,000 | 0.8638 | \$21,595.94 |
| 4 | \$25,000 | 0.8227 | \$20,567.56 |
| 5 | \$25,000 | 0.7835 | \$19,588.15 |
| **Total** | | | **\$8,236.92** |

The sum of discounted inflows is about \$108,237; subtracting the \$100,000 outlay leaves **NPV ≈ +\$8,237**. Because it is positive, the project earns more than the 5% hurdle and should be accepted. Try changing the discount rate in the calculator above — at roughly 7.9% this project's NPV crosses zero, which is its IRR.

## Common pitfalls

- **Using the wrong discount rate.** NPV is only as good as $r$. Mixing a nominal cash flow with a real rate (or vice versa) silently corrupts the answer.
- **Forgetting the initial outlay.** $C_0$ is a cash *outflow*; leaving it out turns almost anything into a positive-NPV project.
- **Comparing NPV across different scales when capital is constrained.** NPV shows total value added, not value per dollar invested — use the profitability index when you can't fund every positive-NPV project.
- **Ignoring terminal or ongoing cash flows.** A project's value often sits in the later years; truncating the forecast understates NPV.
- **Double-counting financing costs.** Discount at WACC and keep interest out of the cash flows, or you will penalise the project twice.

## Related concepts

- [Present Value (PV)](/finance-encyclopedia/concepts/present-value-pv/) — the building block of every term in the NPV sum.
- [Discount Rate](/finance-encyclopedia/concepts/discount-rate/) — the $r$ that converts future cash flows to today's value.
- [Internal Rate of Return (IRR)](/finance-encyclopedia/concepts/internal-rate-of-return-irr/) — the discount rate at which NPV equals zero.
- [Discounted Cash Flow (DCF) Analysis](/finance-encyclopedia/concepts/discounted-cash-flow-dcf-analysis/) — NPV applied to valuing a whole business.
