(function () {
  "use strict";

  const STORAGE_KEY = "task-workspace.tasks.v1";

  const form = document.getElementById("task-form");
  const input = document.getElementById("task-input");
  const errorEl = document.getElementById("error-message");
  const listEl = document.getElementById("tasks");
  const remainingEl = document.getElementById("remaining");
  const emptyStateEl = document.getElementById("empty-state");
  const filterButtons = Array.from(document.querySelectorAll(".btn-filter"));

  let currentFilter = "all";
  let tasks = loadTasks();

  function loadTasks() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(
          (item) =>
            item &&
            typeof item.id === "string" &&
            typeof item.text === "string" &&
            item.text.trim().length > 0 &&
            typeof item.completed === "boolean"
        )
        .map((item) => ({
          id: item.id,
          text: item.text.trim(),
          completed: item.completed,
        }));
    } catch (_err) {
      return [];
    }
  }

  function saveTasks() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (_err) {
      // Ignore storage quota or privacy-mode errors gracefully.
    }
  }

  function createId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return "task-" + Date.now() + "-" + Math.random().toString(36).slice(2, 9);
  }

  function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
    input.setAttribute("aria-invalid", "true");
  }

  function clearError() {
    if (!errorEl.hidden) {
      errorEl.textContent = "";
      errorEl.hidden = true;
    }
    input.removeAttribute("aria-invalid");
  }

  function getFilteredTasks() {
    if (currentFilter === "active") {
      return tasks.filter((t) => !t.completed);
    }
    if (currentFilter === "completed") {
      return tasks.filter((t) => t.completed);
    }
    return tasks;
  }

  function updateRemaining() {
    const activeCount = tasks.reduce((count, task) => count + (task.completed ? 0 : 1), 0);
    remainingEl.textContent = activeCount + " remaining";
  }

  function updateEmptyState(visibleCount) {
    if (visibleCount > 0) {
      emptyStateEl.hidden = true;
      emptyStateEl.textContent = "";
      return;
    }
    emptyStateEl.hidden = false;
    if (currentFilter === "active") {
      emptyStateEl.textContent = "No active tasks.";
    } else if (currentFilter === "completed") {
      emptyStateEl.textContent = "No completed tasks.";
    } else {
      emptyStateEl.textContent = "No tasks yet. Add one above to get started.";
    }
  }

  function updateFilterButtons() {
    for (const button of filterButtons) {
      const isActive = button.dataset.filter === currentFilter;
      button.setAttribute("aria-pressed", String(isActive));
    }
  }

  function restoreFocus(selector, index) {
    const candidates = listEl.querySelectorAll(selector);
    if (candidates.length > 0) {
      const targetIndex = Math.min(index, candidates.length - 1);
      candidates[targetIndex].focus();
      return;
    }
    input.focus();
  }

  function render() {
    const visible = getFilteredTasks();
    const fragment = document.createDocumentFragment();

    visible.forEach((task, visibleIndex) => {
      const item = document.createElement("li");
      item.className = "task-item" + (task.completed ? " is-completed" : "");
      item.dataset.id = task.id;

      const label = document.createElement("label");
      label.className = "task-label";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "task-checkbox";
      checkbox.checked = task.completed;
      checkbox.addEventListener("change", () => {
        toggleTask(task.id, visibleIndex);
      });

      const textSpan = document.createElement("span");
      textSpan.className = "task-text";
      const textId = "task-text-" + task.id;
      textSpan.id = textId;
      textSpan.textContent = task.text;

      label.appendChild(checkbox);
      label.appendChild(textSpan);

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-delete";
      deleteBtn.textContent = "Delete";
      deleteBtn.setAttribute("aria-describedby", textId);
      deleteBtn.addEventListener("click", () => {
        deleteTask(task.id, visibleIndex);
      });

      item.appendChild(label);
      item.appendChild(deleteBtn);
      fragment.appendChild(item);
    });

    listEl.textContent = "";
    listEl.appendChild(fragment);
    updateRemaining();
    updateEmptyState(visible.length);
    updateFilterButtons();
  }

  function addTask(rawValue) {
    const text = rawValue.trim();
    if (!text) {
      showError("Invalid: please enter a task.");
      input.focus();
      return;
    }
    clearError();
    tasks.push({
      id: createId(),
      text,
      completed: false,
    });
    saveTasks();
    input.value = "";
    render();
    input.focus();
  }

  function toggleTask(id, visibleIndex) {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    target.completed = !target.completed;
    saveTasks();
    render();

    if (currentFilter === "all") {
      const escaped = window.CSS && CSS.escape ? CSS.escape(id) : id;
      const checkbox = listEl.querySelector('[data-id="' + escaped + '"] .task-checkbox');
      if (checkbox) {
        checkbox.focus();
        return;
      }
    }
    restoreFocus(".task-checkbox", visibleIndex);
  }

  function deleteTask(id, visibleIndex) {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    render();
    restoreFocus(".btn-delete", visibleIndex);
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

  filterButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      const nextFilter = button.dataset.filter;
      if (nextFilter && nextFilter !== currentFilter) {
        currentFilter = nextFilter;
        render();
      }
    });

    button.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        const delta = event.key === "ArrowRight" ? 1 : -1;
        const nextIndex = (index + delta + filterButtons.length) % filterButtons.length;
        filterButtons[nextIndex].focus();
      }
    });
  });

  render();
})();
