const createApp = require('./app');
const ExpenseService = require('./service');

const PORT = process.env.PORT || 8000;
const app = createApp(new ExpenseService());

app.listen(PORT, () => {
  console.log(`Smart Expense Tracker API is running at http://localhost:${PORT}`);
  console.log(`Interactive API Documentation (Swagger) available at http://localhost:${PORT}/docs`);
});
