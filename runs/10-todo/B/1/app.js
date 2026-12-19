(() => {
  "use strict";

  const STORAGE_KEY = "task-workspace-items-v1";
  const VALID_FILTERS = new Set(["all", "active", "completed"]);

  const form = document.getElementById("task-form");
  const taskInput = document.getElementById("task-input");
  const taskError = document.getElementById("task-error");
  const taskList = document.getElementById("tasks");
  const remainingEl = document.getElementById("remaining");
  const emptyStateEl = document.getElementById("empty-state");
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));

  let tasks = loadTasks();
  let currentFilter = "all";

  function loadTasks() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed
        .filter(
          (item) =>
            item &&
            typeof item.id === "string" &&
            typeof item.title === "string" &&
            item.title.trim().length > 0 &&
            typeof item.completed === "boolean"
        )
        .map((item) => ({
          id: item.id,
          title: item.title.trim(),
          completed: item.completed,
        }));
    } catch {
      return [];
    }
  }

  function saveTasks() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota or privacy-mode errors without breaking UI interaction.
    }
  }

  function createTaskId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function showError(message) {
    taskError.textContent = message;
    taskError.hidden = false;
    taskInput.setAttribute("aria-invalid", "true");
    taskInput.setAttribute("aria-describedby", "task-error");
  }

  function clearError() {
    taskError.textContent = "";
    taskError.hidden = true;
    taskInput.setAttribute("aria-invalid", "false");
    taskInput.removeAttribute("aria-describedby");
  }

  function getFilteredTasks() {
    if (currentFilter === "active") {
      return tasks.filter((task) => !task.completed);
    }
    if (currentFilter === "completed") {
      return tasks.filter((task) => task.completed);
    }
    return tasks;
  }

  function updateRemaining() {
    const activeCount = tasks.filter((task) => !task.completed).length;
    remainingEl.textContent = `${activeCount} remaining`;
  }

  function updateEmptyState(visibleCount) {
    if (visibleCount > 0) {
      emptyStateEl.hidden = true;
      emptyStateEl.textContent = "";
      return;
    }

    if (tasks.length === 0) {
      emptyStateEl.textContent = "No tasks yet. Add your first task above.";
    } else if (currentFilter === "active") {
      emptyStateEl.textContent = "No active tasks remaining.";
    } else if (currentFilter === "completed") {
      emptyStateEl.textContent = "No completed tasks yet.";
    } else {
      emptyStateEl.textContent = "No tasks to show.";
    }
    emptyStateEl.hidden = false;
  }

  function updateFilterButtons() {
    for (const button of filterButtons) {
      const isSelected = button.dataset.filter === currentFilter;
      button.setAttribute("aria-pressed", String(isSelected));
    }
  }

  function buildTaskElement(task) {
    const item = document.createElement("li");
    item.className = task.completed ? "task-item is-completed" : "task-item";
    item.dataset.id = task.id;

    const main = document.createElement("div");
    main.className = "task-item-main";

    const checkboxId = `task-check-${task.id}`;
    const labelId = `task-label-${task.id}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = checkboxId;
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", () => toggleTask(task.id, checkbox.checked));

    const label = document.createElement("label");
    label.id = labelId;
    label.className = "task-label";
    label.htmlFor = checkboxId;
    label.textContent = task.title;

    main.append(checkbox, label);

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-describedby", labelId);
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    item.append(main, deleteButton);
    return item;
  }

  function render() {
    const visibleTasks = getFilteredTasks();
    const fragment = document.createDocumentFragment();

    for (const task of visibleTasks) {
      fragment.appendChild(buildTaskElement(task));
    }

    taskList.replaceChildren(fragment);
    updateRemaining();
    updateEmptyState(visibleTasks.length);
    updateFilterButtons();
  }

  function addTask(rawValue) {
    const title = rawValue.trim();
    if (title.length === 0) {
      showError("Invalid task: please enter a task before adding.");
      taskInput.focus();
      return;
    }

    clearError();
    tasks.push({
      id: createTaskId(),
      title,
      completed: false,
    });
    saveTasks();
    taskInput.value = "";
    render();
    taskInput.focus();
  }

  function toggleTask(taskId, completed) {
    const target = tasks.find((task) => task.id === taskId);
    if (!target) {
      return;
    }
    target.completed = completed;
    saveTasks();
    render();

    const updatedCheckbox = taskList.querySelector(
      `li[data-id="${CSS.escape(taskId)}"] .task-checkbox`
    );
    if (updatedCheckbox) {
      updatedCheckbox.focus();
    } else {
      const activeFilterBtn = filterButtons.find(
        (btn) => btn.dataset.filter === currentFilter
      );
      if (activeFilterBtn) {
        activeFilterBtn.focus();
      }
    }
  }

  function deleteTask(taskId) {
    const visibleBefore = getFilteredTasks();
    const visibleIndex = visibleBefore.findIndex((task) => task.id === taskId);

    tasks = tasks.filter((task) => task.id !== taskId);
    saveTasks();
    render();

    const visibleAfter = getFilteredTasks();
    if (visibleAfter.length === 0) {
      taskInput.focus();
      return;
    }

    const focusIndex = Math.min(Math.max(visibleIndex, 0), visibleAfter.length - 1);
    const nextTaskId = visibleAfter[focusIndex].id;
    const nextDeleteBtn = taskList.querySelector(
      `li[data-id="${CSS.escape(nextTaskId)}"] .delete-btn`
    );
    if (nextDeleteBtn) {
      nextDeleteBtn.focus();
    }
  }

  function setFilter(nextFilter) {
    if (!VALID_FILTERS.has(nextFilter)) {
      return;
    }
    currentFilter = nextFilter;
    render();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    addTask(taskInput.value);
  });

  taskInput.addEventListener("input", () => {
    if (!taskError.hidden && taskInput.value.trim().length > 0) {
      clearError();
    }
  });

  taskInput.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      taskInput.value = "";
      clearError();
    }
  });

  for (const button of filterButtons) {
    button.addEventListener("click", () => {
      setFilter(button.dataset.filter);
    });
  }

  render();
})();
