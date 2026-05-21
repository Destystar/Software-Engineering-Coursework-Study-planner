// Use of https://www.highcharts.com/docs/gantt/gantt-task-dependencies
let currentModule = "";
let ganttJSON = [];
let semesterFileJSON;
let moduleData;
let allModuleIDs = [];
let allTaskIDs = [];
let allPersIDs = [];
let allMilestoneIDs = [];
let allAssessNames = [];
let largestTaskId = [];
let largestMilestoneId = [];
let selectedModule = false;

let assessmentJSON = [];

// Converts format in JSON to fit Highchart 
async function loadGantt() {
    let ganttChart = document.getElementById("ganttChart");
    ganttChart.innerHTML = "Loading Gantt";
    ganttJSON = [];
    try {
        await fetch("../semester.json").then((gantt) => {
            // console.log(currentModule);
            gantt.json().then((data) => {
                semesterFileJSON = data;

                let startdate = new Date(data["start_date"]);
                let enddate = new Date(data["end_date"]);
                // Iterate through each assessment

                moduleData = [];
                allTaskIDs = [];
                allPersIDs = [];
                allAssessNames = [];
                allMilestoneIDs = [];
                allModuleIDs = [{ id: "", name: "All Options" }];

                largestTaskId = [];
                largestMilestoneId = [];

                assessmentJSON = [];

                resetItemTable("taskTable");
                resetItemTable("milestoneTable");
                resetItemTable("assessmentTable");
                let index = 0;
                try {
                    for (let module in semesterFileJSON["modules"]) {
                        // console.log(semesterFileJSON["modules"][module]);
                        // console.log(moduleData.code);
                        allModuleIDs.push({ id: semesterFileJSON["modules"][module].code, name: semesterFileJSON["modules"][module].name })

                        if (semesterFileJSON["modules"][module].code == currentModule || currentModule == "") {
                            moduleData.push(semesterFileJSON["modules"][module]);
                            largestTaskId.push({ module: semesterFileJSON["modules"][module].name, largest: 0 })
                            largestMilestoneId.push({ module: semesterFileJSON["modules"][module].name, largest: 0 })

                            // Iterate through each task thats attachted to the assessment
                            try {
                                for (let item in (moduleData[index]['tasks'])) {
                                    // console.log("TASK " + moduleData[index]['tasks'][item].id);

                                    let taskName = moduleData[index]['tasks'][item].name;
                                    let taskId = moduleData[index]['tasks'][item].id;
                                    let taskType = moduleData[index]['tasks'][item].type;
                                    let taskDependencies = moduleData[index]['tasks'][item].dependencies;
                                    let taskParent = moduleData[index]['tasks'][item].assessmentid;
                                    let taskStart = moduleData[index]['tasks'][item].startdate;
                                    let taskEnd = moduleData[index]['tasks'][item].enddate;
                                    let taskETA = moduleData[index]['tasks'][item].estimatedhours;
                                    let taskRequirements = moduleData[index]['tasks'][item].requirements
                                    let taskCompleted = moduleData[index]['tasks'][item].completed;
                                    let taskNotes = moduleData[index]['tasks'][item].notes;

                                    if (taskId.includes("P")) {
                                        allPersIDs.push({ id: taskId, name: taskName });
                                    }

                                    allTaskIDs.push({ id: taskId, name: taskName });

                                    if (taskId.includes("P") && largestTaskId[index]["largest"] < parseInt(taskId.split("P")[1])) {
                                        largestTaskId[index]["largest"] = parseInt(taskId.split("P")[1]);
                                    }

                                    addTableRow("taskTable", taskId, moduleData[index].code, taskName, taskType, taskStart, taskEnd, taskCompleted, taskDependencies, taskNotes);

                                    let taskJSON = {
                                        id: moduleData[index].code + taskId,
                                        name: taskName,
                                        start: taskStart,
                                        end: taskEnd,
                                        custom: {
                                            type: taskType,
                                            ETA: taskETA,
                                            req: taskRequirements,
                                            notes: taskNotes
                                        },
                                        dependency: taskDependencies.map(i => moduleData[index].code + i),
                                        completed: {
                                            amount: taskCompleted
                                        },
                                        parent: moduleData[index].code + taskParent,
                                    }

                                    // console.log(taskJSON);
                                    ganttJSON.push(taskJSON);
                                }
                            } catch (e) {
                                console.log("Task failed to load", e);
                            }

                            // Iterate through each milestone thats attatched to the assessment
                            try {
                                for (let milestone in (moduleData[index]['milestones'])) {
                                    // console.log("MILESTONE " + moduleData[index]['milestones'][milestone].id);
                                    let milestoneName = moduleData[index]['milestones'][milestone].name;
                                    let milestoneEnd = moduleData[index]['milestones'][milestone].deadline;
                                    let milestoneId = moduleData[index]['milestones'][milestone].id;
                                    let milestoneDependencies = moduleData[index]['milestones'][milestone].dependencies;
                                    let milestoneParent = moduleData[index]['milestones'][milestone].assessmentid;
                                    let milestoneCompleted = 0;

                                    if (moduleData[index]['milestones'][milestone].completed) {
                                        milestoneCompleted = 1;
                                    }

                                    if (milestoneId.includes("PM")) {
                                        allTaskIDs.push({ id: milestoneId, name: milestoneName });
                                        allPersIDs.push({ id: milestoneId, name: milestoneName });
                                    }

                                    if (milestoneId.includes("P") && largestMilestoneId[index]["largest"] < parseInt(milestoneId.split("M")[1])) {
                                        largestMilestoneId[index]["largest"] = parseInt(milestoneId.split("M")[1]);
                                    }

                                    addTableRow("milestoneTable", milestoneId, moduleData[index].code, milestoneName, null, null, milestoneEnd, moduleData[index]['milestones'][milestone].completed, milestoneDependencies, null);

                                    let milestoneJSON = {
                                        id: moduleData[index].code + milestoneId,
                                        name: milestoneName,
                                        start: milestoneEnd,
                                        end: milestoneEnd,
                                        custom: {
                                            type: "Milestone",
                                            ETA: "Not Applicable",
                                            req: milestoneDependencies.map((taskId) => {
                                                for (let task in moduleData[index]["tasks"]) {
                                                    if (moduleData[index]["tasks"][task].id == taskId) {
                                                        return moduleData[index]["tasks"][task].name;
                                                    }
                                                }
                                                for (let milestone in moduleData[index]["milestones"]) {
                                                    if (moduleData[index]["milestones"][milestone].id == taskId) {
                                                        return moduleData[index]["milestones"][milestone].name;
                                                    }
                                                }
                                                return "No requirements"
                                            }),
                                            notes: "Not Applicable"
                                        },
                                        completed: {
                                            amount: milestoneCompleted
                                        },
                                        dependency: milestoneDependencies.map(i => moduleData[index].code + i),
                                        parent: moduleData[index].code + milestoneParent,
                                        milestone: true
                                    }

                                    ganttJSON.push(milestoneJSON);
                                }
                            } catch (e) {
                                console.log("Milestone failed to load: ", e)
                            }

                            // console.log(moduleData[index]);
                            try {
                                for (let assessment in (moduleData[index]['assessments'])) {
                                    // console.log("ASSESSMENT " + moduleData[index]['assessments'][assessment].id);
                                    let assessmentTempJSON = {
                                        name: moduleData[index]['assessments'][assessment].name,
                                        id: moduleData[index].code + moduleData[index]['assessments'][assessment].id,
                                        start: moduleData[index]['assessments'][assessment].startdate,
                                        end: moduleData[index]['assessments'][assessment].deadline,
                                        custom: {
                                            type: "Assessment",
                                            ETA: "Not Applicable",
                                            req: "Not Applicable",
                                            notes: "Not Applicable"
                                        },
                                        pointWidth: 3
                                    }

                                    allAssessNames.push({ id: moduleData[index]['assessments'][assessment].id, name: moduleData[index]['assessments'][assessment].name, });
                                    addTableRow("assessmentTable", moduleData[index]['assessments'][assessment].id, moduleData[index].code, assessmentTempJSON.name, moduleData[index]['assessments'][assessment].type, assessmentTempJSON.start, assessmentTempJSON.end, moduleData[index]['assessments'][assessment].completed, null, moduleData[index]['assessments'][assessment].weight)
                                    // if (new Date(assessmentJSON.start).valueOf() < startdate.valueOf()) {
                                    //     startdate = new Date(assessmentJSON.start);
                                    // }
                                    // if (new Date(assessmentJSON.end).valueOf() > enddate.valueOf()) {
                                    //     enddate = new Date(assessmentJSON.end);
                                    // }

                                    assessmentJSON.push(assessmentTempJSON);
                                    ganttJSON.push(assessmentTempJSON);
                                }
                            } catch (e) {
                                console.log("Assessment failed to load: ", e)
                            }
                            index += 1;
                        }
                    }
                } catch (e) {
                    console.log("Formatting Error", e)
                }
                // console.log("RESETING OPTIONS")
                resetAllOptions()

                // add all options based on module filter
                addOptions(allModuleIDs, "moduleFilter", "Module")
                allModuleIDs.splice(0, 1);

                addOptions(allModuleIDs, "personalTaskModule", "Module");
                addOptions(allTaskIDs, "personalTaskDep", "Dependencies");
                addOptions(allAssessNames, "personalTaskAssess", "Assessment");

                addOptions(allPersIDs, "delTaskId", "Task");

                addOptions(allModuleIDs, "editTaskModuleId", "Module");
                addOptions(allAssessNames, "editTaskAssessmentId", "Assessment");
                addOptions(allTaskIDs, "editTaskDependencies", "Dependencies");
                addOptions(allTaskIDs, "editTaskId", "Task");


                // console.log(largestTaskId);
                // console.log(largestMilestoneId);

                // Organises tasks from earliest to latest, top to bottom
                ganttJSON.sort((a, b) => {
                    return (new Date(a.start)).getDate() - (new Date(b.start)).getDate();
                })
                ganttJSON.sort((a, b) => {
                    return (new Date(a.start)).getMonth() - (new Date(b.start)).getMonth();
                })
                ganttJSON.sort((a, b) => {
                    return (new Date(a.start)).getFullYear() - (new Date(b.start)).getFullYear();
                })

                // sets start and end dates around tasks
                document.getElementById("personalTaskStart").max = enddate.toISOString().substring(0, 16);
                document.getElementById("personalTaskEnd").max = enddate.toISOString().substring(0, 16);
                document.getElementById("editTaskStartDate").min = startdate.toISOString().substring(0, 16);
                document.getElementById("editTaskStartDate").max = enddate.toISOString().substring(0, 16);
                document.getElementById("editTaskEndDate").min = startdate.toISOString().substring(0, 16);
                document.getElementById("editTaskEndDate").max = enddate.toISOString().substring(0, 16);

                startdate.setDate(startdate.getDate() - 7);
                startdate = startdate.toDateString();
                enddate.setDate(enddate.getDate() + 7);
                enddate = enddate.toDateString();



                // console.log(ganttJSON);
                // Generate gantt chart using JSON date formatted prior

                try {
                    Highcharts.ganttChart('ganttChart', {
                        accessibility: {
                            point: {

                            }
                        },

                        title: {
                            text: 'Tasks'
                        },

                        yAxis: {
                            uniqueNames: true
                        },

                        navigator: {
                            enabled: true,
                            liveRedraw: false,
                            series: {
                                type: 'gantt',
                                pointPlacement: 0.5,
                                pointPadding: 0.25,
                                accessibility: {
                                    enabled: true
                                }
                            },
                            yAxis: {
                                min: 0,
                                max: 3,
                                reversed: true,
                                catagories: []
                            }
                        },

                        scrollbar: {
                            enabled: true
                        },

                        rangeSelector: {
                            enabled: true,
                            selected: 4,
                            buttons: [{
                                type: 'day',
                                count: 1,
                                text: '1 Day',
                                title: 'View 1 Day'
                            }, {
                                type: 'week',
                                count: 1,
                                text: '1 Week',
                                title: 'View 1 week'
                            }, {
                                type: 'month',
                                count: 1,
                                text: '1 Month',
                                title: 'View 1 month'
                            }, {
                                type: 'all',
                                text: 'All',
                                title: 'View Everything for this Semester'
                            }],
                            buttonSpacing: 20
                        },

                        xAxis: [{
                            min: startdate,
                            max: enddate,
                            rangeDescription: 'These are the days of the week'
                        }],

                        plotOptions: {
                            series: {
                                tooltip: {
                                    headerFormat: '<b>{point.name}</b><br/>',
                                    followPointer: true,
                                    pointFormat: (
                                        'Start: {point.options.start}<br/>End {point.options.end}<br/>' +
                                        'Type: {point.options.custom.type}<br/>' +
                                        'Estimated Time: {point.options.custom.ETA}<br/>' +
                                        'Requirements: {point.options.custom.req}<br/>' +
                                        'Notes: {point.options.custom.notes}'
                                    )
                                }
                            }
                        },

                        series: [{
                            name: data["semester"],
                            data: ganttJSON
                        }]
                    })
                } catch (e) {
                    let ganttContainer = document.getElementById("ganttChart");
                    console.log("error loading gantt chart", e);
                    ganttContainer.innerHTML = "<b>An error has occured with loading the gantt chart, please try again later</b>"
                }
            })
        })
    } catch (e) {
        console.log("Fetching file has gone wrong! (", e, ")")
    }
}

function resetItemTable(tableId) {
    try {
        let itemTable = document.getElementById(tableId);
        // console.log(itemTable);
        let itemTableLabel = itemTable.firstElementChild;

        itemTable.innerHTML = "";
        itemTable.appendChild(itemTableLabel);
    } catch (e) {
        console.log(e);
    }
}

function resetOptions(selectId) {
    let selectElement = document.getElementById(selectId);

    selectElement.innerHTML = "";
}

function resetAllOptions() {
    let moduleFilter = document.getElementById("moduleFilter");

    moduleFilter.innerHTML = "";

    let personalTaskModule = document.getElementById("personalTaskModule");
    let personalTaskDep = document.getElementById("personalTaskDep");
    let personalTaskAssess = document.getElementById("personalTaskAssess");

    let editTaskDep = document.getElementById("editTaskDependencies");
    let editTaskId = document.getElementById("editTaskId");
    let editTaskAssessmentId = document.getElementById("editTaskAssessmentId");
    let editTaskModuleId = document.getElementById("editTaskModuleId");

    let delTaskId = document.getElementById("delTaskId");

    personalTaskModule.innerHTML = "";
    personalTaskAssess.innerHTML = "";
    personalTaskDep.innerHTML = "";

    delTaskId.innerHTML = "";

    editTaskDep.innerHTML = "";
    editTaskId.innerHTML = "";
    editTaskAssessmentId.innerHTML = "";
    editTaskModuleId.innerHTML = "";
}
// updates table with all tasks present in JSON
function addTableRow(tableId, taskId, taskModule, taskName, type, taskStart, taskEnd, taskCompleted, taskDependencies, taskNote) {
    let Table = document.getElementById(tableId);

    let Row = document.createElement("tr");

    let tableItemId = document.createElement("th");
    tableItemId.innerHTML = taskId;
    Row.appendChild(tableItemId);

    let tableItemModule = document.createElement("th");
    if (!selectedModule) {
        tableItemModule.innerHTML = taskModule;
    } else {
        tableItemModule.innerHTML = currentModule;
    }
    Row.appendChild(tableItemModule)

    let tableItemName = document.createElement("th");
    tableItemName.innerHTML = taskName;
    Row.appendChild(tableItemName);

    if (!tableId.includes("milestone")) {
        let tableItemType = document.createElement("th");
        tableItemType.innerHTML = type;
        Row.appendChild(tableItemType);
    }

    if (tableId.includes("assessment")) {
        let tableItemWeight = document.createElement("th");
        tableItemWeight.innerHTML = taskNote;
        Row.appendChild(tableItemWeight);
    }

    if (!tableId.includes("milestone")) {
        let tableItemStart = document.createElement("th");
        tableItemStart.innerHTML = taskStart;
        Row.appendChild(tableItemStart);
    }

    let tableItemEnd = document.createElement("th");
    tableItemEnd.innerHTML = taskEnd;
    Row.appendChild(tableItemEnd);

    let tableItemProgress = document.createElement("th");
    if (!tableId.includes("task")) {
        if (taskCompleted) {
            tableItemProgress.innerHTML = "&#128522;"
        } else {
            tableItemProgress.innerHTML = "&#128542";
        }
    } else {
        tableItemProgress.innerHTML = taskCompleted * 100 + "%";
    }
    Row.appendChild(tableItemProgress);

    if (!tableId.includes("assessment")) {
        let tableItemDep = document.createElement("th");
        if (taskDependencies.length > 0) {
            tableItemDep.innerHTML = taskDependencies;
        } else {
            tableItemDep.innerHTML = "None"
        }
        Row.appendChild(tableItemDep);
    }

    if (tableId.includes("task")) {
        let tableItemNote = document.createElement("th");
        try {
            tableItemNote.innerHTML = taskNote.substring(0, 10) + "...";
        } catch (e) {
            console.log("No Notes: " + e);
            tableItemNote.innerHTML = "None"
        }
        Row.appendChild(tableItemNote);
    }

    Table.appendChild(Row);
}

// Loads in all tasks found in JSON, adds it to options for form submissions
function addOptions(options, selectId, placeholderName) {
    let idOptions = document.getElementById(selectId);
    if (options.length > 0) {
        let index;
        if (idOptions.firstElementChild == null) {
            let first = document.createElement("option");
            first.value = "";
            first.innerHTML = "-- Select " + placeholderName + " --";
            first.setAttribute("disabled", true)
            first.setAttribute("selected", true)
            idOptions.appendChild(first);
        }
        for (index in options) {
            let temp = document.createElement("option");
            temp.value = options[index].id;
            temp.innerHTML = options[index].name;
            idOptions.appendChild(temp);
        }
    } else {
        let temp = document.createElement("option");
        temp.value = "";
        temp.innerHTML = "None";
        idOptions.appendChild(temp);
    }
}

// personal task elements
let pTaskName = document.getElementById("personalTaskName");
let pTaskModule = document.getElementById("personalTaskModule")
let pTaskReq = document.getElementById("personalTaskReq");
let pTaskNote = document.getElementById("personalTaskNote");
let pTaskAssess = document.getElementById("personalTaskAssess");
let pTaskETA = document.getElementById("personalTaskETA");
let pTaskStart = document.getElementById("personalTaskStart");
let pTaskEnd = document.getElementById("personalTaskEnd");
let pTaskDep = document.getElementById("personalTaskDep");
let pTaskMilestone = document.getElementById("personalTaskMilestone");

// Edit Task Form Inputs
let editForm = document.getElementById("editTaskForm");

let eTaskId = document.getElementById("editTaskId");
let eTaskName = document.getElementById("editTaskName");
let eTaskModule = document.getElementById("editTaskModuleId");
let eTaskReq = document.getElementById("editTaskRequirements");
let eTaskNote = document.getElementById("editTaskNotes");
let eTaskAssess = document.getElementById("editTaskAssessmentId");
let eTaskETA = document.getElementById("editTaskEstimatedHours");
let eTaskCompletion = document.getElementById("editTaskCompleted");
let eTaskStart = document.getElementById("editTaskStartDate");
let eTaskEnd = document.getElementById("editTaskEndDate");
let eTaskDep = document.getElementById("editTaskDependencies");
let eTaskMilestone = document.getElementById("editTaskMilestone");
let eTaskDepArr = [];

// Loads the page
document.addEventListener("DOMContentLoaded", (e) => {
    e.preventDefault()
    loadGantt();

    // help from https://stackoverflow.com/questions/24468518/html5-input-datetime-local-default-value-of-today-and-current-time
    let currentTime = new Date();
    let currentEndTime = new Date();
    currentTime = new Date(currentTime - currentTime.getTimezoneOffset() * 60000);
    currentEndTime = new Date(new Date(currentTime - currentTime.getTimezoneOffset() * 60000));
    currentEndTime.setDate(currentEndTime.getDate() + 1)
    currentTime = currentTime.toISOString().substring(0, 16);
    currentEndTime = currentEndTime.toISOString().substring(0, 16);
    pTaskStart.min = currentTime;
    pTaskStart.value = currentTime;
    pTaskEnd.min = currentEndTime;
    pTaskEnd.value = currentEndTime;
})


// Reloads page if filter has been selected, generating the new gantt chart
let moduleFilter = document.getElementById("moduleFilter");
moduleFilter.addEventListener("input", (e) => {
    currentModule = moduleFilter[moduleFilter.selectedIndex].value;
    if (currentModule == "") {
        selectedModule = false;
        pTaskModule.removeAttribute("disabled");
        eTaskModule.removeAttribute("disabled");
    } else {
        selectedModule = true;
        pTaskModule.setAttribute("disabled", true);
        eTaskModule.setAttribute("disabled", true);
    }

    loadGantt();
})

// Sets constraint to prevent users from entering negative ETA
pTaskETA.addEventListener("input", (e) => {
    e.preventDefault();
    if (parseInt(pTaskETA.value) <= 0) {
        pTaskETA.value = "0";
    }
})

pTaskModule.addEventListener("input", (e) => {
    e.preventDefault();

    if (pTaskModule[pTaskModule.selectedIndex].value == "" && !selectedModule) {
        return;
    }

    // console.log(pTaskModule)
    if (pTaskModule[pTaskModule.selectedIndex].innerHTML != "Select Option") {
        let assessOptions = []
        for (let module in moduleData) {
            if (moduleData[module].code == pTaskModule[pTaskModule.selectedIndex].value) {
                for (let assessment in moduleData[module]["assessments"]) {
                    assessOptions.push({ id: moduleData[module]["assessments"][assessment].id, name: moduleData[module]["assessments"][assessment].name })
                }
            }
        }
        resetOptions("personalTaskAssess");
        addOptions(assessOptions, "personalTaskAssess", "Assessment")
        let taskOptions = [];
        for (let module in moduleData) {
            if (moduleData[module].code == pTaskModule[pTaskModule.selectedIndex].value) {
                for (let task in moduleData[module]["tasks"]) {
                    taskOptions.push({ id: moduleData[module]["tasks"][task].id, name: moduleData[module]["tasks"][task].name })
                }
            }
        }
        resetOptions("personalTaskDep");
        addOptions(taskOptions, "personalTaskDep", "Dependencies")
    } else {
        return;
    }
})

pTaskStart.addEventListener("input", (e) => {
    // console.log(pTaskStart.value);
    pTaskEnd.min = pTaskStart.value;
})
pTaskEnd.addEventListener("input", (e) => {
    pTaskStart.max = pTaskEnd.value;
})

// When the user adds a task, update the JSON with new task
let addTaskForm = document.getElementById("addTaskForm");
// Formats the inputs and sends it to app.js
addTaskForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (pTaskAssess[pTaskAssess.selectedIndex].value == "") {
        return;
    }

    let pTaskDepArr = [];
    // Get all options that have been selected
    for (let i in pTaskDep.options) {
        try {
            parseInt(i);
            if (pTaskDep[i].selected && pTaskDep[i].value != "") {
                pTaskDepArr.push(pTaskDep[i].value);
            }
        } catch (e) {
            console.log("Reached end of options index", e);
        }
    }

    if (currentModule != "") {
        pTaskModule.value = currentModule;
    }

    let largestIndex = 0;
    for (let item in largestTaskId) {
        // console.log(largestTaskId[item]);
        if (largestTaskId[item].module == pTaskModule.innerHTML) {
            // console.log("Found module: ", item)
            largestIndex = item;
            break;
        }
    }
    // console.log((largestTaskId[largestIndex].largest + 1))

    const newTask = {
        moduleid: pTaskModule.value,
        id: "P" + (largestTaskId[largestIndex].largest + 1),
        assessmentid: pTaskAssess.value,
        name: pTaskName.value,
        type: document.getElementById("personalTaskType").value,
        startDate: pTaskStart.value,
        endDate: pTaskEnd.value,
        estimatedTime: parseInt(pTaskETA.value),
        type: "writing",
        startdate: pTaskStart.value,
        enddate: pTaskEnd.value,
        estimatedhours: parseInt(pTaskETA.value),
        requirements: pTaskReq.value,
        completed: 0,
        dependencies: pTaskDepArr,
        notes: pTaskNote.value,
        milestone: pTaskMilestone.checked
    }

    // console.log(allTaskIDs);

    // console.log(newTask);

    fetch('/addTask', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(newTask),
    }).then((res) => {
        if (res.status == 200) {
            loadGantt();
        } else if (res.status == 500) {
            window.alert("There was an error adding the task, please try again");
        }
    });
})

// Deleting Tasks
let deleteForm = document.getElementById("delTaskForm");

deleteForm.addEventListener("submit", (e) => {
    e.preventDefault()
    let delOption = document.getElementById("delTaskId");
    let delModuleId = currentModule;
    // console.log("DELETING: " + delOption.value);

    if (delOption[delOption.selectedIndex].value == "") {
        return;
    }

    if (currentModule == "") {
        // console.log(moduleData);
        for (let module in moduleData) {
            for (let task in moduleData[module]["tasks"]) {
                if (moduleData[module]["tasks"][task].id == delOption[delOption.selectedIndex].value
                    && moduleData[module]["tasks"][task].name == delOption[delOption.selectedIndex].innerHTML) {
                    delModuleId = moduleData[module].code;
                    break;
                }
            }
            if (delModuleId != currentModule) {
                break;
            }
        }
    }

    // window.location.reload("/schedule")

    fetch('/delTask', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ taskId: delOption.value, moduleId: delModuleId }),
    }).then((res) => {
        if (res.status == 200) {
            loadGantt();
        } else {
            window.alert("There was an error deleting the task, please try again");
        }
    });

    // loadGantt();
})

function completionToCheckbox(yes, value) {
    if (yes) {
        eTaskCompletion.type = "checkbox";
        eTaskCompletion.previousElementSibling.innerHTML = "Completed: "
        eTaskCompletion.parentElement.setAttribute("class", "schedule-checkbox")
    } else {
        eTaskCompletion.type = "range";
        eTaskCompletion.previousElementSibling.innerHTML = value + "% Completed"
        eTaskCompletion.parentElement.setAttribute("class", "schedule-field")
    }
}

function restrictEditOptions() {
    if (eTaskModule[eTaskModule.selectedIndex].value == "" && !selectedModule) {
        return;
    }

    // console.log(eTaskModule)
    if (eTaskModule[eTaskModule.selectedIndex].innerHTML != "Select Option") {
        let assessOptions = []
        for (let module in moduleData) {
            if (moduleData[module].code == eTaskModule[eTaskModule.selectedIndex].value) {
                for (let assessment in moduleData[module]["assessments"]) {
                    assessOptions.push({ id: moduleData[module]["assessments"][assessment].id, name: moduleData[module]["assessments"][assessment].name })
                }
            }
        }
        resetOptions("editTaskAssessmentId");
        addOptions(assessOptions, "editTaskAssessmentId", "Assessment")
        let taskOptions = [];
        for (let module in moduleData) {
            if (moduleData[module].code == eTaskModule[eTaskModule.selectedIndex].value) {
                for (let task in moduleData[module]["tasks"]) {
                    taskOptions.push({ id: moduleData[module]["tasks"][task].id, name: moduleData[module]["tasks"][task].name })
                }
            }
        }
        resetOptions("editTaskDependencies");
        addOptions(taskOptions, "editTaskDependencies", "Dependencies")
    } else {
        return;
    }
}

eTaskModule.addEventListener("input", (e) => {
    e.preventDefault();

    restrictEditOptions();
})

// Sets constraint to prevent users from entering negative ETA
eTaskETA.addEventListener("input", (e) => {
    e.preventDefault();
    if (parseInt(eTaskETA.value) <= 0) {
        eTaskETA.value = "0";
    }
})

// If milestone is completed, completion should be true or false, so alter type to checkbox
eTaskMilestone.addEventListener("input", (e) => {
    completionToCheckbox(eTaskMilestone.checked);
})

// If the task is pre-defined, disable other inputs
eTaskId.addEventListener("input", (e) => {
    e.preventDefault();

    let formInputNodes = editForm.querySelectorAll("input");
    let formSelectNodes = editForm.querySelectorAll("select");

    let taskValue;
    let taskModule;

    for (let module in moduleData) {
        for (let task in moduleData[module]["tasks"]) {
            if (moduleData[module]["tasks"][task].id == eTaskId[eTaskId.selectedIndex].value
                && moduleData[module]["tasks"][task].name == eTaskId[eTaskId.selectedIndex].innerHTML
            ) {
                taskValue = (moduleData[module]["tasks"][task]);
                taskModule = moduleData[module].code;
                break;
            }
        }
        if (taskValue != undefined) {
            break;
        }
        for (let milestone in moduleData[module]["milestones"]) {
            if (moduleData[module]["milestones"][milestone].id == eTaskId[eTaskId.selectedIndex].value
                && moduleData[module]["milestones"][milestone].name == eTaskId[eTaskId.selectedIndex].innerHTML
            ) {
                taskValue = (moduleData[module]["milestones"][milestone]);
                taskModule = moduleData[module].code;
                break;
            }
        }
    }

    if (taskValue == undefined) {
        alert("Cannot load task properly")
        return;
    }

    for (let element in formInputNodes) {
        try {
            if (formInputNodes[element].getAttribute("class") != null) {
                let className = formInputNodes[element].getAttribute("class");
                if (className == "editCanDisable" && !taskValue.id.includes("P")) {
                    formInputNodes[element].setAttribute("disabled", true);
                } else {
                    formInputNodes[element].removeAttribute("disabled");
                    formInputNodes[element].value = "";
                }
            }

            let input = formInputNodes[element].getAttribute("id");
            if (input != null) {
                input = input.substring(8, input.length).toLowerCase();
                let count = 0;
                if (input == "estimatedhours") {
                    formInputNodes[element].setAttribute("value", parseInt(taskValue[input]));
                } else if (input == "completed") {
                    if (taskValue["id"].includes("T")) {
                        formInputNodes[element].setAttribute("value", parseFloat(taskValue[input]) * 100)
                        formInputNodes[element].previousElementSibling.innerHTML = (parseFloat(taskValue[input]) * 100) + "% Completed";
                    }
                } else if (input == "startdate") {
                    formInputNodes[element].value = new Date(taskValue[input]).toISOString().substring(0, 16);
                    formInputNodes[element].max = new Date(taskValue["enddate"]).toISOString().substring(0, 16);
                } else if (input == "enddate") {
                    formInputNodes[element].value = new Date(taskValue[input]).toISOString().substring(0, 16);
                    formInputNodes[element].min = new Date(taskValue["startdate"]).toISOString().substring(0, 16);
                } else if (input == "milestone") {
                    if (taskValue["id"].includes("M")) {
                        formInputNodes[element].checked = true;
                        completionToCheckbox(true)
                    } else {
                        formInputNodes[element].checked = false;
                        completionToCheckbox(false, (parseFloat(taskValue["completed"]) * 100));
                    }
                } else {
                    if (taskValue[input] != undefined) {
                        formInputNodes[element].setAttribute("value", taskValue[input]);
                    }
                }
            }
        } catch (e) {
            console.log(formInputNodes[element], e);
            continue
        }
    }

    for (let element in formSelectNodes) {
        try {
            if (formSelectNodes[element].getAttribute("class") != null) {
                let className = formSelectNodes[element].getAttribute("class");
                if (className == "editCanDisable" && !taskValue.id.includes("P")) {
                    formSelectNodes[element].setAttribute("disabled", true);
                } else {
                    formSelectNodes[element].removeAttribute("disabled");
                }
            }

            let input = formSelectNodes[element].getAttribute("id");
            input = input.substring(8, input.length).toLowerCase();
            let searchList = [];
            if (input == "dependencies") {
                for (let dep in taskValue[input]) {
                    searchList.push(taskValue[input][dep]);
                }
            } else if (input == "moduleid") {
                searchList.push(taskModule);
                restrictEditOptions();
                
            } else {
                searchList.push(taskValue[input]);
            }

            let count = 0
            for (let option in formSelectNodes[element].children) {
                formSelectNodes[element].children[option].removeAttribute("disabled");
                formSelectNodes[element].children[option].removeAttribute("selected");

                if (formSelectNodes[element].children[option].value == taskValue.id && formSelectNodes[element].children[option].innerHTML == taskValue.name) {
                    console.log("option of the same task", formSelectNodes[element].children[option])
                    formSelectNodes[element].children[option].setAttribute("disabled", true);
                }
                if (count == searchList.length) {
                    continue;
                }
                console.log(searchList.includes(formSelectNodes[element].children[option].value));
                if (searchList.includes(formSelectNodes[element].children[option].value)) {
                    console.log("Found", formSelectNodes[element].children[option], "for", formSelectNodes[element])
                    count += 1;
                    formSelectNodes[element].children[option].selected = true;
                    console.log("NOW: ", formSelectNodes[element].children[option], "for", formSelectNodes[element])
                }
            }
        } catch (e) {
            // console.log(formSelectNodes[element], e);
            continue
        }
    }
}
)
// Display percentage value in label
eTaskCompletion.addEventListener("input", (e) => {
    e.preventDefault();

    if (eTaskCompletion.type == "range") {
        let completionNumber = document.getElementById("completionNumber")
        completionNumber.innerHTML = eTaskCompletion.value + "% Completed";
    }
})

// Editing Tasks
editForm.addEventListener("submit", (e) => {
    e.preventDefault();

    if (eTaskDep[eTaskDep.selectedIndex] != null) {
        // Get all options that have been selected
        for (let i in eTaskDep.options) {
            try {
                parseInt(i);
                if (eTaskDep[i].selected && eTaskDep[i].value != "") {
                    eTaskDepArr.push(eTaskDep[i].value);
                }
            } catch (e) {
                console.log("Reached end of options index", e);
            }
        }
    }

    if (currentModule != "") {
        eTaskModule.value = currentModule;
    }

    // console.log(eTaskNote.value);
    let editedTask
    if (!eTaskMilestone.checked) {
        editedTask = {
            id: eTaskId.value,
            moduleid: eTaskModule.value,
            assessmentid: eTaskAssess.value,
            name: eTaskName.value,
            type: document.getElementById("editTaskType").value,
            startdate: eTaskStart.value,
            enddate: eTaskEnd.value,
            type: "writing",
            estimatedhours: parseInt(eTaskETA.value),
            requirements: eTaskReq.value,
            completed: (parseFloat(eTaskCompletion.value) / 100),
            dependencies: eTaskDepArr,
            milestone: eTaskMilestone.checked,
            notes: eTaskNote.value
        }
    } else {
        editedTask = {
            id: eTaskId.value,
            moduleid: eTaskModule.value,
            assessmentid: eTaskAssess.value,
            name: eTaskName.value,
            type: document.getElementById("editTaskType").value,
            startdate: eTaskStart.value,
            enddate: eTaskEnd.value,
            type: "writing",
            estimatedhours: parseInt(eTaskETA.value),
            requirements: eTaskReq.value,
            completed: true,
            dependencies: eTaskDepArr,
            milestone: eTaskMilestone.checked,
            notes: eTaskNote.value
        }
    }

    // window.location.reload();
    // console.log(editedTask);

    fetch('/editTask', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(editedTask),
    }).then((res) => {
        if (res.status == 200) {
            loadGantt();
        } else {
            window.alert("There was an error editing the task, please try again");
        }
    });
})