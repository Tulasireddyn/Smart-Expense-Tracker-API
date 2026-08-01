# AI_NOTES.md

## Overview & AI Usage Summary

During the development of the **Smart Expense Tracker API**, AI tools were utilized for initial architectural planning, boiler-plating endpoints, generating OpenAPI documentation schemas, and scaffolding integration test scenarios. Human oversight was strictly maintained for input validation logic, error handling design, environment adaptation, and file isolation during testing.

---

## 1. Code Attribution: AI-Generated vs. Written/Refactored

### AI-Generated Components:
- **OpenAPI Schema Definition (`src/swagger.js`)**: Scaffolded the OpenAPI 3.0 JSON specification structure and schema objects for Swagger UI.
- **Initial Endpoint Scaffolding (`src/app.js`)**: Initial boilerplate routes for Express HTTP handlers (`POST`, `GET`, `DELETE`).
- **Jest Test Case Scaffolding (`tests/expense.test.js`)**: Basic assertions and payload structures for Supertest HTTP client testing.

### Written / Substantially Refactored by Developer:
- **Interactive Web Dashboard (`public/index.html`, `public/styles.css`, `public/app.js`)**: Designed a modern glassmorphic dark-mode web dashboard UI connected directly to all REST API endpoints for live expense tracking, category breakdown analytics, search filtering, modal input validation, and real-time deletion.
- **Atomic File Storage Engine (`src/storage.js`)**: Implemented safe file writing via a `.tmp` file and `fs.renameSync` to eliminate race conditions and prevent JSON corruption.
- **Strict Validation Rules (`src/service.js`)**: Wrote validation logic for dates (ISO `YYYY-MM-DD` regex + JavaScript `Date` calendar validation to catch invalid dates like `2026-02-31`), positive numeric amounts (`amount > 0`), and whitespace stripping.
- **Test Isolation Fixture (`tests/expense.test.js`)**: Designed per-test temporary JSON file generation and teardown to ensure tests run completely isolated without polluting the primary `data/expenses.json` file.
- **Environment Detection & Stack Selection**: Detected local machine capabilities (Node.js v24 native environment availability) and selected the optimal zero-dependency setup for reliable evaluation.

---

## 2. Validation, Testing & Modifications Made to AI Output

1. **Date Validation Refactoring**:
   - *AI Output*: The initial AI suggestion relied solely on `new Date(date)` or standard regex parsing.
   - *Modification*: Enhanced date validation to require both strict regex `/^\d{4}-\d{2}-\d{2}$/` and strict calendar checking (`parsedDate.toISOString().slice(0, 10) === dateStr`).
   - *Reason*: `new Date("2026-02-31")` in JavaScript auto-rolls over to `2026-03-03` without error. The custom check guarantees exact ISO calendar date validity.

2. **Express Router Order for Summary Endpoint**:
   - *AI Output*: Placed `GET /expenses/:id` before `GET /expenses/summary` in the route declaration.
   - *Modification*: Moved `GET /expenses/summary` above `GET /expenses/:id`.
   - *Reason*: In Express, defining `/:id` first causes requests to `/expenses/summary` to treat `"summary"` as an ID path parameter, causing 404/500 errors.

3. **Data Immutability & Floating Point Precision**:
   - *AI Output*: Direct accumulation using JavaScript `+=` float addition.
   - *Modification*: Added `Number(value.toFixed(2))` rounding on currency totals and category summary calculations.
   - *Reason*: Standard JavaScript floating-point math can introduce rounding inaccuracies (e.g. `15.50 + 24.50 = 40.000000000000006`). Rounding to 2 decimal places ensures exact monetary figures.

---

## 3. AI Suggestions Not Used & Rationale

1. **In-Memory Array Storage Only**:
   - *AI Suggestion*: Use a simple in-memory `const expenses = []` array without file persistence to keep code minimal.
   - *Decision*: Rejected.
   - *Rationale*: Storing data in a local JSON file (`data/expenses.json`) provides real persistence across server restarts, fulfilling the persistence requirement.

2. **Heavy Database / ORM (Prisma / SQLite) Integration**:
   - *AI Suggestion*: Add SQLite with Prisma or TypeORM for data access.
   - *Decision*: Rejected.
   - *Rationale*: The specification explicitly stated *"Data can be stored in memory or a local JSON file; no database is required."* Adding a database would introduce unnecessary setup overhead and external binary dependencies for the automated evaluator.

3. **External Swagger File Dependencies**:
   - *AI Suggestion*: Use `swagger-jsdoc` with JSDoc annotations scattered across controllers.
   - *Decision*: Rejected.
   - *Rationale*: Defining an explicit, clean JSON spec in `src/swagger.js` keeps code readable, predictable, and free from reflection errors during compilation/testing.
