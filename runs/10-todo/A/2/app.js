(() => {
  const STORAGE_KEY = "task-workspace.tasks";

  const form = document.getElementById("task-form");
  const input = document.getElementById("task-input");
  const errorEl = document.getElementById("task-error");
  const listEl = document.getElementById("tasks");
  const remainingEl = document.getElementById("remaining");
  const emptyEl = document.getElementById("empty-state");
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));

  let tasks = loadTasks();
  let activeFilter = "all";

  function loadTasks() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(isValidTask);
    } catch {
      return [];
    }
  }

  function isValidTask(item) {
    return (
      item !== null &&
      typeof item === "object" &&
      typeof item.id === "string" &&
      item.id.length > 0 &&
      typeof item.text === "string" &&
      item.text.trim().length > 0 &&
      typeof item.completed === "boolean"
    );
  }

  function saveTasks() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Storage may be disabled or full; keep working in memory for this session.
    }
  }

  function createId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
    input.setAttribute("aria-invalid", "true");
  }

  function clearError() {
    if (errorEl.hidden) return;
    errorEl.textContent = "";
    errorEl.hidden = true;
    input.setAttribute("aria-invalid", "false");
  }

  function getFilteredTasks() {
    if (activeFilter === "active") {
      return tasks.filter((task) => !task.completed);
    }
    if (activeFilter === "completed") {
      return tasks.filter((task) => task.completed);
    }
    return tasks;
  }

  function render() {
    const remainingCount = tasks.filter((task) => !task.completed).length;
    remainingEl.textContent = `${remainingCount} remaining`;

    filterButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.filter === activeFilter));
    });

    const visibleTasks = getFilteredTasks();
    const fragment = document.createDocumentFragment();

    visibleTasks.forEach((task) => {
      const item = document.createElement("li");
      item.className = task.completed ? "task-item is-completed" : "task-item";
      item.dataset.id = task.id;

      const label = document.createElement("label");
      label.className = "task-label";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "task-checkbox";
      checkbox.checked = task.completed;
      checkbox.addEventListener("change", () => toggleTask(task.id, checkbox.checked));

      const textId = `task-text-${task.id}`;
      const text = document.createElement("span");
      text.id = textId;
      text.className = "task-text";
      text.textContent = task.text;

      label.append(checkbox, text);

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn-delete";
      deleteBtn.textContent = "Delete";
      deleteBtn.setAttribute("aria-describedby", textId);
      deleteBtn.addEventListener("click", () => deleteTask(task.id));

      item.append(label, deleteBtn);
      fragment.append(item);
    });

    listEl.replaceChildren(fragment);

    if (visibleTasks.length === 0) {
      const messages = {
        all: "No tasks yet. Add one above to get started.",
        active: "No active tasks.",
        completed: "No completed tasks.",
      };
      emptyEl.textContent = messages[activeFilter];
      emptyEl.hidden = false;
    } else {
      emptyEl.hidden = true;
    }
  }

  function addTask(rawText) {
    const text = rawText.trim();
    if (!text) {
      showError("Invalid task. Please enter a task.");
      input.focus();
      return;
    }

    tasks.push({ id: createId(), text, completed: false });
    saveTasks();
    input.value = "";
    clearError();
    render();
    input.focus();
  }

  function toggleTask(id, completed) {
    const target = tasks.find((task) => task.id === id);
    if (!target) return;
    target.completed = completed;
    saveTasks();
    render();

    // Keep keyboard focus on the toggled checkbox if it remains visible.
    const nextCheckbox = listEl.querySelector(`[data-id="${CSS.escape(id)}"] .task-checkbox`);
    if (nextCheckbox) {
      nextCheckbox.focus();
    } else {
      const fallback = listEl.querySelector(".task-checkbox") || input;
      fallback.focus();
    }
  }

  function deleteTask(id) {
    const visibleBefore = getFilteredTasks();
    const index = visibleBefore.findIndex((task) => task.id === id);
    tasks = tasks.filter((task) => task.id !== id);
    saveTasks();
    render();

    const buttons = listEl.querySelectorAll(".btn-delete");
    if (buttons.length === 0) {
      input.focus();
    } else {
      const nextIndex = Math.min(index, buttons.length - 1);
      buttons[Math.max(0, nextIndex)].focus();
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    addTask(input.value);
  });

  input.addEventListener("input", () => {
    if (input.value.trim().length > 0) {
      clearError();
    }
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !errorEl.hidden) {
      clearError();
    }
  });

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextFilter = button.dataset.filter;
      if (nextFilter === "all" || nextFilter === "active" || nextFilter === "completed") {
        activeFilter = nextFilter;
        render();
      }
    });
  });

  render();
})();
