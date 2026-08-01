document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const totalAmountEl = document.getElementById('totalAmount');
  const totalCountEl = document.getElementById('totalCount');
  const categoriesCountEl = document.getElementById('categoriesCount');
  const topCategoryEl = document.getElementById('topCategory');
  const topCategoryAmountEl = document.getElementById('topCategoryAmount');
  const visibleCountEl = document.getElementById('visibleCount');
  const expensesTableBody = document.getElementById('expensesTableBody');
  const categoryBreakdownList = document.getElementById('categoryBreakdownList');
  const emptyState = document.getElementById('emptyState');
  const searchInput = document.getElementById('searchInput');
  const categoryFilters = document.getElementById('categoryFilters');

  // Modal Elements
  const addModal = document.getElementById('addModal');
  const openAddModalBtn = document.getElementById('openAddModalBtn');
  const closeAddModalBtn = document.getElementById('closeAddModalBtn');
  const cancelAddBtn = document.getElementById('cancelAddBtn');
  const addExpenseForm = document.getElementById('addExpenseForm');
  const expDateInput = document.getElementById('expDate');
  const toastContainer = document.getElementById('toastContainer');

  // State
  let activeCategory = 'ALL';
  let searchQuery = '';

  // Set default date to today YYYY-MM-DD
  const todayStr = new Date().toISOString().split('T')[0];
  expDateInput.value = todayStr;

  // Initial Fetch
  fetchDashboardData();

  // Event Listeners
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    fetchExpenses();
  });

  categoryFilters.addEventListener('click', (e) => {
    if (e.target.classList.contains('filter-chip')) {
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      e.target.classList.add('active');
      activeCategory = e.target.getAttribute('data-category');
      fetchExpenses();
    }
  });

  // Modal Controls
  openAddModalBtn.addEventListener('click', () => {
    addModal.classList.remove('hidden');
  });

  const closeModal = () => addModal.classList.add('hidden');
  closeAddModalBtn.addEventListener('click', closeModal);
  cancelAddBtn.addEventListener('click', closeModal);

  addModal.addEventListener('click', (e) => {
    if (e.target === addModal) closeModal();
  });

  // Add Expense Submit
  addExpenseForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('expId').value.trim() || undefined;
    const title = document.getElementById('expTitle').value.trim();
    const amount = parseFloat(document.getElementById('expAmount').value);
    const category = document.getElementById('expCategory').value;
    const date = document.getElementById('expDate').value;

    const payload = { title, amount, category, date };
    if (id) payload.id = id;

    try {
      const res = await fetch('/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || 'Failed to add expense');
      }

      showToast(`Expense "${data.title}" added successfully!`, 'success');
      addExpenseForm.reset();
      expDateInput.value = todayStr;
      closeModal();
      fetchDashboardData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  // Delete Expense
  window.deleteExpense = async (id, title) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      const res = await fetch(`/expenses/${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (!res.ok) throw new Error(data.detail || 'Failed to delete');

      showToast(`Expense "${title}" deleted`, 'info');
      fetchDashboardData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Fetch Dashboard Summary + Expenses
  async function fetchDashboardData() {
    await Promise.all([fetchSummary(), fetchExpenses()]);
  }

  // Fetch Summary Endpoint
  async function fetchSummary() {
    try {
      const res = await fetch('/expenses/summary');
      const data = await res.json();

      totalAmountEl.textContent = `$${data.total_amount.toFixed(2)}`;
      totalCountEl.textContent = `${data.total_count} transaction${data.total_count === 1 ? '' : 's'} recorded`;

      const catKeys = Object.keys(data.by_category);
      categoriesCountEl.textContent = catKeys.length;

      // Find top spending category
      let topCat = 'None';
      let topVal = 0;

      for (const [cat, sum] of Object.entries(data.by_category)) {
        if (sum > topVal) {
          topVal = sum;
          topCat = cat;
        }
      }

      topCategoryEl.textContent = topCat;
      topCategoryAmountEl.textContent = `$${topVal.toFixed(2)} spent`;

      // Render Category Sidebar
      renderCategoryBreakdown(data.by_category);
    } catch (err) {
      console.error('Error fetching summary:', err);
    }
  }

  // Fetch Expenses with Filter & Search
  async function fetchExpenses() {
    try {
      let url = '/expenses?';
      if (activeCategory !== 'ALL') {
        url += `category=${encodeURIComponent(activeCategory)}&`;
      }
      if (searchQuery.trim() !== '') {
        url += `search=${encodeURIComponent(searchQuery.trim())}`;
      }

      const res = await fetch(url);
      const expenses = await res.json();

      renderTable(expenses);
    } catch (err) {
      console.error('Error fetching expenses:', err);
    }
  }

  // Render Table Rows
  function renderTable(expenses) {
    visibleCountEl.textContent = `${expenses.length} Item${expenses.length === 1 ? '' : 's'}`;

    if (expenses.length === 0) {
      expensesTableBody.innerHTML = '';
      emptyState.classList.remove('hidden');
      return;
    }

    emptyState.classList.add('hidden');
    expensesTableBody.innerHTML = expenses.map(exp => `
      <tr>
        <td>${escapeHtml(exp.date)}</td>
        <td><strong>${escapeHtml(exp.title)}</strong></td>
        <td><span class="category-tag">${escapeHtml(exp.category)}</span></td>
        <td class="amount-text">$${exp.amount.toFixed(2)}</td>
        <td>
          <button class="delete-btn" onclick="deleteExpense('${exp.id}', '${escapeHtml(exp.title)}')">
            <i class="ri-delete-bin-line"></i> Delete
          </button>
        </td>
      </tr>
    `).join('');
  }

  // Render Category Breakdown List
  function renderCategoryBreakdown(byCat) {
    const entries = Object.entries(byCat);
    if (entries.length === 0) {
      categoryBreakdownList.innerHTML = '<p style="color: var(--text-dim); font-size: 0.85rem;">No spending recorded yet.</p>';
      return;
    }

    categoryBreakdownList.innerHTML = entries.map(([cat, amount]) => `
      <div class="category-item">
        <span class="category-item-name">${escapeHtml(cat)}</span>
        <span class="category-item-val">$${amount.toFixed(2)}</span>
      </div>
    `).join('');
  }

  // Toast Helper
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<i class="ri-information-line"></i> <span>${escapeHtml(message)}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3500);
  }

  function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
});
