# Backend Implementation Blueprint

This project currently ships with a frontend-only demo that relies on mocked data. Use this document as a guide for implementing a production-ready backend and relational database.

## Target Stack
- **Runtime:** Python 3.12 with FastAPI
- **Database:** PostgreSQL 14+
- **ORM:** SQLModel (or SQLAlchemy 2.x)
- **Auth:** JSON Web Tokens (JWT) with refresh tokens stored in Redis (optional) or the database
- **Deploy:** Containerized service (Docker) running behind an API gateway or managed platform such as Azure App Service / AWS App Runner

## Core Responsibilities
1. **Authentication & Authorization**
   - Email + password registration and login for teachers and students
   - Password hashing with Argon2 or bcrypt
   - Role-based access control enforced in route dependencies (teacher vs student)
2. **Course & Session Management** (teacher scope)
   - CRUD for courses (create class code, update details, archive/delete)
   - CRUD for sessions tied to a course
3. **Attendance Lifecycle**
   - Teachers record attendance (present, absent, late) per session
   - Students can view their aggregated history
4. **Roster Management**
   - Students join via class code (code uniqueness enforced)
   - Teachers can view roster, optionally remove students
5. **Audit & Logging**
   - Persist change history for attendance updates (who changed what and when)
   - Emit structured logs (JSON) to centralized logging storage

## Recommended API Surface
| Method | Endpoint | Description | Role |
| --- | --- | --- | --- |
| POST | `/auth/register` | Register a new account | Public |
| POST | `/auth/login` | Authenticate and receive JWT pair | Public |
| POST | `/courses` | Create a course and generate join code | Teacher |
| GET | `/courses` | List courses for the current user | Teacher/Student |
| PATCH | `/courses/{course_id}` | Update course details | Teacher |
| DELETE | `/courses/{course_id}` | Archive/delete course (soft delete recommended) | Teacher |
| POST | `/courses/{course_id}/sessions` | Create a class session | Teacher |
| GET | `/courses/{course_id}/sessions` | List sessions for a course | Teacher/Student |
| GET | `/sessions/{session_id}/attendance` | Fetch roster + attendance data | Teacher |
| POST | `/sessions/{session_id}/attendance` | Mark attendance for multiple students | Teacher |
| POST | `/courses/join` | Join a course via code | Student |
| POST | `/courses/{course_id}/leave` | Leave a course | Student |

Use FastAPI routers to group endpoints (e.g., `auth`, `courses`, `sessions`). Apply dependency injection for database sessions and user authentication.

## Database Schema
```text
users
-----
id (uuid) PK
full_name (text)
email (citext unique)
password_hash (text)
role (text check in ['teacher','student'])
created_at (timestamptz default now())

courses
-------
id (uuid) PK
teacher_id (uuid FK -> users.id)
name (text)
description (text)
join_code (char(6) unique)
archived (boolean default false)
created_at (timestamptz default now())

course_memberships
------------------
id (uuid) PK
course_id (uuid FK -> courses.id)
student_id (uuid FK -> users.id)
joined_at (timestamptz default now())
unique (course_id, student_id)

sessions
--------
id (uuid) PK
course_id (uuid FK -> courses.id)
session_date (date)
topic (text)
created_at (timestamptz default now())
unique (course_id, session_date)

attendance_records
------------------
id (uuid) PK
session_id (uuid FK -> sessions.id)
student_id (uuid FK -> users.id)
status (text check in ['present','absent','late'])
marked_by (uuid FK -> users.id)
marked_at (timestamptz default now())

attendance_audit_log
--------------------
id (bigserial) PK
attendance_id (uuid FK -> attendance_records.id)
changed_by (uuid FK -> users.id)
previous_status (text)
new_status (text)
changed_at (timestamptz default now())
```

### Notes
- Replace UUIDs with bigints if preferred, but UUIDs simplify distributed ID generation.
- Consider a materialized view for student attendance rates if reporting is heavy.
- Store hashed refresh tokens with expiry to support logout-all-sessions.

## Database Operations
- Use migration tooling (Alembic) to version schema.
- Seed initial demo data via migration scripts or fixtures.
- Enforce foreign-key constraints and cascading deletes where appropriate (e.g., sessions cascade delete when course removed).

## Logging & Observability
- Emit structured JSON logs (loguru or standard logging + dictConfig).
- Forward logs to a central sink (Application Insights, CloudWatch, etc.).
- Capture request metrics with Prometheus or OpenTelemetry exporters.

## External Integrations
- Email service (SendGrid / SES) for invitations and password resets.
- Optional storage service (Azure Blob / S3) if exporting reports.

## Security Considerations
- Rate-limit auth endpoints.
- Enforce strong password policy and MFA for teachers if possible.
- Use HTTPS everywhere; offload TLS at gateway.
- Regularly rotate JWT signing keys.

This blueprint, alongside the updated `Requirements.md`, provides the context necessary to implement the backend whenever the team is ready to move past the frontend-only demo.
