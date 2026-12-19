(() => {
  "use strict";

  const STORAGE_KEY = "task-workspace.tasks.v1";
  const VALID_FILTERS = new Set(["all", "active", "completed"]);
  const EMPTY_MESSAGES = {
    all: "No tasks yet.",
    active: "No active tasks.",
    completed: "No completed tasks."
  };

  function createId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  function validateTask(value) {
    const text = typeof value === "string" ? value.trim() : "";
    if (!text) {
      return { ok: false, message: "Invalid: enter a task name." };
    }
    return { ok: true, text };
  }

  function parseStoredTasks(raw) {
    if (!raw) {
      return [];
    }
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      const cleaned = [];
      for (const item of parsed) {
        if (!item || typeof item.text !== "string") {
          continue;
        }
        const text = item.text.trim();
        if (!text) {
          continue;
        }
        cleaned.push({
          id: typeof item.id === "string" && item.id ? item.id : createId(),
          text,
          done: Boolean(item.done)
        });
      }
      return cleaned;
    } catch {
      return [];
    }
  }

  function loadTasks(storage) {
    try {
      return parseStoredTasks(storage.getItem(STORAGE_KEY));
    } catch {
      return [];
    }
  }

  function saveTasks(storage, tasks) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Storage may be unavailable in private browsing or restricted iframes.
    }
  }

  function filterTasks(tasks, filter) {
    if (filter === "active") {
      return tasks.filter((task) => !task.done);
    }
    if (filter === "completed") {
      return tasks.filter((task) => task.done);
    }
    return tasks;
  }

  function countRemaining(tasks) {
    return tasks.reduce((total, task) => total + (task.done ? 0 : 1), 0);
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      STORAGE_KEY,
      validateTask,
      parseStoredTasks,
      loadTasks,
      saveTasks,
      filterTasks,
      countRemaining
    };
  }

  if (typeof document === "undefined") {
    return;
  }

  const form = document.getElementById("task-form");
  const input = document.getElementById("task-input");
  const errorEl = document.getElementById("task-error");
  const listEl = document.getElementById("tasks");
  const remainingEl = document.getElementById("remaining");
  const emptyEl = document.getElementById("empty-state");
  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));

  let tasks = loadTasks(window.localStorage);
  let activeFilter = "all";

  function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
    input.setAttribute("aria-invalid", "true");
  }

  function clearError() {
    errorEl.textContent = "";
    errorEl.hidden = true;
    input.removeAttribute("aria-invalid");
  }

  function createTaskElement(task) {
    const li = document.createElement("li");
    li.className = task.done ? "task-row is-done" : "task-row";
    li.dataset.taskId = task.id;

    const label = document.createElement("label");
    label.className = "task-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-toggle";
    checkbox.checked = task.done;

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-delete";
    deleteBtn.textContent = "Delete";

    label.append(checkbox, title);
    li.append(label, deleteBtn);
    return li;
  }

  function render() {
    const visible = filterTasks(tasks, activeFilter);
    const fragment = document.createDocumentFragment();
    for (const task of visible) {
      fragment.appendChild(createTaskElement(task));
    }
    listEl.replaceChildren(fragment);

    remainingEl.textContent = countRemaining(tasks) + " remaining";

    for (const btn of filterButtons) {
      btn.setAttribute("aria-pressed", String(btn.dataset.filter === activeFilter));
    }

    if (visible.length === 0) {
      emptyEl.textContent = EMPTY_MESSAGES[activeFilter];
      emptyEl.hidden = false;
    } else {
      emptyEl.hidden = true;
    }
  }

  function commitTasks() {
    saveTasks(window.localStorage, tasks);
    render();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const result = validateTask(input.value);
    if (!result.ok) {
      showError(result.message);
      input.focus();
      return;
    }

    clearError();
    tasks.push({ id: createId(), text: result.text, done: false });
    input.value = "";
    commitTasks();
    input.focus();
  });

  input.addEventListener("input", () => {
    if (!errorEl.hidden && input.value.trim()) {
      clearError();
    }
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !errorEl.hidden) {
      clearError();
    }
  });

  for (const btn of filterButtons) {
    btn.addEventListener("click", () => {
      const next = btn.dataset.filter;
      if (VALID_FILTERS.has(next)) {
        activeFilter = next;
        render();
      }
    });
  }

  listEl.addEventListener("change", (event) => {
    const target = event.target;
    if (!target.classList.contains("task-toggle")) {
      return;
    }
    const row = target.closest(".task-row");
    if (!row) {
      return;
    }
    const task = tasks.find((item) => item.id === row.dataset.taskId);
    if (!task) {
      return;
    }
    task.done = target.checked;
    commitTasks();
    // Restore focus to the toggled checkbox if it remains visible after re-render.
    const nextRow = listEl.querySelector('[data-task-id="' + task.id + '"]');
    if (nextRow) {
      nextRow.querySelector(".task-toggle").focus();
    } else {
      input.focus();
    }
  });

  listEl.addEventListener("click", (event) => {
    const target = event.target;
    if (!target.classList.contains("btn-delete")) {
      return;
    }
    const row = target.closest(".task-row");
    if (!row) {
      return;
    }
    const rows = Array.from(listEl.querySelectorAll(".task-row"));
    const visibleIndex = rows.indexOf(row);
    tasks = tasks.filter((item) => item.id !== row.dataset.taskId);
    commitTasks();

    const nextButtons = listEl.querySelectorAll(".btn-delete");
    if (nextButtons.length > 0) {
      const focusIdx = Math.min(visibleIndex, nextButtons.length - 1);
      nextButtons[focusIdx].focus();
    } else {
      input.focus();
    }
  });

  render();
})();
