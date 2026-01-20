```text
src/
│
├── App.jsx                     # Main Router and Application Structure
├── firebase.js                 # Firebase Configuration (API Keys)
├── main.jsx                    # Application Entry Point
│
├── auth/                       # Authentication Context & Utilities
│   ├── AuthContext.jsx         # Auth Provider and Context
│   ├── ProtectedRoute.jsx      # Route Protection Component
│   └── firebase.js             # Firebase Auth Methods
│
├── components/                 # Reusable UI Components
│   └── layout/                 # Layout Components (Sidebar/Header)
│       ├── AdminLayout.jsx     # Layout for Admin Pages
│       ├── InstructorLayout.jsx# Layout for Instructor Pages
│       └── StudentLayout.jsx   # Layout for Student Pages
│
├── pages/                      # Application Pages
│   │
│   ├── admin/                  # ADMIN PAGES
│   │   ├── AddInstructor.jsx   # Form to add new instructors
│   │   ├── AdminDashboard.jsx  # Main Admin Statistics & Controls
│   │   ├── ApproveCourses.jsx  # Admin Course Approval Interface
│   │   ├── AssignCourse.jsx    # Assign Courses to Students/Instructors
│   │   ├── CertificateConfig.jsx# Certificate settings and configuration
│   │   └── ProfileManagement.jsx# Admin Profile Management
│   │
│   ├── auth/                   # AUTH PAGES
│   │   ├── ForgotPassword.jsx  # Password Recovery
│   │   ├── Login.jsx           # Login Page
│   │   └── StudentRegister.jsx # Student Registration Form
│   │
│   ├── instructor/             # INSTRUCTOR PAGES
│   │   ├── AddCourse.jsx       # Course Creation Interface
│   │   ├── CourseList.jsx      # List of Instructor's Courses
│   │   ├── ExamBuilder.jsx     # Tool to create exams
│   │   ├── InstructorDashboard.jsx # Instructor Statistics & Quick Actions
│   │   └── InstructorSettings.jsx # Instructor Account Settings
│   │
│   └── student/                # STUDENT PAGES
│       ├── CoursePlayer.jsx    # Video Player and Course Content Viewer
│       ├── ExamRunner.jsx      # Interface for taking exams
│       ├── MyCertificates.jsx  # View and Download Certificates
│       ├── StudentCourses.jsx  # Registry of Enrolled Courses
│       └── StudentDashboard.jsx# Student Progress & Stats
│
└── styles/                     # GLOBAL STYLES
    ├── Auth.css                # Authentication Page Styles
    ├── Dashboard.css           # General Dashboard Layout & Theme
    ├── Student.css             # Specific Styles for Student Pages
    ├── StudentGrid.css         # Grid Layouts for Student Views
    └── variables.css           # Global CSS Variables (Colors, Fonts)
```
