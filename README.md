# BPF Academy · Risk Calculator

Estimate position size for a linear USD or USDC trade. Open [index.html](index.html) locally in a browser. No build step, wallet connection or API key is required.

## Reproduce a calculation

1. Start with a $100 balance, 2% risk, a long entry at $100, a stop at $97 and 5× leverage.
2. Set fees and slippage to zero for this example. Leave the reward/risk target at 2.
3. The $2 budget divided by $3 of risk per unit gives 0.6667 units. Estimated margin is $13.33 and the target is $106.
4. Restore the example defaults to see how costs affect the result. Actual fees vary.

## Model and limits

Slippage lowers the assumed long stop fill and raises the short stop fill. The calculator adds entry and stop-exit fees to the adverse price move per unit before sizing. It solves for a target that covers entry and target-exit fees. Changing leverage changes estimated initial margin for the same position.

The margin warning is a rough check. It cannot predict liquidation. Funding, tick and lot rounding, exchange maintenance requirements and failed fills can change the outcome. Losses can exceed the budget. Educational use only.

## Development

Run `node --test calculator.test.cjs` with Node.js 24. The tests exercise the function in the HTML file directly. If you change its boundaries, update the test loader. For a manual check, switch sides, enter an invalid stop, then reset the example and check that results return.

For Cloudflare Pages, deploy just index.html as a static file. Keep tests and documentation in the repository.

## Roadmap

- Add browser tests for warnings and reset behavior.
- Document exchange-specific quantity rounding with sample fixtures.
- Add French and Spanish interface text.

## Contributions

Include reproducible inputs, expected results and a regression test for calculation changes. Use fictional numbers and omit personal trading records.
