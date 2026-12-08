let tasks = [];

let currentFilter = "all";

const taskForm = document.getElementById("taskForm");
const taskName = document.getElementById("taskName");
const taskClass = document.getElementById("taskClass");
const taskPriority = document.getElementById("taskPriority");
const taskContainer = document.getElementById("taskContainer");

function saveTasks() {

    localStorage.setItem("studyTasks", JSON.stringify(tasks));

}

function loadTasks() {

    const savedTasks = localStorage.getItem("studyTasks");

    if (savedTasks !== null) {
        tasks = JSON.parse(savedTasks);
    }

    displayTasks();

}

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const newTask = {

        id: Date.now(),

        name: taskName.value.trim(),

        subject: taskClass.value,

        priority: taskPriority.value,

        completed: false

    };

    tasks.push(newTask);

    saveTasks();

    displayTasks();

    taskForm.reset();

});

function displayTasks() {

    taskContainer.innerHTML = "";

    let filteredTasks = tasks;

    if (currentFilter === "completed") {

        filteredTasks = tasks.filter(task => task.completed);

    }

    else if (currentFilter === "incomplete") {

        filteredTasks = tasks.filter(task => !task.completed);

    }

    if (filteredTasks.length === 0) {

        taskContainer.innerHTML =
            '<p class="empty-message">No assignments found.</p>';

    }

    filteredTasks.forEach(function(task) {

        const taskCard = document.createElement("div");

        taskCard.className = "task-card";

        if (task.completed) {
            taskCard.classList.add("completed");
        }

        taskCard.innerHTML = `

            <div class="task-info">

                <h3>${escapeHTML(task.name)}</h3>

                <p>
                    ${escapeHTML(task.subject)}
                    ·
                    <span class="priority ${task.priority}">
                        ${task.priority} Priority
                    </span>
                </p>

            </div>

            <button
                class="complete-button"
                data-action="toggle"
                data-id="${task.id}"
            >
                ${task.completed ? "Mark Incomplete" : "Mark Complete"}
            </button>

            <button
                class="delete-button"
                data-action="delete"
                data-id="${task.id}"
            >
                Delete
            </button>

        `;

        taskContainer.appendChild(taskCard);

    });

    updateProgress();

}

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

}

taskContainer.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const taskId = Number(button.dataset.id);

    const action = button.dataset.action;

    if (action === "toggle") {

        const selectedTask = tasks.find(task => task.id === taskId);

        if (selectedTask) {
            selectedTask.completed = !selectedTask.completed;
        }

    }

    else if (action === "delete") {

        tasks = tasks.filter(task => task.id !== taskId);

    }

    saveTasks();

    displayTasks();

});

const filterButtons = document.querySelectorAll(".filter-button");

filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        displayTasks();

    });

});

function updateProgress() {

    const totalTasks = tasks.length;

    const completedTasks = tasks.filter(
        task => task.completed
    ).length;

    let percentage = 0;

    if (totalTasks > 0) {

        percentage = Math.round(
            (completedTasks / totalTasks) * 100
        );

    }

    document.getElementById("progressFill").style.width =
        percentage + "%";

    document.getElementById("progressPercent").textContent =
        percentage + "%";

    document.getElementById("progressText").textContent =
        `${completedTasks} of ${totalTasks} tasks completed`;

}

loadTasks();