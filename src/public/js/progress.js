const ProgressPage = {
  init() {
    const user = App.requireAuth();
    if (!user) return;

    App.renderSidebar('progress');
    this.renderProgress();
  },

  renderProgress() {
    const profile = App.getSemesterProfile();
    const tasks = App.getTasks();
    const modulesEl = document.getElementById('progressModules');
    const tasksEl = document.getElementById('progressTasks');

    if (!profile || !profile.modules || profile.modules.length === 0) {
      modulesEl.innerHTML = `
        <div class="empty-state">
          <p>No progress data available.</p>
        </div>
      `;
      tasksEl.innerHTML = `
        <tr>
          <td colspan="5" class="inline-muted">No tasks available.</td>
        </tr>
      `;
      return;
    }

    modulesEl.innerHTML = profile.modules.map(mod => {
      const moduleTasks = tasks.filter(t => t.moduleId === mod.id);
      const avgProgress = moduleTasks.length
        ? Math.round(moduleTasks.reduce((sum, t) => sum + this.getTaskProgress(t), 0) / moduleTasks.length)
        : 0;

      return `
        <div class="progress-module-card">
          <div class="card-header" style="margin: 0 0 10px;">
            <strong>${mod.code} — ${mod.name}</strong>
            <span class="stat-value" style="font-size: 1.1rem;">${avgProgress}%</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" style="width:${avgProgress}%"></div>
          </div>
        </div>
      `;
    }).join('');

    tasksEl.innerHTML = tasks.length
  ? tasks.map(task => {
      const mod = profile.modules.find(m => m.id === task.moduleId);
      const progress = this.getTaskProgress(task);

      return `
        <tr onclick="ProgressPage.showTaskNotes('${task.id}')" style="cursor: pointer;">
          <td>${task.name}</td>
          <td>${mod ? mod.code : 'Unknown'}</td>
          <td>${task.type}</td>
          <td>${progress}%</td>
          <td onclick="event.stopPropagation();">
            <button class="btn btn-secondary btn-sm" onclick="ProgressPage.openEditTask('${task.id}')">Edit</button>
            <button class="btn btn-danger btn-sm" onclick="ProgressPage.deleteTask('${task.id}')">Delete</button>
          </td>
        </tr>
      `;
    }).join('')
  : `
    <tr>
      <td colspan="5" class="inline-muted">No tasks available.</td>
    </tr>
  `;
},
// shows task progress as a percentages
getTaskProgress(task) {
    if (task.progress !== undefined) return Number(task.progress) || 0;
    if (task.completed !== undefined) return Math.round(Number(task.completed) * 100) || 0;
    return 0;
},

//show tasks notes in a modal
showTaskNotes(taskId) {
    const tasks = App.getTasks();
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    document.getElementById("taskNotesTitle").textContent = task.name;
    document.getElementById("taskNotesText").textContent = task.notes && task.notes.trim() ? task.notes : "No notes available.";

    App.openModal("taskNotesModal");
},

// pen a modal to edit task details
openEditTask(taskId) {
    const tasks = App.getTasks();
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    document.getElementById("editProgressTaskId").value = task.id;
    document.getElementById("editProgressTaskName").value = task.name || '';
    document.getElementById("editProgressTaskNotes").value = task.notes || '';
    document.getElementById("editProgressTaskProgress").value = this.getTaskProgress(task);

    App.openModal("editTaskModal");
},

// save edited task details
async saveTaskEdit(){
    const taskId = document.getElementById("editProgressTaskId").value;
    const name = document.getElementById("editProgressTaskName").value.trim();
    const notes = document.getElementById("editProgressTaskNotes").value.trim();
    const progress = Number(document.getElementById("editProgressTaskProgress").value);

    if (!taskId) return;

    if (Number.isNaN(progress) || progress < 0 || progress > 100) {
        alert("Progress must be a number between 0 and 100.");
        return;
    }

    const tasks = App.getTasks();
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    task.name = name || task.name;
    task.notes = notes || task.notes;
    task.progress = progress;
    task.completed = progress / 100;

    App.saveTasks(tasks);

    await fetch("/editTask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            id: task.id,
            name: name,
            notes: notes,
            progress: progress,
            completed: progress / 100
        })
    });
    App.closeModal("editTaskModal");
    this.renderProgress();


},

// deletes a task from both frontend and backend
async deleteTask(taskId) {
    const confirmed = confirm("Are you sure you want to delete this task?");
    if (!confirmed) return;
    const tasks = App.getTasks().filter(t => t.id !== taskId);
    App.saveTasks(tasks);

    await fetch("/deleteTask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: taskId })
    });
    this.renderProgress();
},
};
document.addEventListener('DOMContentLoaded', () => ProgressPage.init());