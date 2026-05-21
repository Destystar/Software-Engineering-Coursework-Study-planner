const DeadlinesPage = {
  init() {
    const user = App.requireAuth();
    if (!user) return;

    App.renderSidebar('deadlines');
    this.renderDeadlines();
  },

  renderDeadlines() {
    const profile = App.getSemesterProfile();
    const tasks = App.getTasks();
    const table = document.getElementById('deadlinesTable');

    if (!profile || !profile.modules || profile.modules.length === 0) {
      table.innerHTML = `
        <tr>
          <td colspan="5" class="inline-muted">No deadlines available.</td>
        </tr>
      `;
      return;
    }

    // storeas all assessments
    const allAssessments = [];

    profile.modules.forEach(mod => {
      mod.assessments.forEach(assessment => {
        const moduleTasks = tasks.filter(t => t.assessmentId === assessment.id);
        const avgProgress = moduleTasks.length
          ? Math.round(moduleTasks.reduce((sum, t) => sum + (Number(t.progress) || 0), 0) / moduleTasks.length)
          : 0;

        const daysLeft = App.daysUntil(assessment.deadline);
        let status = 'Upcoming';

        if (avgProgress >= 100) status = 'Completed';
        else if (daysLeft < 0) status = 'Missed';

        allAssessments.push({
          moduleCode: mod.code,
          name: assessment.name,
          deadline: assessment.deadline,
          status,
          progress: avgProgress
        });
      });
    });

    document.getElementById('deadlineUpcomingCount').textContent =
      allAssessments.filter(a => a.status === 'Upcoming').length;
    document.getElementById('deadlineCompletedCount').textContent =
      allAssessments.filter(a => a.status === 'Completed').length;
    document.getElementById('deadlineMissedCount').textContent =
      allAssessments.filter(a => a.status === 'Missed').length;

    // sorts assessments by deadline (missed ones first)
    allAssessments.sort((a, b) => {
      if (a.status === 'Missed' && b.status !== 'Missed') return -1;
      if (a.status !== 'Missed' && b.status === 'Missed') return 1;

      return new Date(a.deadline) - new Date(b.deadline);
    });
    // renders table rows
      table.innerHTML = allAssessments.map(a => `
      <tr>
        <td>${a.moduleCode}</td>
        <td>${a.name}</td>
        <td>${App.formatDate(a.deadline)}</td>
        <td>${a.status}</td>
        <td>${a.progress}%</td>
      </tr>
    `).join('');
  }
};

document.addEventListener('DOMContentLoaded', () => DeadlinesPage.init());