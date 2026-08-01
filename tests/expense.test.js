const request = require('supertest');
const fs = require('fs');
const path = require('path');
const createApp = require('../src/app');
const JsonStorage = require('../src/storage');
const ExpenseService = require('../src/service');

describe('Smart Expense Tracker API', () => {
  let tempFilePath;
  let storage;
  let service;
  let app;

  beforeEach(() => {
    // Unique temp file for each test to guarantee test isolation
    tempFilePath = path.join(__dirname, '..', 'data', `test_expenses_${Date.now()}_${Math.random().toString(36).substring(7)}.json`);
    storage = new JsonStorage(tempFilePath);
    service = new ExpenseService(storage);
    app = createApp(service);
  });

  afterEach(() => {
    if (fs.existsSync(tempFilePath)) {
      try {
        fs.unlinkSync(tempFilePath);
      } catch (err) {}
    }
  });

  test('POST /expenses - create expense with auto-generated ID', async () => {
    const payload = {
      title: 'Groceries',
      amount: 45.50,
      category: 'Food',
      date: '2026-08-01'
    };

    const res = await request(app).post('/expenses').send(payload);
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.title).toEqual('Groceries');
    expect(res.body.amount).toEqual(45.50);
    expect(res.body.category).toEqual('Food');
    expect(res.body.date).toEqual('2026-08-01');
  });

  test('POST /expenses - create expense with custom ID', async () => {
    const payload = {
      id: 'custom-001',
      title: 'Electricity Bill',
      amount: 120.00,
      category: 'Utilities',
      date: '2026-07-28'
    };

    const res = await request(app).post('/expenses').send(payload);
    expect(res.statusCode).toEqual(201);
    expect(res.body.id).toEqual('custom-001');
  });

  test('POST /expenses - reject duplicate ID', async () => {
    const payload = {
      id: 'dup-101',
      title: 'Lunch',
      amount: 15.00,
      category: 'Food',
      date: '2026-08-01'
    };

    const res1 = await request(app).post('/expenses').send(payload);
    expect(res1.statusCode).toEqual(201);

    const res2 = await request(app).post('/expenses').send(payload);
    expect(res2.statusCode).toEqual(400);
    expect(res2.body.detail).toContain('already exists');
  });

  test('POST /expenses - reject invalid amount <= 0', async () => {
    const payload = {
      title: 'Coffee',
      amount: -5.00,
      category: 'Food',
      date: '2026-08-01'
    };

    const res = await request(app).post('/expenses').send(payload);
    expect(res.statusCode).toEqual(400);
    expect(res.body.detail).toContain('amount');
  });

  test('POST /expenses - reject invalid date format', async () => {
    const payload = {
      title: 'Coffee',
      amount: 4.50,
      category: 'Food',
      date: '01-08-2026' // Should be YYYY-MM-DD
    };

    const res = await request(app).post('/expenses').send(payload);
    expect(res.statusCode).toEqual(400);
    expect(res.body.detail).toContain('date');
  });

  test('GET /expenses - view all expenses and category filter', async () => {
    await request(app).post('/expenses').send({ title: 'Burger', amount: 12.0, category: 'Food', date: '2026-08-01' });
    await request(app).post('/expenses').send({ title: 'Bus Pass', amount: 50.0, category: 'Transport', date: '2026-08-01' });
    await request(app).post('/expenses').send({ title: 'Pizza', amount: 18.0, category: 'Food', date: '2026-08-01' });

    // View all
    const allRes = await request(app).get('/expenses');
    expect(allRes.statusCode).toEqual(200);
    expect(allRes.body.length).toEqual(3);

    // Filter category case-insensitively
    const foodRes = await request(app).get('/expenses?category=food');
    expect(foodRes.statusCode).toEqual(200);
    expect(foodRes.body.length).toEqual(2);
    foodRes.body.forEach(item => expect(item.category).toEqual('Food'));
  });

  test('GET /expenses - search filter by title or category', async () => {
    await request(app).post('/expenses').send({ title: 'Supermarket Groceries', amount: 60.0, category: 'Food', date: '2026-08-01' });
    await request(app).post('/expenses').send({ title: 'Movie Ticket', amount: 15.0, category: 'Entertainment', date: '2026-08-01' });

    const res = await request(app).get('/expenses?search=supermarket');
    expect(res.statusCode).toEqual(200);
    expect(res.body.length).toEqual(1);
    expect(res.body[0].title).toEqual('Supermarket Groceries');
  });

  test('GET /expenses/summary - total expenses calculation', async () => {
    await request(app).post('/expenses').send({ title: 'Lunch', amount: 15.50, category: 'Food', date: '2026-08-01' });
    await request(app).post('/expenses').send({ title: 'Dinner', amount: 24.50, category: 'Food', date: '2026-08-01' });
    await request(app).post('/expenses').send({ title: 'Internet', amount: 60.00, category: 'Utilities', date: '2026-08-01' });

    const res = await request(app).get('/expenses/summary');
    expect(res.statusCode).toEqual(200);
    expect(res.body.total_amount).toEqual(100.00);
    expect(res.body.total_count).toEqual(3);
    expect(res.body.by_category).toEqual({
      Food: 40.00,
      Utilities: 60.00
    });
  });

  test('GET /expenses/:id - retrieve existing and non-existing expense', async () => {
    await request(app).post('/expenses').send({ id: 'item-99', title: 'Book', amount: 25.0, category: 'Education', date: '2026-08-01' });

    const found = await request(app).get('/expenses/item-99');
    expect(found.statusCode).toEqual(200);
    expect(found.body.title).toEqual('Book');

    const missing = await request(app).get('/expenses/item-404');
    expect(missing.statusCode).toEqual(404);
  });

  test('DELETE /expenses/:id - delete existing expense and handle non-existent', async () => {
    await request(app).post('/expenses').send({ id: 'del-99', title: 'Taxi', amount: 20.0, category: 'Transport', date: '2026-08-01' });

    const delRes = await request(app).delete('/expenses/del-99');
    expect(delRes.statusCode).toEqual(200);
    expect(delRes.body.message).toContain('deleted successfully');

    // Confirm deletion
    const getRes = await request(app).get('/expenses/del-99');
    expect(getRes.statusCode).toEqual(404);

    // Delete non-existent
    const delMissing = await request(app).delete('/expenses/del-99');
    expect(delMissing.statusCode).toEqual(404);
  });
});
