# AI_NOTES.md

# AI Usage Notes

## Overview

I used AI tools (primarily ChatGPT) as a development assistant while building the **Smart Expense Tracker API**. AI helped me speed up the initial setup by suggesting project structure, endpoint templates, OpenAPI documentation, and test examples. However, I reviewed every suggestion, modified the code where needed, and implemented the validation and storage logic myself to make sure everything worked correctly and matched the assignment requirements.

---

## 1. What AI Helped Me With

AI was mainly used to:

* Generate the initial Express project structure.
* Create starter code for the REST API endpoints (`POST`, `GET`, and `DELETE`).
* Generate the initial OpenAPI/Swagger specification.
* Provide sample Jest and Supertest test cases.
* Suggest improvements for code organization and API design.

These outputs served as a starting point, and I edited them before including them in the final project.

---

## 2. What I Implemented or Modified

I personally implemented or significantly improved several parts of the project, including:

* Built the interactive web dashboard using HTML, CSS, and JavaScript, including expense management, category filtering, search, analytics, and delete functionality.
* Implemented JSON file storage with safe file writing using a temporary file and rename operation to reduce the risk of data corruption.
* Wrote the validation logic for:

  * Positive expense amounts
  * Required fields
  * Proper ISO date format (`YYYY-MM-DD`)
  * Calendar-valid dates (to reject invalid dates like `2026-02-31`)
* Added isolated test data handling so that running tests would not modify the main `expenses.json` file.
* Refactored parts of the generated code to improve readability, maintainability, and error handling.

---

## 3. What I Changed After Reviewing AI Suggestions

While using AI, I found a few areas that needed improvement.

### Date Validation

The initial suggestion relied mostly on JavaScript's `Date` object. Since JavaScript automatically adjusts invalid dates (for example, `2026-02-31` becomes `2026-03-03`), I added both a strict date format check and a calendar validation step to ensure only valid dates are accepted.

### Route Ordering

AI initially suggested placing the dynamic route (`/expenses/:id`) before the summary endpoint. I changed the route order because Express would otherwise interpret `/expenses/summary` as an ID instead of the intended endpoint.

### Currency Precision

Instead of directly adding floating-point values, I rounded totals to two decimal places using `toFixed(2)` to avoid common JavaScript floating-point precision issues.

---

## 4. AI Suggestions I Chose Not to Use

### In-Memory Storage

AI suggested storing expenses in an in-memory array. I decided to use a JSON file instead so that the data would remain available even after restarting the server.

### Database Integration

AI also suggested using SQLite and Prisma. Since the assignment specifically mentioned that a database was not required, I chose not to add unnecessary complexity.

### Swagger with JSDoc

Another suggestion was to generate Swagger documentation using JSDoc comments. I preferred maintaining a separate Swagger configuration file because it was simpler, cleaner, and easier to manage.

---

## Final Notes

AI helped me speed up repetitive tasks and provided useful starting points, but I reviewed, tested, and modified the generated code before using it. I verified the API endpoints manually, tested the application using Jest and Supertest, and ensured the final implementation met the assignment requirements.
