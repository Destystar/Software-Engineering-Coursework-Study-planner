# Acceptance Criteria

Use the Given / When / Then format.
## Key:
### User Story ID
#### Title (Core or Edge / Functional (F) or Non-Functional (NF))
---
### US-01
#### Access materials (Core/F)
- Given that the student has logged in, when they select a module within the dashboard, they should see all module information and materails.
#### Access learning materials (Core/F)
- Given that the student is on the module page, when they select the learning materials, then all the information needed for the associacted module should display.
#### Failed to load materials (Edge/F)
- Given that the student is on the module page, when they select the learning materials and an error occurs, then the student should be told an issue has occured and how to fix it.
---
### US-02
#### View Schedule (Core/F)
- Given that the student has logged in, when they are within the dashboard and select the schedule tab, then schedule will display showing all their tasks, exams and coursework deadline (preferably as a gantt chart).
#### Display is incorrect (Edge/F)
- Given that the student is on the schedule tab, when they notice one of their tasks, deadlines or milestones are incorrect, then they should be given the option to report/edit this issue.
#### Display comes into an error (Edge/F)
- Given that the student is on the schedule tab, when an error occurs during the loading process, then the system will display an issue has occured to the student and how to fix it. 
---
### US-03
#### View Module Information (Core/F)
- Given that the student has logged in, when they select the module tab, then the system will display all modules files they have uploaded during the semester.
#### Load time for module (Core/NF)
- Given that the student has logged in, when they try to open a module within their study planner, then it should at most 2s to load.
#### Module Loading Error (Edge/F)
- Given that the student tries to access, when they select the module tab and select an uploaded module which loads incorrectly, then the system will prompt they user saying an error has occured and how to fix it.
---
### US-04
#### Accessed personalised notes (Core/F)
- Given that a student is on the dashboard, when they select their deadline or task, then the system should display the information as well as whatever notes made by the student.
#### Writing personalised notes (Core/F)
- Given that a student has opened a task/deadline, when they write notes on the activity, then the system should save the notes so they can be accessed later.
---
### US-05
#### Setting & Editing Tasks (Core/F)
- Given that a student has logged in and is looking at their tasks, when they select the edit option, then they will be presented with options to change it to completed, underway or not completed.
#### Task fails to update (Edge/F)
- Given that a student has logged in and is looking at their tasks, when they attempt to edit the task, then the student will be presented with an error and prompted to retry. 
---
### US-06 
#### Log-in successful (Core/F)
- Given that a student has submitted their login details, when the system validates their credentials, the student should then be prompted to either save log-in details or not.
#### Log-in duration (Core/NF)
- Given that a student has submitted their login detials, when the validation is completed, then confirmation should be shown within 2s.
#### Log-in incorrect (Edge/F)
- Given that a student has submitted their login details incorrectly, when the validation is completed, then an error message will display and prompt them to sign in.
---
### US-07
#### Uploading Module File (Core/F)
- Given that a student is on the module tab, when they select to upload a module file for the semester, then the system will register the module onto the tab after a successful upload
#### Uploading Speed (Core/NF)
- Given that a student is on the module tab, when they select to upload a module file for the semester, then the system should display a loading screen and only take less then 4s
#### Upload Error (Edge/F)
- Given that a student is on the module tab, when they select to upload a module file for the semester and an error occurs, then an error message will display and advise what to do next
---
### US-08
#### Changing the theme (Core/F)
- Given that a student has accessed the settings, when they select a theme, then the system will change the colour scheme for the website according to the students choice
#### Creating a custom theme (Core/F)
- Given that a student has accessed the settings, when they select to create their own custom theme, then the system will save their preference and display the according colour scheme
#### Theme displays incorrectly (Edge/F)
- Given that the student has changed the theme, when the student discovers and issue and creates a report, then the system will save the error for developers to then look at and fix, giving the student a confirmation message when the report goes through. 
---
### US-09
#### Add personal tasks (Core/F)
- Given that a student is on the schedule tab, when they select the option to add a personal task, the system should allow the student to title the tasks, set a deadline, give it a description and then display it on the gantt chart
#### Remove personal tasks (Core/F)
- Given that a student is on the schedule tab, when the select the option to remove tasks, then the system will remove the data and change the gantt chart accordingly
#### Edit personal tasks (Core/F)
- Given that a student is on the schedule tab, when they're on the task, then the system will allow the student to change details specified in US-09-01
#### Personal task speed (Core/NF)
- Given that a student is on the schedule tab, when they are creating/editing/deleting tasks, then the system should respond within 2s of the students request.
#### Personal task failure (Edge/F)
- Given that a student has tried to operate with tasks, when an error occurs during the process, then the system will display an error message and advise what to do.
---
### US-14
#### Change font size (Core/F)
- Given that a student is on settings, when they select to change the font size, then the system will alter all text appropriately
#### Consistent design (Core/NF)
- Given that the student has altered the font size, when they are swapping between pages, then the system should ensure that the layout is somewhat consistent for different ranges of font size.
#### Change font size error (Edge/NF)
- Given that the student has selected to change the font size, when an error occurs during this process, then the system will display an error message and advise what to do.
---

(Add additional sections for each key story.)
