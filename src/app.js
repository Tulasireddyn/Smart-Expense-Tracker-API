const express = require('express');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const ExpenseService = require('./service');
const openApiSpec = require('./swagger');

function createApp(service = new ExpenseService()) {
  const app = express();
  app.use(express.json());

  // Serve Web Dashboard static UI files from public/
  app.use(express.static(path.join(__dirname, '..', 'public')));

  // Swagger Documentation UI at /docs
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

  // Root endpoint - API Information
  app.get('/', (req, res) => {
    res.status(200).json({
      message: "Welcome to Smart Expense Tracker API",
      status: "online",
      documentation: "/docs",
      endpoints: {
        "POST /expenses": "Add a new expense",
        "GET /expenses": "View all expenses (optional ?category=Food or ?search=kw)",
        "GET /expenses/summary": "Calculate total expenses (overall & by category)",
        "GET /expenses/:id": "Get expense by ID",
        "DELETE /expenses/:id": "Delete an expense by ID"
      }
    });
  });

  // POST /expenses - Add an expense
  app.post('/expenses', (req, res) => {
    try {
      const created = service.addExpense(req.body);
      res.status(201).json(created);
    } catch (err) {
      res.status(err.statusCode || 400).json({ detail: err.message });
    }
  });

  // GET /expenses - View all expenses (supports ?category=... and ?search=...)
  app.get('/expenses', (req, res) => {
    try {
      const { category, search } = req.query;
      const expenses = service.getAllExpenses({ category, search });
      res.status(200).json(expenses);
    } catch (err) {
      res.status(500).json({ detail: err.message });
    }
  });

  // GET /expenses/summary - Calculate totals (overall & by category)
  app.get('/expenses/summary', (req, res) => {
    try {
      const { category } = req.query;
      const summary = service.getSummary({ category });
      res.status(200).json(summary);
    } catch (err) {
      res.status(500).json({ detail: err.message });
    }
  });

  // GET /expenses/:id - View single expense
  app.get('/expenses/:id', (req, res) => {
    try {
      const { id } = req.params;
      const expense = service.getExpenseById(id);
      if (!expense) {
        return res.status(404).json({ detail: `Expense with ID '${id}' not found` });
      }
      res.status(200).json(expense);
    } catch (err) {
      res.status(500).json({ detail: err.message });
    }
  });

  // DELETE /expenses/:id - Delete an expense
  app.delete('/expenses/:id', (req, res) => {
    try {
      const { id } = req.params;
      const success = service.deleteExpense(id);
      if (!success) {
        return res.status(404).json({ detail: `Expense with ID '${id}' not found` });
      }
      res.status(200).json({ message: `Expense '${id}' deleted successfully`, id });
    } catch (err) {
      res.status(500).json({ detail: err.message });
    }
  });

  return app;
}

module.exports = createApp;
