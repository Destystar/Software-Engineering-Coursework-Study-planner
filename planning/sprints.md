# Sprint Plan

## Sprint 1

- Story: US-06
### US-06-01
    - Precondition: Account exists in database
    - Input: Valid Student Email and Password
    - Action: Submit Login Form
    - Expected Result: 
        - User Authenticated
        - Redirected to dashboard
        - Takes <2 seconds (US-06-02)
### US-06-03
    - Precondition: Account doesn't exists in database
    - Input: Invalid Student Email and Passowrd
    - Action: Submit Login Form
    - Expected Result:
        - User Authntication Failed
        - Ask to redo login OR be redirected to create an account
- Story: US-07
### US-07-01
    - Precondition: Selected to upload file 
    - Input: Module File
    - Action: Submit Module Form
    - Expected Result: 
        - Module File loads successfully
        - Module Page displays module
        - Updates schedule (gantt) chart
        - Takes < 2 seconds (US-06-02)
### US-07-03
    - Precondition: Backend throws an exception while uploading the module file
    - Input: Invalid module file format
    - Action: Submit Module Form
    - Expected Result:
        - Module file doesn't load
        - Returns an error to the user
        - Does not alter anything on the system.

(Refer to your board for up-to-date status; this file is a summary.)

