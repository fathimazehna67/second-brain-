
/* =====================================================
   SECOND BRAIN — YOUR MIND, WITHOUT LIMITS.
   Main JavaScript Application
===================================================== */

"use strict";

// ---------------- CONFIGURATION ----------------

// Add your deployed backend URL here later.
const API_URL = "https://second-brain-c2fd.onrender.com";

const STORAGE_KEY = "secondBrainData";

const defaultData = {
  notes: [],
  tasks: [],
  plans: [],
  goals: [],
  ideas: [],
  profile: {
    name: "",
    email: ""
  },
  messages: []
};

// ---------------- STORAGE SYSTEM ----------------

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? {...defaultData, ...JSON.parse(saved)} : structuredClone(defaultData);
  } catch (error) {
    console.error("Storage error:", error);
    return structuredClone(defaultData);
  }
}

let data = loadData();

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    updateDashboard();
  } catch (error) {
    alert("Storage is full or unavailable. Please check your browser settings.");
  }
}

// ---------------- HELPERS ----------------

function createId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function formatDate(date = new Date()) {
  return new Date(date).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function showEmpty(element, message) {
  element.innerHTML = `<p class="empty-state">${escapeHTML(message)}</p>`;
}

// ---------------- PAGE NAVIGATION ----------------

const pageTitles = {
  home: "Your world, organised.",
  ai: "Your intelligent companion.",
  notes: "Your knowledge library.",
  tasks: "Make every day count.",
  planner: "Design your perfect day.",
  goals: "Build your future.",
  ideas: "Your creative universe.",
  profile: "Your personal space."
};

function showPage(pageName) {
  const page = document.getElementById(pageName);

  if (!page) return;

  document.querySelectorAll(".page").forEach(section => {
    section.classList.remove("active");
  });

  page.classList.add("active");

  document.querySelectorAll("[data-page]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === pageName
    );
  });

  const title = document.getElementById("page-title");

  if (title) {
    title.textContent = pageTitles[pageName] || "SECOND BRAIN";
  }

  if (pageName === "ai") {
    const chat = document.getElementById("chat-input");
    if (chat) setTimeout(() => chat.focus(), 100);
  }

  window.scrollTo({top: 0, behavior: "smooth"});
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

// ---------------- DASHBOARD ----------------

function updateDashboard() {
  const counters = {
    "note-count": data.notes.length,
    "task-count": data.tasks.length,
    "idea-count": data.ideas.length,
    "goal-count": data.goals.filter(goal => !goal.completed).length
  };

  Object.entries(counters).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  });

  renderRecentActivity();
}

function renderRecentActivity() {
  const container = document.getElementById("recent-activity");

  if (!container) return;

  const activities = [
    ...data.notes.map(item => ({...item, type: "Note"})),
    ...data.tasks.map(item => ({...item, type: "Task"})),
    ...data.ideas.map(item => ({...item, type: "Idea"})),
    ...data.goals.map(item => ({...item, type: "Goal"}))
  ].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);

  if (!activities.length) {
    showEmpty(container, "Your recent activity will appear here.");
    return;
  }

  container.innerHTML = activities.map(item => `
    <div class="list-item">
      <div>
        <h4>${escapeHTML(item.title)}</h4>
        <p>${escapeHTML(item.type)} · ${formatDate(item.createdAt)}</p>
      </div>
      <span style="color:#D7B66B">✦</span>
    </div>
  `).join("");
}

// ---------------- NOTES SYSTEM ----------------

const noteForm = document.getElementById("note-form");

function renderNotes() {
  const container = document.getElementById("notes-list");

  if (!container) return;

  if (!data.notes.length) {
    showEmpty(container, "Your knowledge library is waiting for its first note.");
    return;
  }

  container.innerHTML = data.notes.map(note => `
    <div class="list-item">
      <div>
        <h4>${escapeHTML(note.title)}</h4>
        <p>${escapeHTML(note.content)}</p>
        <p style="margin-top:7px">${formatDate(note.createdAt)}</p>
      </div>
      <button class="delete" data-delete-note="${escapeHTML(note.id)}" aria-label="Delete note">✕</button>
    </div>
  `).join("");
}

if (noteForm) {
  noteForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = document.getElementById("note-title").value.trim();
    const content = document.getElementById("note-content").value.trim();

    if (!title || !content) return;

    data.notes.unshift({
      id: createId(),
      title,
      content,
      createdAt: Date.now()
    });

    saveData();
    renderNotes();
    noteForm.reset();

    alert("Your note has been saved!");
  });
}

document.getElementById("notes-list")?.addEventListener("click", event => {
  const button = event.target.closest("[data-delete-note]");
  if (!button) return;

  const id = button.dataset.deleteNote;

  if (confirm("Delete this note?")) {
    data.notes = data.notes.filter(note => note.id !== id);
    saveData();
    renderNotes();
  }
});

// ---------------- TASK MANAGEMENT ----------------

const taskForm = document.getElementById("task-form");

function renderTasks() {
  const container = document.getElementById("tasks-list");

  if (!container) return;

  if (!data.tasks.length) {
    showEmpty(container, "No tasks yet. Add your first task!");
    return;
  }

  container.innerHTML = data.tasks.map(task => `
    <div class="list-item">
      <div style="display:flex;align-items:center;gap:12px;min-width:0">
        <input type="checkbox" class="check"
          data-toggle-task="${escapeHTML(task.id)}"
          ${task.completed ? "checked" : ""}>
        <div>
          <h4 class="${task.completed ? "done" : ""}">
            ${escapeHTML(task.title)}
          </h4>
          <p>${task.completed ? "Completed" : "In progress"} · ${formatDate(task.createdAt)}</p>
        </div>
      </div>
      <button class="delete" data-delete-task="${escapeHTML(task.id)}" aria-label="Delete task">✕</button>
    </div>
  `).join("");
}

if (taskForm) {
  taskForm.addEventListener("submit", event => {
    event.preventDefault();

    const input = document.getElementById("task-input");
    const title = input.value.trim();

    if (!title) return;

    data.tasks.unshift({
      id: createId(),
      title,
      completed: false,
      createdAt: Date.now()
    });

    saveData();
    renderTasks();
    taskForm.reset();
  });
}

document.getElementById("tasks-list")?.addEventListener("click", event => {
  const deleteButton = event.target.closest("[data-delete-task]");

  if (deleteButton) {
    const id = deleteButton.dataset.deleteTask;

    if (confirm("Delete this task?")) {
      data.tasks = data.tasks.filter(task => task.id !== id);
      saveData();
      renderTasks();
    }
  }
});

document.getElementById("tasks-list")?.addEventListener("change", event => {
  const checkbox = event.target.closest("[data-toggle-task]");
  if (!checkbox) return;

  const task = data.tasks.find(item => item.id === checkbox.dataset.toggleTask);

  if (task) {
    task.completed = checkbox.checked;
    saveData();
    renderTasks();
  }
});

// ---------------- DAILY PLANNER ----------------

const planForm = document.getElementById("plan-form");

function renderPlanner() {
  const container = document.getElementById("planner-list");

  if (!container) return;

  const plans = [...data.plans].sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time)
  );

  if (!plans.length) {
    showEmpty(container, "Your schedule will appear here.");
    return;
  }

  container.innerHTML = plans.map(plan => `
    <div class="list-item">
      <div>
        <h4>${escapeHTML(plan.title)}</h4>
        <p>${escapeHTML(plan.date)} · ${escapeHTML(plan.time)}</p>
      </div>
      <button class="delete" data-delete-plan="${escapeHTML(plan.id)}" aria-label="Delete event">✕</button>
    </div>
  `).join("");
}

if (planForm) {
  const dateInput = document.getElementById("plan-date");

  if (dateInput) {
    dateInput.value = new Date().toLocaleDateString("en-CA");
  }

  planForm.addEventListener("submit", event => {
    event.preventDefault();

    const date = document.getElementById("plan-date").value;
    const title = document.getElementById("plan-title").value.trim();
    const time = document.getElementById("plan-time").value;

    if (!date || !title || !time) return;

    data.plans.push({
      id: createId(),
      date,
      title,
      time,
      createdAt: Date.now()
    });

    saveData();
    renderPlanner();
    planForm.reset();

    dateInput.value = new Date().toLocaleDateString("en-CA");
  });
}

document.getElementById("planner-list")?.addEventListener("click", event => {
  const button = event.target.closest("[data-delete-plan]");
  if (!button) return;

  if (confirm("Delete this planner event?")) {
    data.plans = data.plans.filter(
      plan => plan.id !== button.dataset.deletePlan
    );

    saveData();
    renderPlanner();
  }
});

// ---------------- GOALS SYSTEM ----------------

const goalForm = document.getElementById("goal-form");

function renderGoals() {
  const container = document.getElementById("goals-list");

  if (!container) return;

  if (!data.goals.length) {
    showEmpty(container, "Your next achievement starts with one goal.");
    return;
  }

  container.innerHTML = data.goals.map(goal => `
    <div class="list-item">
      <div style="min-width:0">
        <h4>${escapeHTML(goal.title)}</h4>
        <p>${escapeHTML(goal.description || "A new personal goal.")}</p>
        <p style="margin-top:7px">${goal.completed ? "Completed ✓" : "In progress"}</p>
      </div>
      <div style="display:flex;align-items:center;gap:8px">
        <input type="checkbox" class="check"
          data-toggle-goal="${escapeHTML(goal.id)}"
          ${goal.completed ? "checked" : ""}>
        <button class="delete" data-delete-goal="${escapeHTML(goal.id)}" aria-label="Delete goal">✕</button>
      </div>
    </div>
  `).join("");
}

if (goalForm) {
  goalForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = document.getElementById("goal-title").value.trim();
    const description = document.getElementById("goal-description").value.trim();

    if (!title) return;

    data.goals.unshift({
      id: createId(),
      title,
      description,
      completed: false,
      createdAt: Date.now()
    });

    saveData();
    renderGoals();
    goalForm.reset();
  });
}

document.getElementById("goals-list")?.addEventListener("change", event => {
  const checkbox = event.target.closest("[data-toggle-goal]");
  if (!checkbox) return;

  const goal = data.goals.find(item => item.id === checkbox.dataset.toggleGoal);

  if (goal) {
    goal.completed = checkbox.checked;
    saveData();
    renderGoals();
  }
});

document.getElementById("goals-list")?.addEventListener("click", event => {
  const button = event.target.closest("[data-delete-goal]");
  if (!button) return;

  if (confirm("Delete this goal?")) {
    data.goals = data.goals.filter(goal => goal.id !== button.dataset.deleteGoal);
    saveData();
    renderGoals();
  }
});

// ---------------- IDEA VAULT ----------------

const ideaForm = document.getElementById("idea-form");

function renderIdeas() {
  const container = document.getElementById("ideas-list");

  if (!container) return;

  if (!data.ideas.length) {
    showEmpty(container, "Your idea vault is waiting for inspiration.");
    return;
  }

  container.innerHTML = data.ideas.map(idea => `
    <div class="list-item">
      <div>
        <h4>✦ ${escapeHTML(idea.title)}</h4>
        <p>${escapeHTML(idea.description || "A new idea to explore.")}</p>
        <p style="margin-top:7px">${formatDate(idea.createdAt)}</p>
      </div>
      <button class="delete" data-delete-idea="${escapeHTML(idea.id)}" aria-label="Delete idea">✕</button>
    </div>
  `).join("");
}

if (ideaForm) {
  ideaForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = document.getElementById("idea-title").value.trim();
    const description = document.getElementById("idea-description").value.trim();

    if (!title) return;

    data.ideas.unshift({
      id: createId(),
      title,
      description,
      createdAt: Date.now()
    });

    saveData();
    renderIdeas();
    ideaForm.reset();
  });
}

document.getElementById("ideas-list")?.addEventListener("click", event => {
  const button = event.target.closest("[data-delete-idea]");
  if (!button) return;

  if (confirm("Remove this idea?")) {
    data.ideas = data.ideas.filter(idea => idea.id !== button.dataset.deleteIdea);
    saveData();
    renderIdeas();
  }
});

// ---------------- AI ASSISTANT ----------------

const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatMessages = document.getElementById("chat-messages");

function addMessage(message, type = "bot") {
  if (!chatMessages) return;

  const bubble = document.createElement("div");
  bubble.className = type === "user" ? "user-message" : "bot-message";

  if (type === "bot") {
    const label = document.createElement("strong");
    label.textContent = "SECOND BRAIN ✧";
    bubble.appendChild(label);
  }

  const text = document.createElement("p");
  text.textContent = message;

  bubble.appendChild(text);
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function askAI(message) {
  if (!API_URL) {
    return "Your SECOND BRAIN AI interface is ready! To activate real AI conversations, we need to connect the secure backend and AI API. We're building that next.";
  }

  try {
    const response = await fetch(`${API_URL.replace(/\/$/, "")}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({message})
    });

    if (!response.ok) {
      throw new Error("The AI service could not respond.");
    }

    const result = await response.json();

    if (typeof result.reply !== "string") {
      throw new Error("Invalid AI response.");
    }

    return result.reply;

  } catch (error) {
    console.error("AI connection error:", error);
    return "I couldn't connect to the AI server. Please check your backend connection and try again.";
  }
}

if (chatForm && chatInput && chatMessages) {
  chatForm.addEventListener("submit", async event => {
    event.preventDefault();

    const message = chatInput.value.trim();

    if (!message) return;

    addMessage(message, "user");
    chatInput.value = "";

    const sendButton = chatForm.querySelector("button");
    if (sendButton) sendButton.disabled = true;

    const loading = document.createElement("div");
    loading.className = "bot-message";
    loading.textContent = "SECOND BRAIN is thinking...";
    chatMessages.appendChild(loading);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    const reply = await askAI(message);

    loading.remove();
    addMessage(reply, "bot");

    if (sendButton) sendButton.disabled = false;
    chatInput.focus();
  });
}

// ---------------- PROFILE ----------------

const profileInput = document.getElementById("username");
const saveProfileButton = document.getElementById("save-profile");

if (profileInput) {
  profileInput.value = data.profile.name || "";
}

if (saveProfileButton) {
  saveProfileButton.addEventListener("click", () => {
    const name = profileInput.value.trim();

    data.profile.name = name;
    saveData();

    alert(name ? `Profile saved. Welcome, ${name}!` : "Profile saved!");
  });
}

// ---------------- INITIALIZATION ----------------

function initializeApp() {
  renderNotes();
  renderTasks();
  renderPlanner();
  renderGoals();
  renderIdeas();
  updateDashboard();

  if (data.messages.length && chatMessages) {
    data.messages.forEach(message => {
      addMessage(message.text, message.type);
    });
  }

  console.log("SECOND BRAIN initialized successfully.");
}

initializeApp();
