(function () {
  "use strict";

  var STORAGE_KEY = "task-workspace.tasks.v1";
  var VALID_FILTERS = ["all", "active", "completed"];

  /** @type {Array<{id: string, text: string, completed: boolean}>} */
  var tasks = loadTasks();
  /** @type {"all" | "active" | "completed"} */
  var activeFilter = "all";

  var form = document.getElementById("task-form");
  var input = document.getElementById("task-input");
  var errorEl = document.getElementById("task-error");
  var listEl = document.getElementById("tasks");
  var emptyStateEl = document.getElementById("empty-state");
  var remainingEl = document.getElementById("remaining");
  var filterButtons = Array.prototype.slice.call(
    document.querySelectorAll(".filter-btn")
  );

  function generateId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return "task-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  function loadTasks() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(function (item) {
          return (
            item &&
            typeof item === "object" &&
            typeof item.id === "string" &&
            typeof item.text === "string" &&
            item.text.trim().length > 0 &&
            typeof item.completed === "boolean"
          );
        })
        .map(function (item) {
          return {
            id: item.id,
            text: item.text,
            completed: item.completed
          };
        });
    } catch (_err) {
      return [];
    }
  }

  function saveTasks() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (_err) {
      // Ignore storage quota / privacy mode errors gracefully.
    }
  }

  function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
    input.setAttribute("aria-invalid", "true");
  }

  function clearError() {
    if (!errorEl.hidden) {
      errorEl.hidden = true;
    }
    input.setAttribute("aria-invalid", "false");
  }

  function getFilteredTasks() {
    if (activeFilter === "active") {
      return tasks.filter(function (task) {
        return !task.completed;
      });
    }
    if (activeFilter === "completed") {
      return tasks.filter(function (task) {
        return task.completed;
      });
    }
    return tasks;
  }

  function updateRemaining() {
    var count = tasks.reduce(function (total, task) {
      return task.completed ? total : total + 1;
    }, 0);
    remainingEl.textContent = count === 1 ? "1 remaining" : count + " remaining";
  }

  function updateFilterButtons() {
    filterButtons.forEach(function (btn) {
      var isActive = btn.getAttribute("data-filter") === activeFilter;
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  function updateEmptyState(visibleCount) {
    if (visibleCount > 0) {
      emptyStateEl.hidden = true;
      return;
    }

    if (tasks.length === 0) {
      emptyStateEl.textContent = "No tasks yet. Add one above to get started.";
    } else if (activeFilter === "active") {
      emptyStateEl.textContent = "No active tasks remaining.";
    } else if (activeFilter === "completed") {
      emptyStateEl.textContent = "No completed tasks yet.";
    } else {
      emptyStateEl.textContent = "No tasks to show.";
    }
    emptyStateEl.hidden = false;
  }

  function createTaskElement(task) {
    var li = document.createElement("li");
    li.className = "task-item" + (task.completed ? " is-completed" : "");
    li.setAttribute("data-task-id", task.id);

    var main = document.createElement("div");
    main.className = "task-main";

    var checkboxId = "checkbox-" + task.id;
    var labelId = "label-" + task.id;

    var checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = checkboxId;
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", function () {
      toggleTask(task.id, checkbox.checked);
    });

    var label = document.createElement("label");
    label.id = labelId;
    label.htmlFor = checkboxId;
    label.className = "task-label";
    label.textContent = task.text;

    main.appendChild(checkbox);
    main.appendChild(label);

    var deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-describedby", labelId);
    deleteBtn.addEventListener("click", function () {
      deleteTask(task.id);
    });

    li.appendChild(main);
    li.appendChild(deleteBtn);

    return li;
  }

  function render() {
    var visibleTasks = getFilteredTasks();
    var fragment = document.createDocumentFragment();

    visibleTasks.forEach(function (task) {
      fragment.appendChild(createTaskElement(task));
    });

    listEl.textContent = "";
    listEl.appendChild(fragment);

    updateRemaining();
    updateFilterButtons();
    updateEmptyState(visibleTasks.length);
  }

  function addTask(rawText) {
    var trimmed = rawText.trim();
    if (!trimmed) {
      showError("Invalid: please enter a task.");
      input.focus();
      return false;
    }

    clearError();
    tasks.push({
      id: generateId(),
      text: trimmed,
      completed: false
    });
    saveTasks();
    render();
    input.value = "";
    input.focus();
    return true;
  }

  function toggleTask(id, completed) {
    var changed = false;
    for (var i = 0; i < tasks.length; i += 1) {
      if (tasks[i].id === id) {
        tasks[i].completed = Boolean(completed);
        changed = true;
        break;
      }
    }
    if (!changed) return;

    saveTasks();
    render();

    // Preserve keyboard focus after re-rendering if the checkbox is still visible.
    var nextCheckbox = document.getElementById("checkbox-" + id);
    if (nextCheckbox) {
      nextCheckbox.focus();
    } else {
      input.focus();
    }
  }

  function deleteTask(id) {
    var visibleBefore = getFilteredTasks();
    var visibleIndex = -1;
    for (var i = 0; i < visibleBefore.length; i += 1) {
      if (visibleBefore[i].id === id) {
        visibleIndex = i;
        break;
      }
    }

    tasks = tasks.filter(function (task) {
      return task.id !== id;
    });
    saveTasks();
    render();

    // Move keyboard focus to a logical neighbor after deletion.
    var remainingItems = listEl.querySelectorAll(".btn-delete");
    if (remainingItems.length > 0) {
      var targetIndex = Math.min(Math.max(visibleIndex, 0), remainingItems.length - 1);
      remainingItems[targetIndex].focus();
    } else {
      input.focus();
    }
  }

  function setFilter(filter) {
    if (VALID_FILTERS.indexOf(filter) === -1) return;
    if (activeFilter === filter) return;
    activeFilter = filter;
    render();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    addTask(input.value);
  });

  input.addEventListener("input", function () {
    if (input.value.trim().length > 0) {
      clearError();
    }
  });

  input.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !errorEl.hidden) {
      clearError();
    }
  });

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter");
      setFilter(filter);
    });
  });

  render();
})();
