"use strict";

const STORAGE_KEY = "task-workspace:tasks";

const EMPTY_MESSAGES = {
  all: "No tasks yet. Add one above.",
  active: "No active tasks.",
  completed: "No completed tasks."
};

let tasks = [];
let currentFilter = "all";

const form = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskError = document.getElementById("task-error");
const storageWarning = document.getElementById("storage-warning");
const taskList = document.getElementById("tasks");
const remainingEl = document.getElementById("remaining");
const emptyState = document.getElementById("empty-state");
const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));

function createId() {
  // Avoid crypto.randomUUID so file:// origins work without secure-context errors.
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
}

function isValidTask(item) {
  return (
    item !== null &&
    typeof item === "object" &&
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    item.title.trim().length > 0 &&
    typeof item.completed === "boolean"
  );
}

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
    return parsed.filter(isValidTask);
  } catch (err) {
    showStorageWarning("Could not read saved tasks from local storage.");
    return [];
  }
}

function saveTasks(nextTasks) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTasks));
    hideStorageWarning();
  } catch (err) {
    showStorageWarning("Could not save tasks to local storage.");
  }
}

function showStorageWarning(message) {
  storageWarning.textContent = message;
  storageWarning.hidden = false;
}

function hideStorageWarning() {
  storageWarning.textContent = "";
  storageWarning.hidden = true;
}

function setError(message) {
  if (message) {
    taskError.textContent = message;
    taskError.hidden = false;
    taskInput.setAttribute("aria-invalid", "true");
  } else {
    taskError.textContent = "";
    taskError.hidden = true;
    taskInput.removeAttribute("aria-invalid");
  }
}

function getVisibleTasks() {
  if (currentFilter === "active") {
    return tasks.filter(function (task) {
      return !task.completed;
    });
  }
  if (currentFilter === "completed") {
    return tasks.filter(function (task) {
      return task.completed;
    });
  }
  return tasks;
}

function updateRemaining() {
  const count = tasks.filter(function (task) {
    return !task.completed;
  }).length;
  const noun = count === 1 ? "task" : "tasks";
  remainingEl.textContent = count + " " + noun + " remaining";
}

function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = task.completed ? "task-item is-completed" : "task-item";
  li.dataset.id = task.id;

  const label = document.createElement("label");
  label.className = "task-label";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-check";
  checkbox.checked = task.completed;
  checkbox.addEventListener("change", function () {
    toggleTask(task.id);
  });

  const text = document.createElement("span");
  text.className = "task-text";
  text.textContent = task.title;

  label.appendChild(checkbox);
  label.appendChild(text);

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "btn-delete";
  deleteBtn.textContent = "Delete";
  deleteBtn.addEventListener("click", function () {
    deleteTask(task.id);
  });

  li.appendChild(label);
  li.appendChild(deleteBtn);
  return li;
}

function render() {
  const visible = getVisibleTasks();
  taskList.textContent = "";

  visible.forEach(function (task) {
    taskList.appendChild(createTaskElement(task));
  });

  if (visible.length === 0) {
    emptyState.textContent = EMPTY_MESSAGES[currentFilter];
    emptyState.hidden = false;
  } else {
    emptyState.textContent = "";
    emptyState.hidden = true;
  }

  filterButtons.forEach(function (btn) {
    btn.setAttribute("aria-pressed", String(btn.dataset.filter === currentFilter));
  });

  updateRemaining();
}

function addTask(rawTitle) {
  const title = rawTitle.trim();
  if (!title) {
    setError("Invalid: enter a task before adding.");
    taskInput.focus();
    return false;
  }

  tasks.push({
    id: createId(),
    title: title,
    completed: false
  });
  saveTasks(tasks);
  setError("");
  taskInput.value = "";
  render();
  taskInput.focus();
  return true;
}

function toggleTask(id) {
  const target = tasks.find(function (task) {
    return task.id === id;
  });
  if (!target) {
    return;
  }
  target.completed = !target.completed;
  saveTasks(tasks);
  render();

  const updatedCheckbox = taskList.querySelector(
    'li[data-id="' + id + '"] .task-check'
  );
  if (updatedCheckbox) {
    updatedCheckbox.focus();
  }
}

function deleteTask(id) {
  const visibleBefore = getVisibleTasks();
  const visibleIndex = visibleBefore.findIndex(function (task) {
    return task.id === id;
  });

  tasks = tasks.filter(function (task) {
    return task.id !== id;
  });
  saveTasks(tasks);
  render();

  const remainingButtons = taskList.querySelectorAll(".btn-delete");
  if (remainingButtons.length > 0) {
    const focusIndex = Math.min(visibleIndex, remainingButtons.length - 1);
    remainingButtons[focusIndex].focus();
  } else {
    taskInput.focus();
  }
}

function setFilter(nextFilter) {
  if (nextFilter !== "all" && nextFilter !== "active" && nextFilter !== "completed") {
    return;
  }
  currentFilter = nextFilter;
  render();
}

form.addEventListener("submit", function (event) {
  event.preventDefault();
  addTask(taskInput.value);
});

taskInput.addEventListener("input", function () {
  if (taskInput.value.trim().length > 0 && !taskError.hidden) {
    setError("");
  }
});

filterButtons.forEach(function (btn) {
  btn.addEventListener("click", function () {
    setFilter(btn.dataset.filter);
  });
});

tasks = loadTasks();
render();
