require('dotenv').config();
//Express server stuff
const express = require("express");
const bodyParser = require('body-parser')
const fs = require("fs");
const path = require("path");
const db = require('./db'); 
const module_upload = require('./module_upload');
 const {
   normalizeEmail,
   validateRegistrationPassword,
 } = require("./authValidators");

const app = express();
const port = 3000;

let registered = false;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "./public")));
app.use(express.json());


// General function used by applications here

async function retrieve_userID(username) {
  const email = normalizeEmail(username);
  if (!email) return null;
  const user_ID = await db.query(
    `SELECT id FROM users WHERE LOWER(TRIM(email)) = $1`,
    [email],
  );
  return user_ID.rows[0]?.id ?? null;
}

function parseProfileData(raw) {
  if (raw == null) return null;
  let data = raw;
  if (typeof data === "string") {
    try {
      data = JSON.parse(data);
    } catch {
      return null;
    }
  }
  if (typeof data !== "object" || Array.isArray(data)) return null;
  if (!Array.isArray(data.modules)) data.modules = [];
  return data;
}

async function loadStudyProfileData(email) {
  const userId = await retrieve_userID(email);
  if (!userId) return null;
  const select_res = await db.query(
    `SELECT data FROM study_profiles WHERE user_id = $1 ORDER BY id DESC LIMIT 1`,
    [userId],
  );
  return parseProfileData(select_res.rows[0]?.data);
}

function normalizeAssessment(a) {
  if (!a || typeof a !== "object") return null;
  const weighting = Number(
    a.weighting != null ? a.weighting : a.weight,
  );
  const out = {
    name: String(a.name || ""),
    type: a.type,
    weighting: Number.isNaN(weighting) ? 0 : weighting,
    deadline: a.deadline,
  };
  if (a.id != null) out.id = String(a.id);
  return out;
}

function normalizeModule(mod) {
  if (!mod || typeof mod !== "object") return mod;
  const m = { ...mod };
  if (Array.isArray(m.assessments)) {
    m.assessments = m.assessments
      .map(normalizeAssessment)
      .filter((a) => a && a.name);
  }
  return m;
}

function normalizeSemesterPayload(content) {
  const c = content && typeof content === "object" ? content : {};
  const name = c.name || c.semester;
  const startDate = c.startDate || c.start_date;
  const endDate = c.endDate || c.end_date;
  const modules = Array.isArray(c.modules)
    ? c.modules.map(normalizeModule)
    : [];
  return {
    name: String(name || "").trim(),
    startDate,
    endDate,
    modules,
  };
}

// Network Communications

app.get("/", (req, res) => {
  if (registered) { //What is the point of this, it'll only work for one user
    res.render("index");
  } else {
    res.render("login");
    registered = true;
  }
});

app.get("/login", (req, res) => {
  res.render("login");
});

app.get("/modules", (req, res) => {
  res.render("modules");
});

// Semester Upload 
//Module Upload Code // This will be altered to be a seperate semester upload. I'll be adding the ability to independently add modules
app.post("/post_semester", async (req, res) => {
  const body = req.body || {};
  const email = normalizeEmail(body.userEmail);
  let content = body.content;

  if (!email || !content) {
    res.send("Failed to receive semester data. Sign in and try again.");
    return;
  }

  content = normalizeSemesterPayload(content);

  const status = module_upload.validate_semester_JSON(content);
  if (status !== "passed") {
    res.send(status);
    return;
  }

  const userId = await retrieve_userID(email);
  if (!userId) {
    res.send("No account found for this email. Register or log in first.");
    return;
  }

  try {
    await db.query(
      `INSERT INTO study_profiles (user_id, name, data)
       VALUES ($1, $2, $3::jsonb)
       ON CONFLICT (user_id, name) DO UPDATE SET data = EXCLUDED.data`,
      [userId, content.name, JSON.stringify(content)],
    );
    res.send("passed");
  } catch (err) {
    console.error("post_semester:", err);
    res.send("Database error saving semester profile.");
  }
})

app.post("/post_module", async (req, res) => {
  const body = req.body || {};
  const email = normalizeEmail(body.userEmail);
  const content = body.content;

  if (!email || !content) {
    res.send("Missing email or module details. Sign in and try again.");
    return;
  }

  const status = module_upload.validate_module(content);
  if (status !== "passed") {
    res.send(status);
    return;
  }

  try {
    const semester_JSON = await loadStudyProfileData(email);
    if (!semester_JSON || !Array.isArray(semester_JSON.modules)) {
      res.send("Semester profile not found. Please import a semester file first.");
      return;
    }

    if (!content.id) content.id = content.code;
    if (Array.isArray(content.assessments)) {
      content.assessments.forEach((a, i) => {
        if (!a.id) a.id = `A${Date.now()}${i}`;
        a.weighting = Number(a.weighting);
      });
    }

    semester_JSON.modules.push(content);
    const userId = await retrieve_userID(email);
    const profileName = semester_JSON.name;
    const upsert = await db.query(
      `INSERT INTO study_profiles (user_id, name, data)
       VALUES ($1, $2, $3::jsonb)
       ON CONFLICT (user_id, name) DO UPDATE SET data = EXCLUDED.data
       RETURNING id`,
      [userId, profileName, JSON.stringify(semester_JSON)],
    );
    if (upsert.rowCount === 0) {
      res.send("Could not save module to semester profile.");
      return;
    }
    res.send("passed");
  } catch (err) {
    console.error("post_module:", err);
    res.send("Server error saving module.");
  }
});

app.post("/get_semester_JSON", async (req, res) => {
  const email = normalizeEmail(req.body?.userEmail);

  if (!email) {
    res.status(400).json({ error: "userEmail is required." });
    return;
  }

  try {
    const data = await loadStudyProfileData(email);
    res.json({ data: data ?? null });
  } catch (err) {
    console.error("get_semester_JSON:", err);
    res.status(500).json({ error: "Server error loading profile." });
  }
});


app.get("/schedule", (req, res) => {
  res.render("schedule");
});

app.get("/settings", (req, res) => {
  res.render("settings");
});

app.get('/deadlines', (req, res) => {
  res.render('deadlines', { active: 'deadlines' });
});

app.get('/progress', (req, res) => {
  res.render('progress', { active: 'progress' });
});

// gets JSON data and updates file when adding tasks
app.post("/addTask", (req, res) => {
  // console.log(JSON.stringify(req.body));
  if (JSON.stringify(req.body) != null) {
    // console.log("adding task")

    let newTask = req.body;
    let taskFileJSON;

    try {
      fs.readFile("src/public/semester.json", (err, data) => {
        if (err) {
          throw err;
        }
        taskFileJSON = JSON.parse(data);

        // console.log(JSON.stringify(taskFileJSON["modules"]));

        for (let item in taskFileJSON["modules"]) {
          if (taskFileJSON["modules"][item].code == newTask.moduleid) {
            delete newTask["moduleid"];
            if (newTask.milestone == true) {
              /*{
                    "id": "M1",
                    "assessmentid": "A2",
                    "name": "Submit Code",
                    "deadline": "2026-02-23 14:30",
                    "dependencies": [
                        "T3"
                    ],
                    "completed": false
                }*/
              newTask.id = newTask.id.replace("P", "PM");

              taskFileJSON["modules"][item]["milestones"].push({
                id: newTask.id,
                assessmentid: newTask.assessmentid,
                name: newTask.name,
                deadline: newTask.enddate,
                dependencies: newTask.dependencies,
                completed: false
              })
            } else {
              taskFileJSON["modules"][item]["tasks"].push(newTask);
            }
            break;
          }
        }

        // taskFileJSON['tasks'].push(newTask);

        // console.log("UPDATED FILE: " + JSON.stringify(taskFileJSON));
        try {
          fs.writeFile("src/public/semester.json", JSON.stringify(taskFileJSON), (err) => {
            if (err) {
              throw err
            }
          })
        } catch (e) {
          console.log("Writing file error: " + e)
          res.status(500).send('Something went wrong adding the task. Please try again later.');
        }
      })
    } catch (e) {
      console.log("Reading file error: " + e);
      res.status(500).send('Something went wrong adding the task. Please try again later.');
    }
  }
  res.redirect("/schedule");
})

app.post("/editDeadline", (req, res) => {
  const { assessmentId, newDeadline } = req.body;
  if (!assessmentId || !newDeadline) {
    return res.send("Missing assessment ID or deadline");
  }
  try {
    fs.readFile("src/public/gantt.json", (err, data) => {
      if (err) {
        return res.status(500).send("Error reading file");
      }
      const ganttData = JSON.parse(data);
      const assessment = ganttData.assessments.find(a => a.id === assessmentId);
      if (!assessment) {
        return res.send("Assessment not found");
      }
      assessment.deadline = newDeadline;
      fs.writeFile("src/public/gantt.json", JSON.stringify(ganttData), (err) => {
        if (err) {
          return res.status(500).send("Error writing file");
        }
        res.send("passed");
      });
    });
  } catch (e) {
    console.log("Edit deadline error: " + e);
    res.status(500).send("Something went wrong");
  }
});

// deleting tasks from JSON
app.post("/delTask", (req, res) => {
  if (JSON.stringify(req.body) != null) {
    // console.log("deleting task")

    let targetTask = req.body;
    targetID = targetTask.taskId;

    console.log(JSON.stringify(targetTask));
    try {
      fs.readFile("src/public/semester.json", (err, data) => {
        if (err) {
          throw err;
        }

        taskFileJSON = JSON.parse(data);

        let found = false;

        for (let module in taskFileJSON['modules']) {
          if (found) {
            break;
          }
          // console.log(taskFileJSON['modules'][module])
          if (taskFileJSON['modules'][module].code == targetTask.moduleId || targetTask.moduleId == "") {
            console.log(taskFileJSON['modules'][module].code)
            let index;

            for (let milestone in taskFileJSON['modules'][module]['milestones']) {
              console.log(taskFileJSON['modules'][module]['milestones'][milestone].id)
              if (taskFileJSON['modules'][module]['milestones'][milestone].dependencies.includes(targetID)) {
                // console.log("FOUND DEPENDENCY")
                let depIndex = taskFileJSON['modules'][module]['milestones'][milestone].dependencies.indexOf(targetID);
                taskFileJSON['modules'][module]['milestones'][milestone].dependencies.splice(depIndex, 1);
              }
              let testId = taskFileJSON['modules'][module]['milestones'][milestone].id
              if (!testId.includes("PM")) {
                continue;
              }
              if (testId === targetID) {
                found = true;
                taskFileJSON['modules'][module]['milestones'].splice(milestone, 1);
                continue
              }
            }
            if (found) {
              break;
            }
            for (let task in taskFileJSON['modules'][module]['tasks']) {
              console.log(taskFileJSON['modules'][module]['tasks'][task].id)
              if (taskFileJSON['modules'][module]['tasks'][task].dependencies.includes(targetID)) {
                // console.log("FOUND DEPENDENCY")
                let depIndex = taskFileJSON['modules'][module]['tasks'][task].dependencies.indexOf(targetID);
                taskFileJSON['modules'][module]['tasks'][task].dependencies.splice(depIndex, 1);
              }
              let testId = taskFileJSON['modules'][module]['tasks'][task].id
              if (testId.includes("T")) {
                continue;
              }
              if (testId === targetID) {
                console.log("found");
                found = true;
                taskFileJSON['modules'][module]['tasks'].splice(task, 1)
                continue
              }
            }
          }
        }
        console.log("UPDATED FILE: " + JSON.stringify(taskFileJSON));
        try {
          fs.writeFile("src/public/semester.json", JSON.stringify(taskFileJSON), (err) => {
            if (err) {
              throw err
            }
          })
        } catch (e) {
          console.log("Writing file error: " + e)
          res.status(500).send('Something went wrong deleting the task. Please try again later.');
        }
      })
    } catch (e) {
      console.log("Reading file error: " + e);
      res.status(500).send('Something went wrong deleting the task. Please try again later.');
    }
  }
  res.redirect("/schedule");
})

// editing exising tasks in JSON
app.post("/editTask", (req, res) => {
  console.log("Editing Task: ", JSON.stringify(req.body))
  try {
    if (JSON.stringify(req.body) != null) {
      updatedTask = req.body;
      try {
        fs.readFile("src/public/semester.json", (err, data) => {
          if (err) {
            throw err;
          }
          // console.log(JSON.stringify(JSON.parse(data)))

          // JSON object for semester file
          let taskJSONFile = JSON.parse(data);

          // for modules in the semester file
          for (let module in taskJSONFile["modules"]) {

            // if the module matched the updated tasks module (current module if selected)
            if (taskJSONFile["modules"][module].code == updatedTask.moduleid) {

              // if the tasks is not a milestone
              if (updatedTask.milestone == false) {
                // for tasks in the module
                for (let task in taskJSONFile["modules"][module]['tasks']) {

                  // if the task ID matchs the updated task
                  if (taskJSONFile["modules"][module]['tasks'][task].id == updatedTask.id) {
                    console.log("FOUND")
                    // if the ID contains a "T" 
                    if (updatedTask.id.includes("T")) {
                      console.log("\n\nNon-Personal Task\n\n");
                      if (updatedTask.name !== "") {
                        taskJSONFile["modules"][module]['tasks'][task].name = updatedTask.name;
                      }
                      if (updatedTask.notes !== "") {
                        taskJSONFile["modules"][module]['tasks'][task].notes = updatedTask.notes;
                      }
                      taskJSONFile["modules"][module]['tasks'][task].completed = updatedTask.completed;
                      break;
                      // only update the name, notes or completed value.
                    } else {
                      if (updatedTask.name == ""){
                        updatedTask.name = taskJSONFile["modules"][module]['tasks'][task].name;
                      }
                      if (updatedTask.estimatedhours == NaN){
                        updatedTask.estimatedhours = taskJSONFile["modules"][module]['tasks'][task].estimatedhours;
                      }

                      taskJSONFile["modules"][module]['tasks'].splice(task, 1);
                      taskJSONFile["modules"][module]['tasks'].push({
                        id: updatedTask.id,
                        assessmentid: updatedTask.assessmentid,
                        name: updatedTask.name,
                        type: updatedTask.type,
                        startdate: updatedTask.startdate,
                        enddate: updatedTask.enddate,
                        estimatedhours: updatedTask.estimatedhours,
                        requirements: updatedTask.requirements,
                        completed: updatedTask.completed,
                        dependencies: updatedTask.dependencies,
                        notes: updatedTask.notes
                      })
                    }
                  }
                }
              } else {
                for (let milestone in taskJSONFile["modules"][module]['milestones']) {
                  if (taskJSONFile["modules"][module]['milestones'][milestone].id == updatedTask.id) {
                    if (updatedTask.assessmentid == "") {
                      updatedTask.assessmentid = taskJSONFile["modules"][module]['milestones'][milestone].assessmentid;
                    }
                    if (updatedTask.name == "") {
                      updatedTask.name = taskJSONFile["modules"][module]['milestones'][milestone].name;
                    }
                    if (updatedTask.enddate == "") {
                      updatedTask.enddate = taskJSONFile["modules"][module]['milestones'][milestone].deadline;
                    }
                    taskJSONFile["modules"][module]['milestones'].splice(milestone, 1)
                    taskJSONFile["modules"][module]['milestones'].push({
                      id: updatedTask.id,
                      assessmentid: updatedTask.assessmentid,
                      name: updatedTask.name,
                      deadline: updatedTask.enddate,
                      dependencies: updatedTask.dependencies,
                      completed: updatedTask.completed
                    })
                    console.log(taskJSONFile["modules"][module]['milestones'][milestone]);
                    break;
                  }
                }
              }
            }
          }

          console.log(taskJSONFile);

          try {
            fs.writeFile("src/public/semester.json", JSON.stringify(taskJSONFile), (err) => {
              if (err) {
                throw err;
              }
            })
          } catch (e) {
            console.log("Editing file writing has an error: ", e);
            res.status(500).send('Something went wrong deleting the task. Please try again later.');
          }

        })
      } catch (e) {
        console.log("Editing file reading had an error: ", e);
        res.status(500).send('Something went wrong deleting the task. Please try again later.');
      }
    }
    res.redirect("/schedule")
  } catch (e) {
    console.log("Editing data loading incured an error: ", e);
    res.status(500).send('Something went wrong editing the task. Please try again later.');
  }
})

app.post("/api/auth/register", async (req, res) => {
  try {
    const username = String(req.body?.username || "").trim();
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;

    if (!username || username.length < 4 || username.length > 20) {
      return res.status(400).json({
        error: "Username must be between 4 and 20 characters.",
      });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "A valid email is required." });
    }
    if (email.length > 32) {
      return res
        .status(400)
        .json({ error: "Email must be 32 characters or fewer." });
    }

    const pwdErr = validateRegistrationPassword(password);
    if (pwdErr) return res.status(400).json({ error: pwdErr });

    const { rows } = await db.query(
      "SELECT add_user($1::varchar(32), $2::text) AS id",
      [email, password],
    );
    return res.status(201).json({ id: rows[0].id, email, username });
  } catch (e) {
    if (e.code === "23505") {
      return res
        .status(409)
        .json({ error: "An account with this email already exists." });
    }
    console.error("register error:", e);
    return res.status(500).json({ error: "Registration failed." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required." });
    }
    if (email.length > 32) {
      return res.status(400).json({ error: "Invalid email or password." });
    }

    const { rows } = await db.query(
      "SELECT auth_user($1::varchar(32), $2::text) AS ok",
      [email, password],
    );
    const ok = rows[0]?.ok === true;
    if (!ok) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    return res.json({ ok: true, email });
  } catch (e) {
    console.error("login error:", e);
    return res.status(500).json({ error: "Login failed." });
  }
});

app.listen(port, () => {
  console.log(`Web App listening on port ${port}`);
});