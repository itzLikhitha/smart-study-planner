console.log("Smart Study Planner loaded! 🚀");

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskDate = document.getElementById("taskDate");
const taskPriority = document.getElementById("taskPriority");
const taskList = document.getElementById("taskList");
const progressBar = document.getElementById("progressBar");
const searchInput = document.getElementById("searchInput");

let currentFilter = 'all';
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Sort tasks by date initially
tasks.sort((a, b) => new Date(a.date) - new Date(b.date));
renderTasks();

// Handle new task submission
taskForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const taskText = taskInput.value.trim();
  const taskDueDate = taskDate.value;
  const taskPriorityValue = taskPriority.value;

  if (!taskText || !taskDueDate || !taskPriorityValue) {
    alert("Please enter a task, select a date, and choose a priority!");
    return;
  }

  const task = {
    text: taskText,
    date: taskDueDate,
    priority: taskPriorityValue,
    completed: false
  };

  tasks.push(task);
  localStorage.setItem("tasks", JSON.stringify(tasks));

  renderTasks();

  taskInput.value = "";
  taskDate.value = "";
  taskPriority.value = "";
});

// Add task to DOM
function addTaskToDOM(task) {
  const li = document.createElement("li");

  // Checkbox
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = task.completed;

  checkbox.addEventListener("change", function() {
    task.completed = checkbox.checked;
    localStorage.setItem("tasks", JSON.stringify(tasks));
    renderTasks();
  });

  // Task text
  const span = document.createElement("span");
  span.textContent = `${task.text} (Due: ${task.date})`;

  // Priority badge
  const prioritySpan = document.createElement("span");
  prioritySpan.textContent = ` [${task.priority}]`;
  prioritySpan.style.marginLeft = "10px";
  if (task.priority === "High") prioritySpan.style.color = "#c0392b";
  else if (task.priority === "Medium") prioritySpan.style.color = "#f39c12";
  else prioritySpan.style.color = "#27ae60";

  span.appendChild(prioritySpan);

  // Delete button
  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "Delete";
  deleteBtn.addEventListener("click", function() {
    tasks = tasks.filter(t => t !== task);
    localStorage.setItem("tasks", JSON.stringify(tasks));
    renderTasks();
  });

  li.appendChild(checkbox);
  li.appendChild(span);
  li.appendChild(deleteBtn);

  // Color-coding and blinking for overdue tasks
  const today = new Date().toISOString().split('T')[0];

  if (!task.completed) {
    if (task.date < today) {
      li.style.backgroundColor = "#e74c3c"; // red
      li.classList.add("blink"); // blinking effect
    } else if (task.date === today) {
      li.style.backgroundColor = "#f1c40f"; // yellow
    } else {
      li.style.backgroundColor = "#2ecc71"; // green
    }
  } else {
    li.classList.add("completed"); // gray with strike-through
  }

  taskList.appendChild(li);
  updateProgress();
}

// Update progress bar
function updateProgress() {
  const completedTasks = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const progressPercent = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
  progressBar.style.width = progressPercent + "%";
  progressBar.textContent = progressPercent + "%";
}

// Render tasks according to current filter
function renderTasks() {
  taskList.innerHTML = "";

  tasks.sort((a, b) => new Date(a.date) - new Date(b.date));

  let filteredTasks = [];

  if (currentFilter === 'all') filteredTasks = tasks;
  else if (currentFilter === 'pending') filteredTasks = tasks.filter(task => !task.completed);
  else if (currentFilter === 'completed') filteredTasks = tasks.filter(task => task.completed);

  // Apply search filter
  const query = searchInput.value.toLowerCase();
  if (query) {
    filteredTasks = filteredTasks.filter(task => task.text.toLowerCase().includes(query));
  }

  filteredTasks.forEach(task => addTaskToDOM(task));
}

// Filter tasks when filter buttons are clicked
function filterTasks(filterType) {
  currentFilter = filterType;
  renderTasks();
}

// Search tasks in real-time
searchInput.addEventListener("input", function() {
  renderTasks();
});
