import { Navigate, Route, Routes } from "react-router-dom";

// Authentication
import Login from "../pages/auth/Login";

// ==================== ADMIN PAGES ====================
import AdminDashboard from "../pages/admin/Dashboard";
import Students from "../pages/admin/Students";
import Teachers from "../pages/admin/Teachers";
import Departments from "../pages/admin/Departments";
import Courses from "../pages/admin/Courses";
import Enrollments from "../pages/admin/Enrollments";

// ==================== TEACHER PAGES ====================
import TeacherDashboard from "../pages/teacher/Dashboard";
import Attendance from "../pages/teacher/Attendance";
import Results from "../pages/teacher/Results";

// ==================== STUDENT PAGES ====================
import StudentDashboard from "../pages/student/Dashboard";
import StudentCourses from "../pages/student/Courses";
import StudentAttendance from "../pages/student/Attendance";
import StudentResults from "../pages/student/Results";

function AppRoutes() {
  return (
    <Routes>
      {/* ==================== LOGIN ==================== */}

      <Route
        path="/"
        element={<Login />}
      />

      {/* ==================== ADMIN ROUTES ==================== */}

      <Route
        path="/admin/dashboard"
        element={<AdminDashboard />}
      />

      <Route
        path="/admin/students"
        element={<Students />}
      />

      <Route
        path="/admin/teachers"
        element={<Teachers />}
      />

      <Route
        path="/admin/departments"
        element={<Departments />}
      />

      <Route
        path="/admin/courses"
        element={<Courses />}
      />

      <Route
        path="/admin/enrollments"
        element={<Enrollments />}
      />

      {/* ==================== TEACHER ROUTES ==================== */}

      <Route
        path="/teacher/dashboard"
        element={<TeacherDashboard />}
      />

      <Route
        path="/teacher/attendance"
        element={<Attendance />}
      />

      <Route
        path="/teacher/results"
        element={<Results />}
      />

      {/* ==================== STUDENT ROUTES ==================== */}

      <Route
        path="/student/dashboard"
        element={<StudentDashboard />}
      />

      <Route
        path="/student/courses"
        element={<StudentCourses />}
      />

      <Route
        path="/student/attendance"
        element={<StudentAttendance />}
      />

      <Route
        path="/student/results"
        element={<StudentResults />}
      />

      {/* ==================== UNKNOWN ROUTE ==================== */}

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default AppRoutes;