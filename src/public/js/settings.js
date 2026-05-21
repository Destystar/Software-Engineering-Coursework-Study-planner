const SettingsPage = {
  init() {
    const user = App.requireAuth();
    if (!user) return;

    App.renderSidebar('settings');
    this.renderAccount();
    this.highlightCurrentTheme();
  },

  showTab(tabName, btn) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

    btn.classList.add('active');
    document.getElementById(`${tabName}Tab`).classList.add('active');
  },

  renderAccount() {
    const user = App.getCurrentUser();
    const container = document.getElementById('accountInfo');

    container.innerHTML = `
      <div class="grid-2">
        <div class="task-item">
          <div class="task-content">
            <h4>Full Name</h4>
            <p>${user.realName || 'Not set'}</p>
          </div>
        </div>
        <div class="task-item">
          <div class="task-content">
            <h4>Username</h4>
            <p>${user.username}</p>
          </div>
        </div>
        <div class="task-item">
          <div class="task-content">
            <h4>Email</h4>
            <p>${user.email}</p>
          </div>
        </div>
        <div class="task-item">
          <div class="task-content">
            <h4>Created</h4>
            <p>${App.formatDate(user.createdAt)}</p>
          </div>
        </div>
      </div>
    `;
  },

  setTheme(theme) {
    localStorage.setItem('sp_theme', theme);
    App.applyTheme(theme);
    this.highlightCurrentTheme();
  },

  highlightCurrentTheme() {
    const current = localStorage.getItem('sp_theme') || 'indigo';
    document.querySelectorAll('.theme-swatch').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.theme === current);
    });
  },

};

document.addEventListener('DOMContentLoaded', () => SettingsPage.init());