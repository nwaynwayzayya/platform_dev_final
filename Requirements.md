Class Attendance Tracker - Final Take-Home Exam
Task 1 - System Requirement Analysis
1. Problem Statement
Tracking student attendance is still done manually in many classrooms, leading to missing records, inaccurate reporting, and unnecessary time spent on paperwork. Teachers often rely on pen-and-paper lists or spreadsheets, which are prone to errors. Students also lack visibility over their own attendance and have no way to verify if their presence was correctly recorded.
 This project proposes a simple web-based Class Attendance Tracker where teachers create class sessions and record attendance, while students can log in to view their attendance status. This small-scale solution focuses only on essential features and can be implemented quickly as an MVP.

2. Core User Stories
As a teacher, I want to create class sessions so I can record attendance for each date.


As a teacher, I want to mark students as Present, Absent, or Late so that attendance is stored digitally.


As a student, I want to view my attendance history so I can monitor my class participation.


As an admin/teacher, I want to manage (add/edit/delete) student names so attendance is linked to accurate data.


As a teacher, I want to export attendance data (optional) so I can use it for grade calculations.



3. Non-Functional Requirements
The system should be usable on desktop and mobile browsers (responsive design).


The system must store attendance data reliably with minimal latency.


The system must ensure only authorized users can access teacher-only functionalities.



4. Key Risks & Threats
Unauthorized access - attackers may access teacher functions if authentication is weak.


Data loss - attendance records may be deleted or corrupted if backups are not maintained.


Input manipulation - malicious users may attempt to submit invalid or harmful data into text fields.



Task 2 - Security & PDPA Compliance
1. Relevant OWASP Top 10 Risks + Mitigations
A1: Broken Access Control
Why it’s a risk: Students might access teacher features such as editing sessions or attendance.


Mitigation: Implement role-based access control (RBAC) and backend authorization checks.


A3: Injection (SQL Injection)
Why it’s a risk: User input like student names or session details could be used to inject malicious SQL.


Mitigation: Use parameterized queries or ORM to avoid direct SQL string concatenation.


A7: Identification & Authentication Failure
Why it’s a risk: Weak login could allow unauthorized access to attendance records.


# Atlas Attendance Demo Requirements

Last updated: 26 Nov 2025

## 1. Overview
- **Purpose:** Deliver a polished, frontend-only demonstration of a classroom attendance SaaS inspired by Google Classroom.
- **Current State:** All screens run in the browser with mocked data; no backend or database is deployed yet.
- **Vision:** Pair the existing React experience with the FastAPI/PostgreSQL backend blueprint documented in `backend/README.md` when the team is ready to move beyond the demo.

## 2. Personas & Journeys
- **Teacher**
	- Authenticate and land on the Educator Studio dashboard.
	- Create classes, generate join codes, publish sessions, and mark attendance (Present/Absent/Late).
	- Edit class metadata, delete classes, and review next sessions at a glance.
- **Student**
	- Authenticate and open the Learner workspace.
	- Join/leave classes by code, monitor attendance rate, and browse historical marks.

## 3. Frontend Scope (Delivered)
- Responsive React single-page application styled with a monochrome SaaS visual language.
- Dual dashboards (teacher/student) with client-side routing state.
- In-memory data model that mirrors the future backend schema (courses → sessions → attendance records).
- Class lifecycle workflows: create, update (modal popup), delete (prominent danger button at panel bottom).
- Attendance UX updated to a dropdown to minimize column width while supporting Present/Absent/Late.
- Student leave-class action synchronizes roster and attendance history locally.

## 4. Non-Functional Qualities
- Works on modern Chromium- and WebKit-based browsers at laptop/tablet breakpoints.
- Stateless mock data resets on refresh; no persistence ensured in demo mode.
- Clean separation between presentation, UI state, and data helpers within `frontend/src/SimpleApp.tsx`.

## 5. Backend Roadmap (Deferred)
- Implement FastAPI service following the contract outlined in `backend/README.md`.
- Secure endpoints with JWT authentication and role-based access guards.
- Persist course, session, roster, and attendance data in PostgreSQL using the supplied schema.
- Stream structured logs to centralized storage and expose basic health metrics.

## 6. Data Model Blueprint
| Entity | Purpose | Key Fields |
| --- | --- | --- |
| `users` | Authenticates teachers and students | `id`, `full_name`, `email`, `password_hash`, `role` |
| `courses` | Defines a class with a join code | `id`, `teacher_id`, `name`, `description`, `join_code`, `archived` |
| `course_memberships` | Links students to courses | `id`, `course_id`, `student_id`, `joined_at` |
| `sessions` | Represents a dated class meeting | `id`, `course_id`, `session_date`, `topic` |
| `attendance_records` | Stores Present/Absent/Late marks | `id`, `session_id`, `student_id`, `status`, `marked_by`, `marked_at` |
| `attendance_audit_log` | Tracks attendance edits | `id`, `attendance_id`, `previous_status`, `new_status`, `changed_by`, `changed_at` |

Refer to the backend blueprint for DDL-ready definitions and migration guidance.

## 7. Security & Compliance Considerations (For Backend Phase)
- Enforce strong password policies and TLS-only transport.
- Apply rate limiting to authentication endpoints.
- Retain audit history for attendance edits to satisfy institutional policy.
- Align data retention and deletion workflows with local privacy regulations (e.g., PDPA/GDPR).

## 8. External Integrations (Planned)
- Email provider (SendGrid/SES) for class invitations and password resets.
- Centralized logging/monitoring (Application Insights, CloudWatch, or similar).
- Optional storage bucket for exporting attendance reports.

## 9. Deliverables in Repository
- `frontend/` — Production-ready React demo with mock state.
- `backend/README.md` — Implementation plan + database design for the deferred backend.
- `docs/system-architecture.puml` — PlantUML diagram describing the target system architecture.
- `Requirements.md` (this file) — Authoritative requirements for the demo plus backend roadmap.

This trimmed repository is ready for stakeholder demos while keeping a clear path to a full-stack implementation.
name
