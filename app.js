// Budget Tracker
// A beginner-friendly app: add income and expenses, see totals,
// a category breakdown, and progress toward a monthly spending goal.
// Everything is saved in the browser with localStorage — no server needed.

const STORAGE_KEY = "budget-tracker-transactions";
const GOAL_KEY = "budget-tracker-goal";

const form = document.querySelector("#transaction-form");
const list = document.querySelector("#transaction-list");
const emptyMessage = document.querySelector("#empty-message");
const filter = document.querySelector("#filter");
const goalInput = document.querySelector("#budget-goal");

const money = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
});

let transactions = loadTransactions();

function loadTransactions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  }[character]));
}

function totals() {
  const income = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);
  const expenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);
  return { income, expenses, balance: income - expenses };
}

function renderSummary() {
  const { income, expenses, balance } = totals();
  document.querySelector("#balance").textContent = money.format(balance);
  document.querySelector("#total-income").textContent = money.format(income);
  document.querySelector("#total-expenses").textContent = money.format(expenses);

  // The goal is monthly, so only count this calendar month's expenses —
  // otherwise December's spending would still fill the bar in January.
  const now = new Date();
  const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const monthExpenses = transactions
    .filter((item) => item.type === "expense" && item.date.startsWith(monthPrefix))
    .reduce((sum, item) => sum + item.amount, 0);

  const goal = Number(goalInput.value) || 0;
  const percent = goal > 0 ? Math.min((monthExpenses / goal) * 100, 100) : 0;
  document.querySelector("#budget-progress").style.width = `${percent}%`;
  document.querySelector("#budget-message").textContent = goal > 0
    ? `You have spent ${money.format(monthExpenses)} of your ${money.format(goal)} goal this month (${Math.round((monthExpenses / goal) * 100)}%).`
    : "Set a goal above to track your spending progress.";
}

function renderCategories() {
  const container = document.querySelector("#category-breakdown");
  const byCategory = {};

  transactions
    .filter((item) => item.type === "expense")
    .forEach((item) => {
      byCategory[item.category] = (byCategory[item.category] || 0) + item.amount;
    });

  const entries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  if (!entries.length) {
    container.innerHTML = '<p class="muted">Add an expense and its category will appear here.</p>';
    return;
  }

  const largest = entries[0][1];
  container.innerHTML = entries.map(([category, amount]) => `
    <div class="breakdown-row">
      <div class="breakdown-label">
        <span>${escapeHtml(category)}</span>
        <strong>${money.format(amount)}</strong>
      </div>
      <div class="bar"><span style="width: ${(amount / largest) * 100}%"></span></div>
    </div>
  `).join("");
}

function renderTransactions() {
  const visible = transactions
    .filter((item) => filter.value === "all" || item.type === filter.value)
    .sort((a, b) => b.date.localeCompare(a.date));

  emptyMessage.hidden = visible.length > 0;
  list.innerHTML = visible.map((item) => `
    <li class="transaction">
      <div>
        <strong>${escapeHtml(item.description)}</strong>
        <small>${escapeHtml(item.category)} · ${escapeHtml(item.date)}</small>
      </div>
      <div class="transaction-side">
        <span class="transaction-amount ${item.type === "income" ? "income" : "expense"}">
          ${item.type === "income" ? "+" : "−"}${money.format(item.amount)}
        </span>
        <button class="delete" type="button" data-delete="${item.id}" aria-label="Delete ${escapeHtml(item.description)}">Delete</button>
      </div>
    </li>
  `).join("");
}

function render() {
  renderSummary();
  renderCategories();
  renderTransactions();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  transactions.push({
    id: crypto.randomUUID(),
    description: document.querySelector("#description").value.trim(),
    amount: Number(document.querySelector("#amount").value),
    type: document.querySelector("#type").value,
    category: document.querySelector("#category").value,
    date: document.querySelector("#date").value,
  });

  saveTransactions();
  form.reset();
  document.querySelector("#date").valueAsDate = new Date();
  render();
});

list.addEventListener("click", (event) => {
  const id = event.target.dataset.delete;
  if (!id) return;
  transactions = transactions.filter((item) => item.id !== id);
  saveTransactions();
  render();
});

filter.addEventListener("change", renderTransactions);
goalInput.addEventListener("input", () => {
  localStorage.setItem(GOAL_KEY, goalInput.value);
  renderSummary();
});

document.querySelector("#load-examples").addEventListener("click", () => {
  // Loading examples replaces everything, so warn first if there is
  // real data to lose — one stray click shouldn't wipe it.
  if (
    transactions.length &&
    !confirm(
      `Load example data? This will replace your ${transactions.length} current transaction(s) and cannot be undone.`
    )
  ) {
    return;
  }
  const today = new Date().toISOString().slice(0, 10);
  transactions = [
    { id: crypto.randomUUID(), description: "Monthly salary", amount: 1800, type: "income", category: "Salary", date: today },
    { id: crypto.randomUUID(), description: "Rent", amount: 750, type: "expense", category: "Housing", date: today },
    { id: crypto.randomUUID(), description: "Groceries", amount: 86.4, type: "expense", category: "Food", date: today },
    { id: crypto.randomUUID(), description: "Metro pass", amount: 40, type: "expense", category: "Transport", date: today },
    { id: crypto.randomUUID(), description: "Coffee with a friend", amount: 6.5, type: "expense", category: "Entertainment", date: today },
  ];
  saveTransactions();
  render();
});

document.querySelector("#clear-all").addEventListener("click", () => {
  if (!transactions.length) return;
  if (!confirm("Delete all transactions? This cannot be undone.")) return;
  transactions = [];
  saveTransactions();
  render();
});

document.querySelector("#export-csv").addEventListener("click", () => {
  const rows = [
    ["Description", "Amount", "Type", "Category", "Date"],
    ...transactions.map((item) => [item.description, item.amount, item.type, item.category, item.date]),
  ];
  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  link.download = "budget-tracker.csv";
  link.click();
  URL.revokeObjectURL(link.href);
});

// Start the app.
goalInput.value = localStorage.getItem(GOAL_KEY) || 1000;
document.querySelector("#date").valueAsDate = new Date();
render();
