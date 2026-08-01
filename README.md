# Smart Expense Tracker API

A lightweight, robust RESTful API built with **Node.js** and **Express** for tracking and managing personal expenses. Supports local JSON file persistence, input validation, category filtering, summary & total expense calculation, search capability, and interactive OpenAPI/Swagger documentation.

---

## What Was Built

- **RESTful Endpoints**:
  - `POST /expenses`: Add a new expense (validates `title`, `amount` > 0, `category`, `date` in `YYYY-MM-DD` format; auto-generates unique ID if omitted).
  - `GET /expenses`: View all expenses with optional filtering by `category` (`/expenses?category=Food`) or keyword `search` (`/expenses?search=groceries`).
  - `GET /expenses/summary`: Calculate overall total expenses, total count, and category breakdown.
  - `GET /expenses/:id`: Retrieve a specific expense by ID.
  - `DELETE /expenses/:id`: Delete an expense by ID.
- **Interactive Web Dashboard**: Beautiful dark-mode UI with live expense stats, category breakdown, search, and expense creation modal served at `http://localhost:8000`.
- **Bonus Feature**: Interactive OpenAPI / Swagger UI documentation served live at `http://localhost:8000/docs`.
- **Data Persistence**: Thread-safe atomic JSON storage saved to `data/expenses.json`.
- **Test Suite**: Automated integration tests built with **Jest** and **Supertest**.

---

## Prerequisites

- **Node.js** v18+ (v24 recommended)
- **npm** v9+

---

## How to Install

1. Navigate to the project directory:
   ```bash
   cd "C:\Users\tulas\Downloads\Smart Expense Tracker API"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

> **Note for Windows PowerShell Users:** If PowerShell shows an `Execution_Policies` or `UnauthorizedAccess` error when running `npm` commands, you can either run commands via `cmd /c` (e.g. `cmd /c npm install`) or enable script execution for your current session:
> ```powershell
> Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
> ```

---

## How to Run the Server

Start the API server on port 8000:

```bash
npm start
```
*(Or on Windows PowerShell: `cmd /c npm start`)*

Once started:
- API Base URL: `http://localhost:8000`
- Interactive OpenAPI / Swagger Docs: `http://localhost:8000/docs`

---

## How to Run Tests

Execute the automated test suite with Jest:

```bash
npm test
```
*(Or on Windows PowerShell: `cmd /c npm test`)*

---

## Project Structure

```
.
├── README.md             # What was built, install, run server, run tests commands
├── AI_NOTES.md            # Detailed AI assistance report and human validation log
├── package.json           # Node.js project manifest & dependencies
├── data/                  # Local storage directory (auto-created)
│   └── expenses.json      # JSON file persistence
├── src/
│   ├── app.js             # Express application & router definitions
│   ├── server.js          # HTTP server listener
│   ├── service.js         # Core business logic & input validation
│   ├── storage.js         # Atomic JSON file storage module
│   └── swagger.js         # OpenAPI 3.0 specification definition
└── tests/
    └── expense.test.js    # Automated integration test suite (Jest + Supertest)
```
