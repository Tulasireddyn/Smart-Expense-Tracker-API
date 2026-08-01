const openApiSpec = {
  openapi: "3.0.0",
  info: {
    title: "Smart Expense Tracker API",
    version: "1.0.0",
    description: "REST API to manage personal expenses, filter by category, and calculate totals."
  },
  servers: [
    {
      url: "http://localhost:8000",
      description: "Local development server"
    }
  ],
  paths: {
    "/expenses": {
      post: {
        summary: "Add a new expense",
        description: "Creates a new expense item. Auto-generates an ID if not supplied.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ExpenseInput"
              }
            }
          }
        },
        responses: {
          "201": {
            description: "Expense created successfully",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Expense"
                }
              }
            }
          },
          "400": {
            description: "Validation error or duplicate ID"
          }
        }
      },
      get: {
        summary: "View all expenses",
        description: "Retrieve all stored expenses. Supports category filtering and text search.",
        parameters: [
          {
            name: "category",
            in: "query",
            description: "Filter expenses by category (case-insensitive)",
            required: false,
            schema: { type: "string" }
          },
          {
            name: "search",
            in: "query",
            description: "Search in title or category",
            required: false,
            schema: { type: "string" }
          }
        ],
        responses: {
          "200": {
            description: "List of expense objects",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Expense" }
                }
              }
            }
          }
        }
      }
    },
    "/expenses/summary": {
      get: {
        summary: "Calculate total expenses",
        description: "Returns overall sum, total count, and category breakdown.",
        parameters: [
          {
            name: "category",
            in: "query",
            description: "Optional category filter",
            required: false,
            schema: { type: "string" }
          }
        ],
        responses: {
          "200": {
            description: "Summary object",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ExpenseSummary"
                }
              }
            }
          }
        }
      }
    },
    "/expenses/{id}": {
      get: {
        summary: "Get expense by ID",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" }
          }
        ],
        responses: {
          "200": {
            description: "Expense object",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Expense" }
              }
            }
          },
          "404": {
            description: "Expense not found"
          }
        }
      },
      delete: {
        summary: "Delete an expense",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" }
          }
        ],
        responses: {
          "200": {
            description: "Expense deleted successfully"
          },
          "404": {
            description: "Expense not found"
          }
        }
      }
    }
  },
  components: {
    schemas: {
      ExpenseInput: {
        type: "object",
        required: ["title", "amount", "category", "date"],
        properties: {
          id: { type: "string", example: "exp-101" },
          title: { type: "string", example: "Groceries" },
          amount: { type: "number", example: 45.50 },
          category: { type: "string", example: "Food" },
          date: { type: "string", example: "2026-08-01" }
        }
      },
      Expense: {
        type: "object",
        properties: {
          id: { type: "string", example: "exp-101" },
          title: { type: "string", example: "Groceries" },
          amount: { type: "number", example: 45.50 },
          category: { type: "string", example: "Food" },
          date: { type: "string", example: "2026-08-01" }
        }
      },
      ExpenseSummary: {
        type: "object",
        properties: {
          total_amount: { type: "number", example: 125.50 },
          total_count: { type: "integer", example: 3 },
          by_category: {
            type: "object",
            additionalProperties: { type: "number" },
            example: { Food: 45.50, Utilities: 80.00 }
          }
        }
      }
    }
  }
};

module.exports = openApiSpec;
