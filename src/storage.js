const fs = require('fs');
const path = require('path');

const DEFAULT_FILE_PATH = path.join(__dirname, '..', 'data', 'expenses.json');

const SAMPLE_EXPENSES = [
  { id: "exp-101", title: "Supermarket Weekly Groceries", amount: 84.50, category: "Food", date: "2026-07-28" },
  { id: "exp-102", title: "Monthly Electricity Bill", amount: 125.00, category: "Utilities", date: "2026-07-25" },
  { id: "exp-103", title: "Uber Ride to Downtown", amount: 22.40, category: "Transport", date: "2026-07-29" },
  { id: "exp-104", title: "Cinema Movie Night & Popcorn", amount: 35.00, category: "Entertainment", date: "2026-07-30" },
  { id: "exp-105", title: "Running Shoes & Fitness Apparel", amount: 110.00, category: "Shopping", date: "2026-07-31" },
  { id: "exp-106", title: "Coffee & Breakfast Sandwich", amount: 9.50, category: "Food", date: "2026-08-01" },
  { id: "exp-107", title: "High-Speed Fiber Internet", amount: 65.00, category: "Utilities", date: "2026-08-01" }
];

class JsonStorage {
  constructor(filePath = DEFAULT_FILE_PATH) {
    this.filePath = filePath;
    this._ensureFileExists();
  }

  _ensureFileExists() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(this.filePath)) {
      const initialData = (this.filePath === DEFAULT_FILE_PATH) ? SAMPLE_EXPENSES : [];
      fs.writeFileSync(this.filePath, JSON.stringify(initialData, null, 2), 'utf-8');
    }
  }

  _readData() {
    if (!fs.existsSync(this.filePath)) {
      return [];
    }
    try {
      const content = fs.readFileSync(this.filePath, 'utf-8');
      return JSON.parse(content);
    } catch (err) {
      return [];
    }
  }

  _writeData(data) {
    const tempPath = `${this.filePath}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tempPath, this.filePath);
  }

  getAll() {
    return this._readData();
  }

  getById(id) {
    const items = this._readData();
    return items.find(item => item.id === id) || null;
  }

  save(expense) {
    const items = this._readData();
    const existingIndex = items.findIndex(item => item.id === expense.id);
    
    if (existingIndex >= 0) {
      items[existingIndex] = expense;
    } else {
      items.push(expense);
    }

    this._writeData(items);
    return expense;
  }

  delete(id) {
    const items = this._readData();
    const initialLen = items.length;
    const filtered = items.filter(item => item.id !== id);

    if (filtered.length === initialLen) {
      return false;
    }

    this._writeData(filtered);
    return true;
  }

  clear() {
    this._writeData([]);
  }
}

module.exports = JsonStorage;
