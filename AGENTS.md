# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a Node.js and Express point-of-sale application. `server.js` serves the browser UI and mounts the API. Place HTTP handlers in `routes/` and reusable business logic in `lib/`; for example, checkout uses `routes/orders.js`, `lib/pricing.js`, `lib/tax.js`, and `lib/coupons.js`. The static UI lives in `public/`, configuration in `config.js`, and persistent records in `data/db.json`. See `docs/architecture.svg` for an overview. There is currently no test directory.

## Development Commands

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs `server.js`; the default address is `http://localhost:3000`. Set `PORT` to override the port.
- `npm test` currently prints a placeholder error and exits unsuccessfully; it does not run tests.

There is no build script. Running the application and exercising write endpoints modifies `data/db.json`; use disposable data when developing or testing.

## Coding Style & Naming

Follow the surrounding JavaScript: two-space indentation, semicolons, single-quoted strings, CommonJS `require`/`exports`, and camelCase function and variable names. Keep route handlers focused on HTTP concerns and reuse existing `lib/` functions for domain logic. Use lowercase descriptive module names such as `inventory.js`. No formatter or linter is configured.

## Testing Guidelines

No testing framework, coverage target, or test naming convention is configured. When adding tests, document how to run them and cover relevant business outcomes and failure cases. Prioritize checkout totals, coupon limits, GST slabs, stock changes, Khata balances, and invoice reconciliation. Avoid tests that overwrite the repository's working data.

## Commits & Pull Requests

Recent commit subjects are short, lowercase, descriptive phrases, such as `support hsn gst slabs and coupon maxDiscount caps`. Follow that style and keep each commit focused. For a pull request, describe the behavior change, link the relevant issue when available, and report verification performed. Include screenshots for visible UI changes and call out data or configuration changes.

## Configuration & Data Safety

`config.js` contains shop details, coupon rules, tax mappings, and a hard-coded admin key. Do not add real secrets or customer data to source control. Treat `data/db.json` as sensitive operational data, and review changes to pricing or invoice calculations together: their current implementations can produce different totals.
