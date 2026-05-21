

(function() {
  const user = App.requireAuth();
  if (!user) return;

  App.renderSidebar('dashboard');
  renderDashboard();
})();

function renderDashboard() {
  const profile = App.getSemesterProfile();
  const tasks = App.getTasks();
  const activities = App.getActivities();

  const semesterEl = document.getElementById("semesterName");
  if (!profile) {
    if (semesterEl) semesterEl.textContent = "No semester profile loaded.";
    return;
  }

  if (semesterEl) semesterEl.textContent = profile.name;


  const allAssessments = [];
  profile.modules.forEach(mod => {
    mod.assessments.forEach(assessment => {
      const moduleTasks = tasks.filter(t => t.assessmentId === assessment.id);
      const totalProgress = moduleTasks.length > 0
        ? moduleTasks.reduce((sum, t) => sum + t.progress, 0) / moduleTasks.length
        : 0;

      allAssessments.push({
        ...assessment,
        moduleCode: mod.code,
        moduleName: mod.name,
        moduleId: mod.id,
        taskCount: moduleTasks.length,
        progress: Math.round(totalProgress)
      });
    });
  });

  const upcoming = [];
  const completed = [];
  const missed = [];

  allAssessments.forEach(a => {
    const daysLeft = App.daysUntil(a.deadline);
    if (a.progress >= 100) {
      completed.push(a);
    } else if (daysLeft < 0) {
      missed.push(a);
    } else {
      upcoming.push(a);
    }
  });


  upcoming.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));


  document.getElementById('statModules').textContent = profile.modules.length;
  document.getElementById('statCompleted').textContent =
    tasks.filter(t => t.progress >= 100).length + '/' + tasks.length;
  document.getElementById('statUpcoming').textContent = upcoming.length;
  document.getElementById('statMissed').textContent = missed.length;


  const upcomingEl = document.getElementById('upcomingDeadlines');
  if (upcoming.length === 0) {
    upcomingEl.innerHTML = '<div class="empty-state"><p>No upcoming deadlines</p></div>';
  } else {
    upcomingEl.innerHTML = upcoming.map(a => {
      const daysLeft = App.daysUntil(a.deadline);
      const urgency = daysLeft <= 7 ? 'red' : daysLeft <= 14 ? 'orange' : 'blue';
      return `
        <div class="deadline-item">
          <div class="deadline-dot upcoming"></div>
          <div class="deadline-info">
            <h4>${a.moduleCode} - ${a.name}</h4>
            <p>${App.formatDate(a.deadline)} &middot; ${daysLeft} day${daysLeft !== 1 ? 's' : ''} left</p>
          </div>
          <div class="deadline-progress">
            <div class="progress-text">${a.progress}%</div>
            <div class="progress-bar">
              <div class="progress-fill ${urgency}" style="width: ${a.progress}%"></div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }


  const completedEl = document.getElementById('completedDeadlines');
  if (completed.length === 0) {
    completedEl.innerHTML = '<p style="color: var(--text-light); font-size: 0.85rem;">None yet</p>';
  } else {
    completedEl.innerHTML = completed.map(a => `
      <div class="deadline-item">
        <div class="deadline-dot completed"></div>
        <div class="deadline-info">
          <h4>${a.moduleCode} - ${a.name}</h4>
          <p>${App.formatDate(a.deadline)}</p>
        </div>
        <span class="badge badge-success">Completed</span>
      </div>
    `).join('');
  }


  const missedEl = document.getElementById('missedDeadlines');
  if (missed.length === 0) {
    missedEl.innerHTML = '<p style="color: var(--text-light); font-size: 0.85rem;">None</p>';
  } else {
    missedEl.innerHTML = missed.map(a => `
      <div class="deadline-item">
        <div class="deadline-dot missed"></div>
        <div class="deadline-info">
          <h4>${a.moduleCode} - ${a.name}</h4>
          <p>${App.formatDate(a.deadline)} &middot; ${a.progress}% completed</p>
        </div>
        <span class="badge badge-danger">Missed</span>
      </div>
    `).join('');
  }


  const moduleProgressEl = document.getElementById('moduleProgress');
  moduleProgressEl.innerHTML = profile.modules.map(mod => {
    const moduleTasks = tasks.filter(t => t.moduleId === mod.id);
    const avgProgress = moduleTasks.length > 0
      ? Math.round(moduleTasks.reduce((s, t) => s + t.progress, 0) / moduleTasks.length)
      : 0;
    const totalHours = activities
      .filter(a => a.taskIds.some(tid => moduleTasks.find(t => t.id === tid)))
      .reduce((s, a) => s + a.hoursSpent, 0);

    const color = avgProgress >= 75 ? 'green' : avgProgress >= 40 ? 'blue' : 'orange';

    return `
      <div class="progress-snapshot">
        <div class="progress-snapshot__head">
          <div>
            <strong>${mod.code}</strong> — ${mod.name}
          </div>
          <div class="progress-snapshot__meta">
            ${totalHours}h studied · ${moduleTasks.length} tasks
          </div>
        </div>
        <div class="progress-bar" style="height: 10px; margin-top: 0;">
          <div class="progress-fill ${color}" style="width: ${avgProgress}%"></div>
        </div>
        <div class="progress-snapshot__pct">${avgProgress}% average progress</div>
      </div>
    `;
  }).join('');


  const recentEl = document.getElementById('recentActivities');
  const sortedActivities = [...activities].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8);

  if (sortedActivities.length === 0) {
    recentEl.innerHTML = '<tr><td colspan="5" style="text-align:center; color: var(--text-light);">No activities recorded yet</td></tr>';
  } else {
    recentEl.innerHTML = sortedActivities.map(a => {
      const taskName = tasks.find(t => a.taskIds.includes(t.id))?.name || 'Unknown';
      return `
        <tr>
          <td>${App.formatDate(a.date)}</td>
          <td>${a.description}</td>
          <td><span class="badge badge-primary">${a.type}</span></td>
          <td>${a.hoursSpent}h</td>
          <td>${taskName}</td>
        </tr>
      `;
    }).join('');
  }
}
