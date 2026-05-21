# Sequence Diagrams

## Diagram 1: SU-01 / Accessing Module Resources
```mermaid
sequenceDiagram
  actor S as Student
  participant W as Web Application
  participant B as Backend
  participant MR as Module Resources
  S->>W: Select Resource Tab
  W->>B: Request Module Resources
  activate B
  W-->>S: Display "Content is loading"
  activate W
  B->>MR: Fetch Data
  alt Finds Data
    MR-->>B: Requested Data
    B-->>W: Requested Data
    W-->>S: Display Module Resources
  else Invalid Data
    MR-->>B: Error
    B-->>W: Error Message
    deactivate B
    W-->>S: Display an error message
    deactivate W
  end
```
## Diagram 2: SU-02 / Accessing Schedule Page
```mermaid
sequenceDiagram
  actor S as Student
  participant W as Web Application
  participant B as Backend
  participant G as Gantt Chart
  S->>W: Select Schedule Tab
  W->>B: Request Schedule Information
  activate B
  W-->>S: Display "Content is loading"
  activate W
  B->>G: Fetch Data
  alt Finds Data
    G-->>B: Requested Data
    B-->>W: Requested Data
    W-->>S: Display Gantt Chart Schedule
  else Invalid Data
    G-->>B: Error
    B-->>W: Error Message
    deactivate B
    W-->>S: Display an error message
    deactivate W
  end
```
## Diagram 3: SU-03 / Viewing Module Information
```mermaid
sequenceDiagram
  actor S as Student
  participant W as Web Application
  participant B as Backend
  participant MR as Module Resources
  S->>W: Select Resource Tab
  W->>B: Request Module Information
  activate B
  W-->>S: Display "Content is loading"
  activate W
  B->>MR: Fetch Data
  alt Finds Data
    MR-->>B: Requested Data
    B-->>W: Requested Data
    W-->>S: Display Module Information
  else Invalid Data
    MR-->>B: Error
    B-->>W: Error Message
    deactivate B
    W-->>S: Display an error message
    deactivate W
  end
```
## Diagram 4: SU-04 / Adding notes to tasks
```mermaid
sequenceDiagram
  actor S as Student
  participant W as Web Application
  participant B as Backend
  participant U as User-Defined Notes
  S->>W: Select Add Notes
  W->>B: Send Data 
  activate B
  W-->>S: Display "Updating Notes"
  activate W
  B->>U: Write Data
  alt Writing Successful
    U-->>B: Write Successful
    B-->>W: Write Successful
    W-->>S: Display Notes on task
  else Invalid Data
    U-->>B: Error
    B-->>W: Error Message
    deactivate B
    W-->>S: Display an error message
    deactivate W
  end
```
## Diagram 5: SU-05 / Adding personalised tasks
```mermaid
sequenceDiagram
  actor S as Student
  participant W as Web Application
  participant B as Backend
  participant G as Gantt Chart
  S->>W: Select Add Task
  W->>B: Send Data 
  activate B
  W-->>S: Display "Updating Tasks"
  activate W
  B->>G: Write Data
  alt Writing Successful
    G-->>B: Write Successful
    B-->>W: Write Successful
    W-->>S: Display Notes on task
  else Invalid Data
    G-->>B: Error
    B-->>W: Error Message
    deactivate B
    W-->>S: Display an error message
    deactivate W
  end
```
## Diagram 6: SU-06 / Log-in
```mermaid
sequenceDiagram
  actor S as Student
  participant W as Web Application
  participant B as Backend
  participant I as Identification
  participant Database@{"type": "database"}
  S->>W: Enters Details
  W->>B: Deliver Details
  activate B
  W-->>S: Display "Checking details"
  activate W
  B->>I: Validates Log-in
  activate I
  I->>Database: Fetches Details
  alt Details are valid
    Database-->>I: OK
    I-->>B: Details Valid
    B-->>W: Details Valid
    W-->>S: Enter planner
  else Details are invalid
    Database-->>I: Details not found
    I-->>B: Details Invalid
    deactivate I
    B-->>W: Request Reattempt
    deactivate B
    W-->>S: Prompt user to login
    deactivate W
  end
```
## Diagram 7: SU-07 / Upload Module File
```mermaid
sequenceDiagram
  actor S as Student
  participant W as Web Application
  participant B as Backend
  participant MR as Module Resources
  S->>W: Upload File
  W->>B: Deliver File
  activate B
  W-->>S: Display "Uploading File"
  activate W
  B->>MR: Transfers data over
  alt Valid Data Type
    MR-->>B: Confirmation Response
    B-->>W: Confimation Response
    W-->>S: "Module has been uploaded successfully"
  else Invalid Data
    MR-->>B: Error
    B-->>W: Error
    deactivate B
    W-->>S: Error Message
    deactivate W
  end
```
### Notes

(Which user story this sequence supports, and any important design decisions.)

(Add more diagrams as needed.)
