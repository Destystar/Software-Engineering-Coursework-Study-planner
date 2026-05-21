const App = {
  requireAuth() {
    const user = this.getCurrentUser();
    if (!user) {
      window.location.href = "/login";
      return null;
    }
    return user;
  },


  getUserKey(user) {
    if (!user) return null;
    if (user.email) return String(user.email).toLowerCase();
    return user.username;
  },

  getCurrentUser() {
    const rawId = localStorage.getItem("sp_currentUser");
    if (rawId == null || rawId === "") return null;

    const userId = rawId.trim();
    if (userId === "undefined" || userId === "null") return null;

    let users = {};
    try {
      const raw = localStorage.getItem("sp_users");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          users = parsed;
        }
      }
    } catch {
      users = {};
    }

    const idNorm = userId.includes("@") ? userId.toLowerCase() : userId;

    if (users[userId]) return users[userId];
    if (users[idNorm]) return users[idNorm];

    for (const u of Object.values(users)) {
      if (!u || typeof u !== "object") continue;
      if (u.email && String(u.email).toLowerCase() === idNorm) return u;
      if (
        u.username != null &&
        String(u.username).toLowerCase() === String(userId).toLowerCase()
      ) {
        return u;
      }
    }
    if (userId.includes("@")) {
      const email = idNorm;
      const recovered = {
        email,
        username: email.split("@")[0] || "user",
      };
      users[email] = { ...(users[email] || {}), ...recovered };
      try {
        localStorage.setItem("sp_users", JSON.stringify(users));
      } catch {
      }
      return users[email];
    }

    return null;
  },

  saveCurrentUser(user) {
    const key = this.getUserKey(user);
    if (!key) return;
    const users = JSON.parse(localStorage.getItem("sp_users") || "{}");
    users[key] = user;
    localStorage.setItem("sp_users", JSON.stringify(users));
  },

  logout() {
    localStorage.removeItem("sp_currentUser");
    window.location.href = "/login";
  },

  getSemesterProfile() {
    const user = this.getCurrentUser();
    if (!user) return null;

    const profiles = JSON.parse(localStorage.getItem("sp_profiles") || "{}");
    return profiles[this.getUserKey(user)] || null;
  },

  saveSemesterProfile(profile) {
    const user = this.getCurrentUser();
    if (!user) return;
    const profiles = JSON.parse(localStorage.getItem("sp_profiles") || "{}");
    profiles[this.getUserKey(user)] = profile;
    localStorage.setItem("sp_profiles", JSON.stringify(profiles));
  },

  getTasks() {
    const user = this.getCurrentUser();
    if (!user) return [];
    const tasks = JSON.parse(localStorage.getItem("sp_tasks") || "{}");
    return tasks[this.getUserKey(user)] || [];
  },

  saveTasks(taskList) {
    const user = this.getCurrentUser();
    if (!user) return;
    const tasks = JSON.parse(localStorage.getItem("sp_tasks") || "{}");
    tasks[this.getUserKey(user)] = taskList;
    localStorage.setItem("sp_tasks", JSON.stringify(tasks));
  },

  getActivities() {
    const user = this.getCurrentUser();
    if (!user) return [];
    const activities = JSON.parse(
      localStorage.getItem("sp_activities") || "{}",
    );
    return activities[this.getUserKey(user)] || [];
  },

  saveActivities(activityList) {
    const user = this.getCurrentUser();
    if (!user) return;
    const activities = JSON.parse(
      localStorage.getItem("sp_activities") || "{}",
    );
    activities[this.getUserKey(user)] = activityList;
    localStorage.setItem("sp_activities", JSON.stringify(activities));
  },

  getMilestones() {
    const user = this.getCurrentUser();
    if (!user) return [];
    const milestones = JSON.parse(
      localStorage.getItem("sp_milestones") || "{}",
    );
    return milestones[this.getUserKey(user)] || [];
  },

  saveMilestones(milestoneList) {
    const user = this.getCurrentUser();
    if (!user) return;
    const milestones = JSON.parse(
      localStorage.getItem("sp_milestones") || "{}",
    );
    milestones[this.getUserKey(user)] = milestoneList;
    localStorage.setItem("sp_milestones", JSON.stringify(milestones));
  },

  generateId() {
    return (
      Date.now().toString(36) + Math.random().toString(36).substring(2, 11)
    );
  },

  formatDate(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  },

  daysUntil(dateStr) {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const target = new Date(dateStr);
    target.setHours(0, 0, 0, 0);
    return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
  },

  renderSidebar(activePage) {
    const map = {
      dashboard: "index",
      modules: "modules",
      schedule: "schedule",
      settings: "settings",
    };
    const target = map[activePage] || activePage;
    document.querySelectorAll(".nav-link").forEach((link) => {
      const page = link.getAttribute("data-page");
      const isActive = page === target;
      link.classList.toggle("active", isActive);
    });
  },

  openModal(modalId) {
    const overlay = document.getElementById(modalId);
    if (overlay) overlay.classList.add("active");
  },

  closeModal(modalId) {
    const overlay = document.getElementById(modalId);
    if (overlay) overlay.classList.remove("active");
  },

  showAlert(containerId, message, type = "success") {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
    setTimeout(() => {
      container.innerHTML = "";
    }, 4000);
  },

  applyTheme(theme) {
    const themes = {
      indigo: {
        "--primary": "#4f46e5",
        "--primary-hover": "#4338ca",
        "--primary-light": "#eef2ff",
      },
      emerald: {
        "--primary": "#059669",
        "--primary-hover": "#047857",
        "--primary-light": "#d1fae5",
      },
      rose: {
        "--primary": "#e11d48",
        "--primary-hover": "#be123c",
        "--primary-light": "#ffe4e6",
      },
      slate: {
        "--primary": "#475569",
        "--primary-hover": "#334155",
        "--primary-light": "#f1f5f9",
      },
    };
    const vars = themes[theme] || themes.indigo;
    const root = document.documentElement;
    Object.entries(vars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  },
};

App.applyTheme(localStorage.getItem("sp_theme") || "indigo");
