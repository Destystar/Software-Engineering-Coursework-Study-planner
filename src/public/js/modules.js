let JSON_profile = null;

const ModulesPage = {
  selectedModuleId: null,
  editingAssessmentId: null,

  async init() {
    const user = App.requireAuth();
    if (!user) return;

    JSON_profile = await this.getProfile();
    if (JSON_profile) App.saveSemesterProfile(JSON_profile);

    App.renderSidebar("modules");
    this.renderModules();
  },

  async getProfile() {
    const user = App.getCurrentUser();
    if (!user?.email) return null;

    try {
      const response = await fetch("/get_semester_JSON", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userEmail: user.email }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        console.warn("get_semester_JSON:", payload.error || response.status);
        return null;
      }
      return payload.data ?? null;
    } catch (err) {
      console.log(err);
      return null;
    }
    return App.getSemesterProfile(); //Fallback to local storage if server request fails for some reason
  },

  async syncProfileToServer() {
    const user = App.getCurrentUser();
    if (!user?.email) return false;

    const profile = JSON_profile || App.getSemesterProfile();
    if (!profile?.name) return false;

    return this.sendJSON(
      { userEmail: user.email, content: profile },
      "/post_semester",
    );
  },

  async addModule() {
    const user = App.getCurrentUser();
    if (!user?.email) {
      alert("Please sign in again.");
      return;
    }

    const code = document.getElementById("moduleCode").value.trim().toUpperCase();
    const name = document.getElementById("moduleName").value.trim();
    const assessmentName = document.getElementById("assessmentName").value.trim();
    const assessmentType = document.getElementById("assessmentType").value;
    const weighting = Number(document.getElementById("assessmentWeighting").value);
    const deadline = document.getElementById("assessmentDeadline").value;

    if (!code || !name || !assessmentName || !deadline) {
      alert("Please fill in module code, name, assessment name, and deadline.");
      return;
    }

    const content = {
      id: code,
      code,
      name,
      assessments: [
        {
          id: `A${Date.now()}`,
          name: assessmentName,
          type: assessmentType,
          weighting,
          deadline,
        },
      ],
    };

    if (!(await this.syncProfileToServer())) return;

    const ok = await this.sendJSON(
      { userEmail: user.email, content },
      "/post_module",
    );
    if (!ok) return;

    JSON_profile = await this.getProfile();
    if (JSON_profile) App.saveSemesterProfile(JSON_profile);
    App.closeModal("addModuleModal");
    this.renderModules();
  },

  editAssessment(assessmentId) {
    this.editingAssessmentId = assessmentId;
    App.openModal('editAssessmentModal');
    const profile = JSON_profile;
    let assessment = null;
    for (const mod of profile.modules) {
      assessment = mod.assessments.find(a => a.id === assessmentId);
      if (assessment) break;
    }
    if (!assessment) return;
    document.getElementById('editAssessmentName').value = assessment.name;
    document.getElementById('editAssessmentType').value = assessment.type;
    document.getElementById('editAssessmentWeighting').value = assessment.weighting;
    document.getElementById('editAssessmentDeadline').value = assessment.deadline; 
  },

  saveAssessment() { 
    const assessmentId = this.editingAssessmentId;
    if (!assessmentId) return;

    const newDeadline = document.getElementById('editAssessmentDeadline').value;
    if (!newDeadline) {
      alert('Please select a valid deadline');
      return;
    }

    const profile = JSON_profile;
    for (const mod of profile.modules) {
      const assessment = mod.assessments.find(a => a.id === assessmentId);
      if (assessment) {
        assessment.deadline = newDeadline;
        break;
      }
    }
    App.saveSemesterProfile(profile);

    this.sendJSON(
      { assessmentId, newDeadline },
      "/editDeadline",
    );

    App.closeModal('editAssessmentModal');
    this.editingAssessmentId = null;
    this.renderModules();
  },

  importSemesterFile() {
    const semesterName = document.getElementById("semesterName").value.trim();
    if (semesterName.length === 0) {
      alert("Semester name is required");
      return;
    }
    const JSONFile = document.getElementById("semesterFile").files[0];
    if (!JSONFile) {
      alert("File was not added, or is invalid");
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const content = JSON.parse(reader.result);
        content.name = semesterName;

        const user = App.getCurrentUser();
        if (!user?.email) {
          alert("Please sign in again.");
          return;
        }

        const ok = await this.sendJSON(
          { userEmail: user.email, content },
          "/post_semester",
        );
        if (!ok) return;

        JSON_profile = await this.getProfile();
        if (JSON_profile) App.saveSemesterProfile(JSON_profile);

        App.closeModal("importSemesterModal");
        this.renderModules();
      } catch (err) {
        alert("JSON file was not read correctly. Is the file valid?");
        console.error(err);
      }
    };
    reader.onerror = () => {
      console.log("There was an error reading the file");
    };
    reader.readAsText(JSONFile);
  },

  //Sends some JSON via a Post Request. Does NOT validate. Should this be moved to app.js
  async sendJSON(JSONContent, URL) {
    try {
      const response = await fetch(URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(JSONContent),
      });
      const text = await response.text();
      if (text !== "passed") {
        alert(text || "The server did not accept this request.");
        return false;
      }
      return true;
    } catch (err) {
      console.error(err);
      alert(
        "Could not reach the server. Make sure the app is running and try again.",
      );
      return false;
    }
  },

  renderModules() {
    const profile = JSON_profile;
    const grid = document.getElementById("modulesGrid");
    const details = document.getElementById("moduleDetails");

    if (!profile || !profile.modules || profile.modules.length === 0) {
      grid.innerHTML = `
        <div class="empty-state card" style="grid-column: 1 / -1;">
          <div class="empty-icon">📚</div>
          <h3>No modules available yet. Import a file or create a module manually.</h3>
          <div class="button-holder-moduleless">
          <button class="btn btn-primary" onclick="App.openModal('importSemesterModal')">Import File</button>
          <button class="btn btn-secondary" onclick="App.openModal('addModuleModal')">Create Manually</button>
          </div>
        </div>
      `;

      details.innerHTML = `
        <div class="empty-state segment-panel">
          <div class="empty-icon">🗂️</div>
          <h3>No module selected</h3>
          <p class="inline-muted">Select a module card to view assessments and tasks.</p>
        </div>
      `;
      return;
    }

    if (!this.selectedModuleId) {
      this.selectedModuleId = profile.modules[0].id;
    }

    const tasks = App.getTasks();

    grid.innerHTML = profile.modules
      .map((mod) => {
        const moduleTasks = tasks.filter((t) => t.moduleId === mod.id);
        const completedCount = moduleTasks.filter(
          (t) => Number(t.progress) >= 100,
        ).length;
        const avgProgress = moduleTasks.length
          ? Math.round(
              moduleTasks.reduce(
                (sum, t) => sum + (Number(t.progress) || 0),
                0,
              ) / moduleTasks.length,
            )
          : 0;

        return `
        <div class="module-card ${this.selectedModuleId === mod.id ? "module-card-active" : ""}" onclick="ModulesPage.selectModule('${mod.id}')">
          <div class="module-code">${mod.code}</div>
          <div class="module-name">${mod.name}</div>
          <div class="progress-bar">
            <div class="progress-fill blue" style="width:${avgProgress}%"></div>
          </div>
          <div class="module-meta">
            <span>${mod.assessments.length} assessments</span>
            <span>${completedCount}/${moduleTasks.length} tasks done</span>
          </div>
        </div>
      `;
      })
      .join("");

    const selected =
      profile.modules.find((m) => m.id === this.selectedModuleId) ||
      profile.modules[0];
    this.renderModuleDetails(selected);
  },

  selectModule(moduleId) {
    this.selectedModuleId = moduleId;
    this.renderModules();
  },

  renderModuleDetails(mod) {
    const details = document.getElementById("moduleDetails");
    const tasks = App.getTasks().filter((t) => t.moduleId === mod.id);
    const milestones = App.getMilestones().filter((m) => m.moduleId === mod.id);

    details.innerHTML = `
      <div class="grid-2">
        <div class="detail-segment">
          <h4>Assessments</h4>
          ${
            mod.assessments.length
              ? mod.assessments
                  .map(
                    (a) => `
            <div class="task-item">
              <div class="task-content">
                <h4>${a.name}</h4>
                <p>${a.type} • ${a.weighting}% • ${App.formatDate(a.deadline)}</p>
                <button class="btn btn-primary btn-sm" onclick="ModulesPage.editAssessment('${a.id}')">Edit Deadline</button>
              </div>
            </div>
          `,
                  )
                  .join("")
              : '<p class="inline-muted">No assessments yet.</p>'
          }
        </div>

        <div class="detail-segment">
          <h4>Milestones</h4>
          ${
            milestones.length
              ? milestones
                  .map(
                    (m) => `
            <div class="task-item">
              <div class="task-content">
                <h4>${m.name}</h4>
                <p>Deadline: ${App.formatDate(m.deadline)} • ${m.completed ? "Completed" : "Pending"}</p>
              </div>
            </div>
          `,
                  )
                  .join("")
              : '<p class="inline-muted">No milestones yet.</p>'
          }
        </div>
      </div>

      <div class="detail-segment detail-segment--tasks">
        <h4>Related Tasks</h4>
        ${
          tasks.length
            ? tasks
                .map(
                  (t) => `
          <div class="task-item">
            <div class="task-content">
              <h4>${t.name}</h4>
              <p>${t.type} • ${App.formatDate(t.startDate)} to ${App.formatDate(t.endDate)}</p>
              <div class="task-meta">
                <span>${t.estimatedHours} hrs</span>
                <span>${t.progress}% complete</span>
              </div>
              <div class="progress-bar">
                <div class="progress-fill blue" style="width:${t.progress}%"></div>
              </div>
            </div>
          </div>
        `,
                )
                .join("")
            : '<p class="inline-muted">No tasks linked to this module yet.</p>'
        }
      </div>
    `;
  },
};

document.addEventListener("DOMContentLoaded", () => ModulesPage.init());
