import { useMemo, useState } from 'react'
import './SimpleApp.css'

type Role = 'teacher' | 'student'
type AttendanceStatus = 'present' | 'absent' | 'late'

type UserAccount = {
  id: number
  name: string
  email: string
  password: string
  role: Role
}

type Student = {
  id: number
  name: string
  email: string
}

type SessionAttendance = {
  studentId: number
  status: AttendanceStatus
  markedAt: string
}

type ClassSession = {
  id: number
  courseId: number
  sessionDate: string
  topic?: string
  attendance: SessionAttendance[]
}

type Course = {
  id: number
  name: string
  code: string
  description?: string
  teacherId: number
  roster: number[]
  sessions: ClassSession[]
}

type AttendanceRow = {
  studentId: number
  name: string
  email: string
  status: AttendanceStatus | 'unmarked'
  markedAt?: string
}

type StudentAttendanceSummary = {
  courseName: string
  sessionDate: string
  status: AttendanceStatus
  markedAt: string
}

const initialStudents: Student[] = [
  { id: 201, name: 'Jordan Blake', email: 'jordan.blake@student.edu' },
  { id: 202, name: 'Priya Patel', email: 'priya.patel@student.edu' },
  { id: 203, name: 'Marcus Chen', email: 'marcus.chen@student.edu' },
  { id: 204, name: 'Lina Alvarez', email: 'lina.alvarez@student.edu' },
]

const initialUsers: UserAccount[] = [
  { id: 1, name: 'Morgan Lee', email: 'morgan.lee@academy.edu', password: 'teach123', role: 'teacher' },
  { id: 2, name: 'Jordan Blake', email: 'jordan.blake@student.edu', password: 'student123', role: 'student' },
  { id: 3, name: 'Priya Patel', email: 'priya.patel@student.edu', password: 'student123', role: 'student' },
  { id: 4, name: 'Marcus Chen', email: 'marcus.chen@student.edu', password: 'student123', role: 'student' },
  { id: 5, name: 'Lina Alvarez', email: 'lina.alvarez@student.edu', password: 'student123', role: 'student' },
]

const initialCourses: Course[] = [
  {
    id: 101,
    name: 'Design Systems 201',
    code: 'MNT6Q8',
    description: 'Monochrome UI kit workshop series.',
    teacherId: 1,
    roster: [201, 202, 203],
    sessions: [
      {
        id: 301,
        courseId: 101,
        sessionDate: '2025-11-18',
        topic: 'High-Fidelity Component Library',
        attendance: [
          { studentId: 201, status: 'present', markedAt: '2025-11-18T09:05:00Z' },
          { studentId: 202, status: 'late', markedAt: '2025-11-18T09:12:00Z' },
          { studentId: 203, status: 'present', markedAt: '2025-11-18T09:04:00Z' },
        ],
      },
      {
        id: 302,
        courseId: 101,
        sessionDate: '2025-11-11',
        topic: 'Design Token Strategy',
        attendance: [
          { studentId: 201, status: 'present', markedAt: '2025-11-11T09:02:00Z' },
          { studentId: 202, status: 'present', markedAt: '2025-11-11T09:03:00Z' },
          { studentId: 203, status: 'absent', markedAt: '2025-11-11T09:15:00Z' },
        ],
      },
    ],
  },
  {
    id: 102,
    name: 'Creative Coding Lab',
    code: 'PX4L9F',
    description: 'Interactive prototypes and motion studies.',
    teacherId: 1,
    roster: [201, 202, 204],
    sessions: [
      {
        id: 303,
        courseId: 102,
        sessionDate: '2025-11-20',
        topic: 'Canvas Animation Workshop',
        attendance: [
          { studentId: 201, status: 'present', markedAt: '2025-11-20T14:01:00Z' },
          { studentId: 202, status: 'present', markedAt: '2025-11-20T14:02:00Z' },
          { studentId: 204, status: 'present', markedAt: '2025-11-20T14:01:00Z' },
        ],
      },
      {
        id: 304,
        courseId: 102,
        sessionDate: '2025-11-06',
        topic: 'Generative Art Essentials',
        attendance: [
          { studentId: 201, status: 'absent', markedAt: '2025-11-06T13:59:00Z' },
          { studentId: 202, status: 'present', markedAt: '2025-11-06T14:00:00Z' },
          { studentId: 204, status: 'present', markedAt: '2025-11-06T14:01:00Z' },
        ],
      },
    ],
  },
  {
    id: 103,
    name: 'Product Research Studio',
    code: 'QS8V2K',
    description: 'Qualitative insights and synthesis sprints.',
    teacherId: 1,
    roster: [202, 203, 204],
    sessions: [
      {
        id: 305,
        courseId: 103,
        sessionDate: '2025-11-08',
        topic: 'Interview Insights Workshop',
        attendance: [
          { studentId: 202, status: 'present', markedAt: '2025-11-08T10:16:00Z' },
          { studentId: 203, status: 'late', markedAt: '2025-11-08T10:23:00Z' },
          { studentId: 204, status: 'present', markedAt: '2025-11-08T10:17:00Z' },
        ],
      },
    ],
  },
]

const normalizeEmail = (value: string) => value.trim().toLowerCase()

const generateClassCode = () => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let index = 0; index < 6; index += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return code
}

const formatDate = (value: string) =>
  new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

const getDateParts = (value: string) => {
  const date = new Date(`${value}T00:00:00`)
  return {
    day: date.toLocaleString(undefined, { day: '2-digit' }),
    month: date.toLocaleString(undefined, { month: 'short' }),
  }
}

const buildAttendanceRows = (
  session: ClassSession | null,
  roster: number[],
  rosterProfiles: Student[],
): AttendanceRow[] => {
  if (!roster.length) {
    return []
  }

  return roster
    .map(studentId => {
      const profile = rosterProfiles.find(student => student.id === studentId)
      const record = session?.attendance.find(entry => entry.studentId === studentId)

      const name = profile ? profile.name : `Student ${studentId}`
      const email = profile ? profile.email : 'unknown@student.edu'

      if (!record) {
        return { studentId, name, email, status: 'unmarked' as const }
      }

      return {
        studentId,
        name,
        email,
        status: record.status,
        markedAt: record.markedAt,
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}

const App = () => {
  const [users, setUsers] = useState<UserAccount[]>(initialUsers)
  const [students, setStudents] = useState<Student[]>(initialStudents)
  const [courses, setCourses] = useState<Course[]>(initialCourses)

  const [page, setPage] = useState<'login' | 'teacher-dashboard' | 'student-dashboard'>('login')
  const [user, setUser] = useState<UserAccount | null>(null)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState<Role>('student')
  const [isSignup, setIsSignup] = useState(false)

  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null)
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null)

  const [newCourseName, setNewCourseName] = useState('')
  const [newCourseDescription, setNewCourseDescription] = useState('')
  const [editCourseName, setEditCourseName] = useState('')
  const [editCourseDescription, setEditCourseDescription] = useState('')
  const [newSessionDate, setNewSessionDate] = useState('')
  const [newSessionTopic, setNewSessionTopic] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [isEditingCourse, setIsEditingCourse] = useState(false)

  const ensureStudentProfile = (profileName: string, profileEmail: string): Student => {
    const normalized = normalizeEmail(profileEmail)
    const existing = students.find(student => student.email === normalized)
    if (existing) {
      return existing
    }

    const fallbackName = profileName || normalized.split('@')[0]
    const nextId = students.length ? Math.max(...students.map(student => student.id)) + 1 : 1
    const newStudent: Student = { id: nextId, name: fallbackName, email: normalized }
    setStudents(prev => [...prev, newStudent])
    return newStudent
  }

  const createUniqueCode = () => {
    let code = ''
    let attempts = 0
    do {
      code = generateClassCode()
      attempts += 1
    } while (courses.some(course => course.code === code) && attempts < 20)
    return code
  }

  const teacherMetrics = useMemo(() => {
    const studentSet = new Set<number>()
    let totalSessions = 0
    let totalMarks = 0

    courses.forEach(course => {
      course.roster.forEach(studentId => studentSet.add(studentId))
      totalSessions += course.sessions.length
      course.sessions.forEach(session => {
        totalMarks += session.attendance.length
      })
    })

    return {
      totalCourses: courses.length,
      totalStudents: studentSet.size,
      totalSessions,
      totalMarks,
    }
  }, [courses])

  const upcomingSession = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const future: { courseName: string; session: ClassSession }[] = []

    courses.forEach(course => {
      course.sessions.forEach(session => {
        const date = new Date(`${session.sessionDate}T00:00:00`)
        if (date >= today) {
          future.push({ courseName: course.name, session })
        }
      })
    })

    future.sort(
      (a, b) =>
        new Date(`${a.session.sessionDate}T00:00:00`).getTime() -
        new Date(`${b.session.sessionDate}T00:00:00`).getTime(),
    )

    return future[0] ?? null
  }, [courses])

  const selectedCourse = useMemo(
    () => (selectedCourseId ? courses.find(course => course.id === selectedCourseId) ?? null : null),
    [courses, selectedCourseId],
  )

  const selectedSession = useMemo(() => {
    if (!selectedCourse || selectedSessionId === null) {
      return null
    }
    return selectedCourse.sessions.find(session => session.id === selectedSessionId) ?? null
  }, [selectedCourse, selectedSessionId])

  const attendanceRows = useMemo(
    () => buildAttendanceRows(selectedSession, selectedCourse?.roster ?? [], students),
    [selectedSession, selectedCourse, students],
  )

  const myCourses = useMemo(() => {
    if (!user || user.role !== 'student') {
      return []
    }
    const studentProfile = students.find(student => student.email === normalizeEmail(user.email))
    if (!studentProfile) {
      return []
    }
    return courses.filter(course => course.roster.includes(studentProfile.id))
  }, [user, students, courses])

  const myAttendance = useMemo(() => {
    if (!user || user.role !== 'student') {
      return []
    }
    const studentProfile = students.find(student => student.email === normalizeEmail(user.email))
    if (!studentProfile) {
      return []
    }

    const entries: StudentAttendanceSummary[] = []

    courses.forEach(course => {
      if (!course.roster.includes(studentProfile.id)) {
        return
      }
      course.sessions.forEach(session => {
        const record = session.attendance.find(item => item.studentId === studentProfile.id)
        if (record) {
          entries.push({
            courseName: course.name,
            sessionDate: session.sessionDate,
            status: record.status,
            markedAt: record.markedAt,
          })
        }
      })
    })

    return entries.sort(
      (a, b) =>
        new Date(`${b.sessionDate}T00:00:00`).getTime() -
        new Date(`${a.sessionDate}T00:00:00`).getTime(),
    )
  }, [user, courses, students])

  const attendanceRate = useMemo(() => {
    if (!myAttendance.length) {
      return null
    }
    const present = myAttendance.filter(record => record.status === 'present').length
    return Math.round((present / myAttendance.length) * 100)
  }, [myAttendance])

  const lastCheckIn = useMemo(() => {
    if (!myAttendance.length) {
      return null
    }
    return myAttendance.reduce((latest, record) =>
      new Date(record.markedAt) > new Date(latest.markedAt) ? record : latest,
    )
  }, [myAttendance])

  const upcomingStudentSession = useMemo(() => {
    if (!user || user.role !== 'student') {
      return null
    }
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const future: { courseName: string; sessionDate: string }[] = []

    myCourses.forEach(course => {
      course.sessions.forEach(session => {
        const date = new Date(`${session.sessionDate}T00:00:00`)
        if (date >= today) {
          future.push({ courseName: course.name, sessionDate: session.sessionDate })
        }
      })
    })

    future.sort(
      (a, b) =>
        new Date(`${a.sessionDate}T00:00:00`).getTime() -
        new Date(`${b.sessionDate}T00:00:00`).getTime(),
    )

    return future[0] ?? null
  }, [user, myCourses])

  const handleAuth = () => {
    const normalizedEmail = normalizeEmail(email)
    if (!normalizedEmail || !password || (isSignup && !name.trim())) {
      alert('Please complete all fields before continuing.')
      return
    }

    if (isSignup) {
      if (users.some(account => account.email === normalizedEmail)) {
        alert('That email is already registered.')
        return
      }

      const trimmedName = name.trim()

      const newAccount: UserAccount = {
        id: Date.now(),
        name: trimmedName,
        email: normalizedEmail,
        password,
        role,
      }

      setUsers(prev => [...prev, newAccount])

      if (role === 'student') {
        ensureStudentProfile(trimmedName, normalizedEmail)
        setUser(newAccount)
        setPage('student-dashboard')
      } else {
        setUser(newAccount)
        setPage('teacher-dashboard')
      }

      setEmail('')
      setPassword('')
      setName('')
      setRole('student')
      setIsSignup(false)
      return
    }

    const existingUser = users.find(account => account.email === normalizedEmail && account.password === password)
    if (!existingUser) {
      alert('Invalid credentials. Try the demo logins shown below.')
      return
    }

    if (existingUser.role === 'student') {
      ensureStudentProfile(existingUser.name, existingUser.email)
    }

    setUser(existingUser)
    setPage(existingUser.role === 'teacher' ? 'teacher-dashboard' : 'student-dashboard')
    setSelectedCourseId(null)
    setSelectedSessionId(null)
    setEmail('')
    setPassword('')
    setName('')
    setRole('student')
    setIsSignup(false)
  }

  const handleAddCourse = () => {
    if (!newCourseName.trim()) {
      alert('Name your class before generating a code.')
      return
    }

    const classCode = createUniqueCode()
    const course: Course = {
      id: Date.now(),
      name: newCourseName.trim(),
      code: classCode,
      description: newCourseDescription.trim() || undefined,
      teacherId: user?.id ?? 1,
      roster: [],
      sessions: [],
    }

    setCourses(prev => [course, ...prev])
    setNewCourseName('')
    setNewCourseDescription('')
    setSelectedCourseId(course.id)
    setSelectedSessionId(null)
    setEditCourseName(course.name)
    setEditCourseDescription(course.description ?? '')
    alert(`Class created. Share code ${classCode} with learners.`)
  }

  const handleCreateSession = () => {
    if (!selectedCourse) {
      alert('Select a class before adding a session.')
      return
    }

    if (!newSessionDate) {
      alert('Choose a session date to continue.')
      return
    }

    const session: ClassSession = {
      id: Date.now(),
      courseId: selectedCourse.id,
      sessionDate: newSessionDate,
      topic: newSessionTopic.trim() || undefined,
      attendance: [],
    }

    setCourses(prev =>
      prev.map(course =>
        course.id === selectedCourse.id
          ? { ...course, sessions: [session, ...course.sessions] }
          : course,
      ),
    )

    setNewSessionDate('')
    setNewSessionTopic('')
    setSelectedSessionId(session.id)
  }

  const handleSelectCourse = (courseId: number) => {
    const course = courses.find(item => item.id === courseId)
    setEditCourseName(course?.name ?? '')
    setEditCourseDescription(course?.description ?? '')
    setSelectedCourseId(courseId)
    setSelectedSessionId(null)
    setIsEditingCourse(false)
  }

  const handleSelectSession = (sessionId: number) => {
    setSelectedSessionId(sessionId)
  }

  const handleMarkAttendance = (studentId: number, status: AttendanceStatus) => {
    if (!selectedCourse || !selectedSession) {
      return
    }

    setCourses(prev =>
      prev.map(course => {
        if (course.id !== selectedCourse.id) {
          return course
        }

        const updatedSessions = course.sessions.map(session => {
          if (session.id !== selectedSession.id) {
            return session
          }

          const updatedAttendance = [...session.attendance]
          const existingIndex = updatedAttendance.findIndex(entry => entry.studentId === studentId)
          const nextRecord: SessionAttendance = {
            studentId,
            status,
            markedAt: new Date().toISOString(),
          }

          if (existingIndex >= 0) {
            updatedAttendance[existingIndex] = nextRecord
          } else {
            updatedAttendance.push(nextRecord)
          }

          return { ...session, attendance: updatedAttendance }
        })

        return { ...course, sessions: updatedSessions }
      }),
    )
  }

  const handleUpdateCourse = () => {
    if (!selectedCourseId) {
      return
    }
    const trimmedName = editCourseName.trim()
    if (!trimmedName) {
      alert('Course name cannot be empty.')
      return
    }

    setCourses(prev =>
      prev.map(course =>
        course.id === selectedCourseId
          ? {
              ...course,
              name: trimmedName,
              description: editCourseDescription.trim() || undefined,
            }
          : course,
      ),
    )
    setIsEditingCourse(false)
    alert('Class details updated.')
  }

  const handleDeleteCourse = () => {
    if (!selectedCourseId) {
      return
    }
    const course = courses.find(item => item.id === selectedCourseId)
    if (!course) {
      return
    }

    const confirmed = window.confirm(`Delete ${course.name}? This removes all of its sessions and attendance.`)
    if (!confirmed) {
      return
    }

    setCourses(prev => prev.filter(item => item.id !== selectedCourseId))
    setSelectedCourseId(null)
    setSelectedSessionId(null)
    setEditCourseName('')
    setEditCourseDescription('')
    setIsEditingCourse(false)
  }

  const handleJoinCourse = () => {
    if (!user || user.role !== 'student') {
      return
    }

    const code = joinCode.trim().toUpperCase()
    if (!code) {
      alert('Enter the class code to join.')
      return
    }

    const course = courses.find(item => item.code === code)
    if (!course) {
      alert('No class found for that code.')
      return
    }

    const studentProfile = ensureStudentProfile(user.name, user.email)
    if (course.roster.includes(studentProfile.id)) {
      alert('You are already enrolled in that class.')
      setJoinCode('')
      return
    }

    setCourses(prev =>
      prev.map(item =>
        item.id === course.id
          ? { ...item, roster: [...item.roster, studentProfile.id] }
          : item,
      ),
    )

    setJoinCode('')
    alert(`Joined ${course.name}.`)
  }

  const handleLeaveCourse = (courseId: number) => {
    if (!user || user.role !== 'student') {
      return
    }

    const course = courses.find(item => item.id === courseId)
    if (!course) {
      return
    }

    const studentProfile = ensureStudentProfile(user.name, user.email)
    if (!course.roster.includes(studentProfile.id)) {
      return
    }

    const confirmed = window.confirm(`Leave ${course.name}? You will lose access to its sessions.`)
    if (!confirmed) {
      return
    }

    setCourses(prev =>
      prev.map(item =>
        item.id === courseId
          ? {
              ...item,
              roster: item.roster.filter(id => id !== studentProfile.id),
              sessions: item.sessions.map(session => ({
                ...session,
                attendance: session.attendance.filter(record => record.studentId !== studentProfile.id),
              })),
            }
          : item,
      ),
    )
    alert(`Left ${course.name}.`)
  }

  const handleLogout = () => {
    setUser(null)
    setPage('login')
    setSelectedCourseId(null)
    setSelectedSessionId(null)
    setEmail('')
    setPassword('')
    setName('')
    setRole('student')
    setIsSignup(false)
    setJoinCode('')
    setNewCourseName('')
    setNewCourseDescription('')
    setNewSessionDate('')
    setNewSessionTopic('')
  }

  if (page === 'login') {
    return (
      <div className="login-container">
        <div className="login-box">
          <h1>Class Attendance Tracker</h1>
          <h2>{isSignup ? 'Sign Up' : 'Login'}</h2>

          {isSignup && (
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={event => setName(event.target.value)}
            />
          )}

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={event => setEmail(event.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={event => setPassword(event.target.value)}
          />

          {isSignup && (
            <select value={role} onChange={event => setRole(event.target.value as Role)}>
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
            </select>
          )}

          <button onClick={handleAuth}>{isSignup ? 'Sign Up' : 'Login'}</button>

          <p onClick={() => setIsSignup(prev => !prev)} className="toggle-link">
            {isSignup ? 'Already have an account? Login' : 'Need an account? Sign Up'}
          </p>

          <div className="demo-note">
            <p>Demo teacher · morgan.lee@academy.edu / teach123</p>
            <p>Demo student · jordan.blake@student.edu / student123</p>
          </div>
        </div>
      </div>
    )
  }

  if (page === 'teacher-dashboard' && user?.role === 'teacher') {
    return (
      <div className="saas-shell">
        <header className="top-nav">
          <div className="top-nav-inner">
            <span className="brand">Atlas Attendance</span>
            <div className="nav-actions">
              <span className="nav-pill">Educator Studio</span>
              <button onClick={handleLogout}>Logout</button>
            </div>
          </div>
        </header>

        <main className="saas-main">
          <aside className="side-panel">
            <div>
              <h2>{user.name}</h2>
              <p className="side-meta">Teacher workspace</p>
            </div>

            <div className="metric-grid">
              <div className="metric-card">
                <span className="metric-label">Active Classes</span>
                <span className="metric-value">{teacherMetrics.totalCourses}</span>
              </div>
              <div className="metric-card">
                <span className="metric-label">Enrolled Students</span>
                <span className="metric-value">{teacherMetrics.totalStudents}</span>
              </div>
              <div className="metric-card">
                <span className="metric-label">Sessions Scheduled</span>
                <span className="metric-value">{teacherMetrics.totalSessions}</span>
              </div>
              <div className="metric-card">
                <span className="metric-label">Attendance Marks</span>
                <span className="metric-value">{teacherMetrics.totalMarks}</span>
              </div>
            </div>

            {upcomingSession ? (
              <div className="upcoming-card">
                <span className="metric-label">Next session</span>
                <strong>{upcomingSession.session.topic || 'Class Session'}</strong>
                <span className="upcoming-meta">
                  {formatDate(upcomingSession.session.sessionDate)} · {upcomingSession.courseName}
                </span>
              </div>
            ) : (
              <div className="upcoming-card">
                <span className="metric-label">Next session</span>
                <strong>No sessions scheduled</strong>
                <span className="upcoming-meta">Create your next session to see it here.</span>
              </div>
            )}
          </aside>

          <div className="main-panel">
            {selectedSession && selectedCourse ? (
              <section className="panel-card">
                <button className="btn-link" onClick={() => setSelectedSessionId(null)}>
                  ← Back to {selectedCourse.name}
                </button>
                <div className="panel-header">
                  <div>
                    <h2>Attendance · {selectedCourse.name}</h2>
                    <p className="panel-subhead">
                      {selectedSession.topic || 'Class Session'} · {formatDate(selectedSession.sessionDate)}
                    </p>
                  </div>
                </div>

                <table className="attendance-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Email</th>
                      <th>Status</th>
                      <th>Marked At</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceRows.map(row => (
                      <tr key={row.studentId}>
                        <td>{row.name}</td>
                        <td>{row.email}</td>
                        <td>
                          <span className={`status-badge ${row.status}`}>
                            {row.status === 'unmarked'
                              ? 'Not marked'
                              : row.status.charAt(0).toUpperCase() + row.status.slice(1)}
                          </span>
                        </td>
                        <td>{row.markedAt ? formatDateTime(row.markedAt) : '—'}</td>
                        <td className="attendance-buttons">
                          <select
                            value={row.status === 'unmarked' ? '' : row.status}
                            onChange={event => {
                              const nextStatus = event.target.value as AttendanceStatus | ''
                              if (!nextStatus) {
                                return
                              }
                              handleMarkAttendance(row.studentId, nextStatus as AttendanceStatus)
                            }}
                          >
                            <option value="" disabled>
                              {row.status === 'unmarked' ? 'Set status' : 'Update status'}
                            </option>
                            <option value="present">Present</option>
                            <option value="absent">Absent</option>
                            <option value="late">Late</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            ) : selectedCourse ? (
              <section className="panel-card">
                <button className="btn-link" onClick={() => setSelectedCourseId(null)}>
                  ← Back to all classes
                </button>

                <div className="panel-header">
                  <div>
                    <h2>{selectedCourse.name}</h2>
                    {selectedCourse.description && (
                      <p className="panel-subhead">{selectedCourse.description}</p>
                    )}
                  </div>
                  <div className="course-code-row">
                    <span className="course-code">{selectedCourse.code}</span>
                    <button
                      type="button"
                      className="btn-secondary btn-small"
                      onClick={() => {
                        setEditCourseName(selectedCourse.name)
                        setEditCourseDescription(selectedCourse.description ?? '')
                        setIsEditingCourse(true)
                      }}
                    >
                      Edit
                    </button>
                  </div>
                </div>

                <div className="course-meta">
                  <span>{selectedCourse.sessions.length} sessions</span>
                  <span>{selectedCourse.roster.length} enrolled</span>
                </div>

                <div className="form-grid">
                  <input
                    type="date"
                    value={newSessionDate}
                    onChange={event => setNewSessionDate(event.target.value)}
                  />
                  <input
                    type="text"
                    value={newSessionTopic}
                    placeholder="Session topic (optional)"
                    onChange={event => setNewSessionTopic(event.target.value)}
                  />
                  <button className="btn-primary" onClick={handleCreateSession}>
                    Publish Session
                  </button>
                </div>

                <div className="session-feed">
                  {selectedCourse.sessions.map(session => {
                    const { day, month } = getDateParts(session.sessionDate)
                    return (
                      <article
                        key={session.id}
                        className={`session-card ${selectedSessionId === session.id ? 'selected' : ''}`}
                        onClick={() => handleSelectSession(session.id)}
                      >
                        <div className="session-header">
                          <div className="session-date-badge">
                            <span className="date-day">{day}</span>
                            <span className="date-month">{month}</span>
                          </div>
                          <div className="session-details">
                            <h4>{session.topic || 'Class Session'}</h4>
                            <p className="session-meta">{formatDate(session.sessionDate)}</p>
                          </div>
                        </div>
                        <div className="session-actions">
                          <span>{session.attendance.length} marks recorded</span>
                        </div>
                      </article>
                    )
                  })}
                </div>

                <button type="button" className="btn-danger delete-course" onClick={handleDeleteCourse}>
                  Delete Class
                </button>
              </section>
            ) : (
              <>
                <section className="panel-card">
                  <div className="panel-header">
                    <div>
                      <h2>Create a Class</h2>
                      <p className="panel-subhead">
                        Generate a class code and share it with learners to let them self-enrol.
                      </p>
                    </div>
                    <span className="pill">Class Codes</span>
                  </div>
                  <div className="form-grid">
                    <input
                      type="text"
                      value={newCourseName}
                      placeholder="Course or cohort name"
                      onChange={event => setNewCourseName(event.target.value)}
                    />
                    <input
                      type="text"
                      value={newCourseDescription}
                      placeholder="Short description (optional)"
                      onChange={event => setNewCourseDescription(event.target.value)}
                    />
                    <button className="btn-primary" onClick={handleAddCourse}>
                      Generate Class
                    </button>
                  </div>
                </section>

                <section className="panel-card">
                  <div className="panel-header">
                    <div>
                      <h2>Your Classes</h2>
                      <p className="panel-subhead">Open a class to manage sessions and rosters.</p>
                    </div>
                  </div>

                  <div className="course-grid">
                    {courses.map(course => (
                      <article key={course.id} className="course-card" onClick={() => handleSelectCourse(course.id)}>
                        <div className="course-head">
                          <div>
                            <h3>{course.name}</h3>
                            {course.description && <p className="course-desc">{course.description}</p>}
                          </div>
                          <span className="course-code">{course.code}</span>
                        </div>
                        <div className="course-meta">
                          <span>{course.sessions.length} sessions</span>
                          <span>{course.roster.length} students</span>
                        </div>
                        <div className="course-actions">
                          <button
                            type="button"
                            className="btn-secondary btn-small"
                            onClick={event => {
                              event.stopPropagation()
                              handleSelectCourse(course.id)
                            }}
                          >
                            Manage
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              </>
            )}
          </div>
        </main>

        {isEditingCourse && selectedCourse && (
          <div className="modal-overlay" role="dialog" aria-modal="true">
            <div className="modal-card">
              <h3>Edit Class</h3>
              <p className="modal-subhead">Update the class name or description.</p>
              <div className="form-grid">
                <input
                  type="text"
                  value={editCourseName}
                  placeholder="Course name"
                  onChange={event => setEditCourseName(event.target.value)}
                />
                <input
                  type="text"
                  value={editCourseDescription}
                  placeholder="Short description (optional)"
                  onChange={event => setEditCourseDescription(event.target.value)}
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    if (selectedCourse) {
                      setEditCourseName(selectedCourse.name)
                      setEditCourseDescription(selectedCourse.description ?? '')
                    }
                    setIsEditingCourse(false)
                  }}
                >
                  Cancel
                </button>
                <button type="button" className="btn-primary" onClick={handleUpdateCourse}>
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  if (page === 'student-dashboard' && user?.role === 'student') {
    return (
      <div className="saas-shell">
        <header className="top-nav">
          <div className="top-nav-inner">
            <span className="brand">Atlas Attendance</span>
            <div className="nav-actions">
              <span className="nav-pill">Learner Workspace</span>
              <button onClick={handleLogout}>Logout</button>
            </div>
          </div>
        </header>

        <main className="saas-main">
          <aside className="side-panel">
            <div>
              <h2>{user.name}</h2>
              <p className="side-meta">Student workspace</p>
            </div>

            <div className="metric-grid">
              <div className="metric-card">
                <span className="metric-label">Joined Classes</span>
                <span className="metric-value">{myCourses.length}</span>
              </div>
              <div className="metric-card">
                <span className="metric-label">Attendance Rate</span>
                <span className="metric-value">
                  {attendanceRate !== null ? `${attendanceRate}%` : '—'}
                </span>
              </div>
              <div className="metric-card">
                <span className="metric-label">Last Check-in</span>
                <span className="metric-value">
                  {lastCheckIn ? formatDate(lastCheckIn.sessionDate) : '—'}
                </span>
              </div>
            </div>

            {upcomingStudentSession ? (
              <div className="upcoming-card">
                <span className="metric-label">Next session</span>
                <strong>{upcomingStudentSession.courseName}</strong>
                <span className="upcoming-meta">{formatDate(upcomingStudentSession.sessionDate)}</span>
              </div>
            ) : (
              <div className="upcoming-card">
                <span className="metric-label">Next session</span>
                <strong>No sessions yet</strong>
                <span className="upcoming-meta">Join a class to see upcoming sessions.</span>
              </div>
            )}
          </aside>

          <div className="main-panel">
            <section className="panel-card join-card">
              <div className="panel-header">
                <div>
                  <h2>Join a class</h2>
                  <p className="panel-subhead">Enter the six-character class code shared by your facilitator.</p>
                </div>
                <span className="pill">Code Required</span>
              </div>
              <div className="join-form">
                <input
                  type="text"
                  value={joinCode}
                  placeholder="e.g. PX4L9F"
                  onChange={event => setJoinCode(event.target.value.toUpperCase())}
                />
                <button className="btn-primary" onClick={handleJoinCourse}>
                  Join Class
                </button>
              </div>
            </section>

            <section className="panel-card">
              <div className="panel-header">
                <div>
                  <h2>My Classes</h2>
                  <p className="panel-subhead">
                    {myCourses.length ? 'Tap a card to review upcoming sessions.' : 'Joined classes will appear here.'}
                  </p>
                </div>
              </div>

              <div className="course-grid">
                {myCourses.length === 0 ? (
                  <div className="empty-state">No classes joined yet.</div>
                ) : (
                  myCourses.map(course => (
                    <article key={course.id} className="course-card">
                      <div className="course-head">
                        <div>
                          <h3>{course.name}</h3>
                          {course.description && <p className="course-desc">{course.description}</p>}
                        </div>
                        <span className="course-code">{course.code}</span>
                      </div>
                      <div className="course-meta">
                        <span>{course.sessions.length} sessions</span>
                        <span>{course.roster.length} classmates</span>
                      </div>
                      <div className="course-actions">
                        <button
                          type="button"
                          className="btn-secondary btn-small"
                          onClick={() => handleLeaveCourse(course.id)}
                        >
                          Leave Class
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>

            <section className="panel-card">
              <div className="panel-header">
                <div>
                  <h2>Attendance History</h2>
                  <p className="panel-subhead">Track how often you are marked present across every class.</p>
                </div>
              </div>

              {myAttendance.length === 0 ? (
                <div className="empty-state">No attendance records yet.</div>
              ) : (
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Course</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Marked At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myAttendance.map((record, index) => (
                      <tr key={`${record.courseName}-${record.sessionDate}-${index}`}>
                        <td>{record.courseName}</td>
                        <td>{formatDate(record.sessionDate)}</td>
                        <td>
                          <span className={`status-badge ${record.status}`}>
                            {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                          </span>
                        </td>
                        <td>{formatDateTime(record.markedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </div>
        </main>
      </div>
    )
  }

  return null
}

export default App
