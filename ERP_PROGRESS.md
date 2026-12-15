# Office ERP Progress

## Project Information

### Tech Stack
- React + Vite
- Tailwind CSS
- Node.js
- Express.js
- MongoDB
- Mongoose

### Goal

Develop a production-level HRMS/ERP instead of a simple CRUD project.

---

# Completed Modules

## Employee Management

### Employee CRUD
- [x] Add Employee
- [x] Edit Employee
- [ ] Delete Employee (Not required)
- [x] Soft Delete (Resign Employee)

### Employee ID
- Format:
```
EMP-YYYY-0001
```
- Auto-generated
- Unique

### Search & Filters
- Search by Name
- Search by Email
- Search by Employee ID
- Department Filter
- Status Filter

### Employee Status
- Active
- On Leave
- Resigned
- Terminated

### Resignation
- Mark Employee as Resigned
- Exit Date
- Exit Reason

### Bank Details
- Employee Account Module completed

---

# Employee Profile

## Current UI

### Header
- Avatar
- Name
- Employee ID
- Position
- Department
- Status Badge

### Sections

- Personal Information ✅
- Employment Information ✅
- Address ⏳
- Emergency Contact ⏳
- Skills ⏳
- Salary ⏳
- Documents ⏳
- Exit Details ⏳

---

# Database

## Employee

Contains

- employeeId
- department
- experience
- shift
- work_location
- status
- date_of_joining
- payroll
- documents

## User

Contains

- name
- email
- phone
- gender
- date_of_birth
- profileImage (planned)

---

# UI Decisions

✔ Separate EmployeeProfileModal component

✔ Reusable InfoItem component

✔ Two-column card layout

✔ Production-level UI

✔ Soft Delete instead of Permanent Delete

---

# Coding Principles

- Explain every change before implementing.
- Work step by step.
- Never implement multiple unrelated features together.
- Prefer reusable components.
- Follow production React practices.
- Verify backend schema before writing UI.

---

# Current Task

Improve EmployeeProfileModal

Next Tasks

- Reduce card height
- Replace emojis with react-icons
- Address Card
- Emergency Contact Card
- Skills Section
- Exit Details
- Salary Section
- Documents Section

---

# Future Modules

- Leave Management
- Attendance
- Payroll
- Dashboard
- Reports
- Notifications
- Recruitment
- Teams
- Projects

---

# Notes

Employee IDs use

EMP-YYYY-0001

MongoDB ObjectIds remain internal and are never shown to HR users.

