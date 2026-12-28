const STORAGE_KEY = "taskflow.todos.v1";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const itemsLeftEl = document.getElementById("items-left");
const clearCompletedBtn = document.getElementById("clear-completed-btn");
const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));

let todos = loadTodos();
let activeFilter = "all";

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function addTodo(rawText) {
  const text = rawText.trim();
  if (!text) return;

  todos.unshift({
    id: createId(),
    text,
    completed: false,
  });

  saveTodos();
  render();
}

function toggleTodo(id) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  );
  saveTodos();
  render();
}

function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  render();
}

function clearCompleted() {
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  render();
}

function getFilteredTodos() {
  if (activeFilter === "active") {
    return todos.filter((todo) => !todo.completed);
  }
  if (activeFilter === "completed") {
    return todos.filter((todo) => todo.completed);
  }
  return todos;
}

function render() {
  const visibleTodos = getFilteredTodos();
  const fragment = document.createDocumentFragment();

  for (const todo of visibleTodos) {
    const li = document.createElement("li");
    li.className = todo.completed ? "todo-item completed" : "todo-item";
    li.dataset.id = todo.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;
    checkbox.setAttribute("aria-label", `Mark "${todo.text}" as completed`);

    const span = document.createElement("span");
    span.className = "todo-text";
    span.textContent = todo.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", `Delete "${todo.text}"`);

    li.append(checkbox, span, deleteBtn);
    fragment.appendChild(li);
  }

  list.replaceChildren(fragment);

  const remaining = todos.filter((todo) => !todo.completed).length;
  itemsLeftEl.textContent = `${remaining} ${remaining === 1 ? "item" : "items"} left`;

  const hasCompleted = todos.some((todo) => todo.completed);
  clearCompletedBtn.disabled = !hasCompleted;

  for (const btn of filterButtons) {
    const isActive = btn.dataset.filter === activeFilter;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  addTodo(input.value);
  input.value = "";
  input.focus();
});

list.addEventListener("change", (event) => {
  const checkbox = event.target.closest('input[type="checkbox"]');
  if (!checkbox) return;
  const item = checkbox.closest("[data-id]");
  if (!item) return;
  toggleTodo(item.dataset.id);
});

list.addEventListener("click", (event) => {
  const deleteBtn = event.target.closest(".delete-btn");
  if (!deleteBtn) return;
  const item = deleteBtn.closest("[data-id]");
  if (!item) return;
  deleteTodo(item.dataset.id);
});

for (const btn of filterButtons) {
  btn.addEventListener("click", () => {
    const nextFilter = btn.dataset.filter;
    if (!nextFilter || nextFilter === activeFilter) return;
    activeFilter = nextFilter;
    render();
  });
}

clearCompletedBtn.addEventListener("click", () => {
  clearCompleted();
});

render();
