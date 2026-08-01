const { v4: uuidv4 } = require('uuid');
const JsonStorage = require('./storage');

class ExpenseService {
  constructor(storage = new JsonStorage()) {
    this.storage = storage;
  }

  validateExpenseInput(input) {
    const errors = [];

    // Title validation
    if (!input.title || typeof input.title !== 'string' || input.title.trim() === '') {
      errors.push("Field 'title' is required and must be a non-empty string.");
    }

    // Amount validation
    if (input.amount === undefined || input.amount === null || typeof input.amount !== 'number' || isNaN(input.amount) || input.amount <= 0) {
      errors.push("Field 'amount' is required and must be a number greater than 0.");
    }

    // Category validation
    if (!input.category || typeof input.category !== 'string' || input.category.trim() === '') {
      errors.push("Field 'category' is required and must be a non-empty string.");
    }

    // Date validation (YYYY-MM-DD format and valid calendar date)
    if (!input.date || typeof input.date !== 'string') {
      errors.push("Field 'date' is required and must be in YYYY-MM-DD format.");
    } else {
      const dateStr = input.date.trim();
      const isoRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!isoRegex.test(dateStr)) {
        errors.push("Field 'date' must be formatted as YYYY-MM-DD.");
      } else {
        const parsedDate = new Date(dateStr);
        if (isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== dateStr) {
          errors.push("Field 'date' is an invalid calendar date.");
        }
      }
    }

    return errors;
  }

  addExpense(input) {
    const errors = this.validateExpenseInput(input);
    if (errors.length > 0) {
      const error = new Error(errors.join(' '));
      error.statusCode = 400;
      throw error;
    }

    let expenseId = input.id;
    if (expenseId && typeof expenseId === 'string') {
      expenseId = expenseId.trim();
      if (this.storage.getById(expenseId)) {
        const error = new Error(`Expense with ID '${expenseId}' already exists.`);
        error.statusCode = 400;
        throw error;
      }
    } else {
      expenseId = uuidv4();
    }

    const newExpense = {
      id: expenseId,
      title: input.title.trim(),
      amount: Number(input.amount.toFixed(2)),
      category: input.category.trim(),
      date: input.date.trim()
    };

    return this.storage.save(newExpense);
  }

  getAllExpenses({ category, search } = {}) {
    let expenses = this.storage.getAll();

    if (category && typeof category === 'string') {
      const catClean = category.trim().toLowerCase();
      expenses = expenses.filter(e => e.category.toLowerCase() === catClean);
    }

    if (search && typeof search === 'string') {
      const searchClean = search.trim().toLowerCase();
      expenses = expenses.filter(e => 
        e.title.toLowerCase().includes(searchClean) || 
        e.category.toLowerCase().includes(searchClean)
      );
    }

    return expenses;
  }

  getExpenseById(id) {
    return this.storage.getById(id);
  }

  deleteExpense(id) {
    return this.storage.delete(id);
  }

  getSummary({ category } = {}) {
    const expenses = this.getAllExpenses({ category });

    const total_amount = expenses.reduce((sum, item) => sum + item.amount, 0);
    const total_count = expenses.length;
    const by_category = {};

    for (const item of expenses) {
      const cat = item.category;
      by_category[cat] = Number(((by_category[cat] || 0) + item.amount).toFixed(2));
    }

    return {
      total_amount: Number(total_amount.toFixed(2)),
      total_count,
      by_category
    };
  }
}

module.exports = ExpenseService;
