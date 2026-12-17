
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../services/api";
import "../../styles/dashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [students, setStudents] = useState(0);
  const [teachers, setTeachers] = useState(0);
  const [courses, setCourses] = useState(0);
  const [departments, setDepartments] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          studentsRes,
          teachersRes,
          coursesRes,
          departmentsRes,
        ] = await Promise.all([
          api.get("/students"),
          api.get("/teachers"),
          api.get("/courses"),
          api.get("/departments"),
        ]);

        const studentData = Array.isArray(studentsRes.data)
          ? studentsRes.data
          : studentsRes.data?.students || [];

        const teacherData = Array.isArray(teachersRes.data)
          ? teachersRes.data
          : teachersRes.data?.teachers || [];

        const courseData = Array.isArray(coursesRes.data)
          ? coursesRes.data
          : coursesRes.data?.courses || [];

        const departmentData = Array.isArray(
          departmentsRes.data
        )
          ? departmentsRes.data
          : departmentsRes.data?.departments || [];

        setStudents(studentData.length);
        setTeachers(teacherData.length);
        setCourses(courseData.length);
        setDepartments(departmentData.length);
      } catch (err) {
        console.error("ADMIN DASHBOARD ERROR:", err);

        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/");
          return;
        }

        if (err.response?.status === 403) {
          setError("Admin permission required.");
          return;
        }

        setError(
          err.response?.data?.message ||
            "Failed to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <main className="dashboard-page">
      <aside className="sidebar">
        <div className="sidebar-brand">SM</div>

        <h2>Admin Panel</h2>

        <nav>
          <Link
            className="active"
            to="/admin/dashboard"
          >
            Dashboard
          </Link>

          <Link to="/admin/students">
            Students
          </Link>

          <Link to="/admin/teachers">
            Teachers
          </Link>

          <Link to="/admin/departments">
            Departments
          </Link>

          <Link to="/admin/courses">
            Courses
          </Link>

          <Link to="/admin/enrollments">
            Enrollments
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            style={{
              background: "none",
              border: "none",
              color: "inherit",
              cursor: "pointer",
              width: "100%",
              textAlign: "left",
              padding: "12px 0",
              fontSize: "inherit",
            }}
          >
            Logout
          </button>
        </nav>
      </aside>

      <section className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <p className="welcome-text">
              Welcome back,
            </p>

            <h1>Administrator Dashboard</h1>
          </div>

          <div className="profile-circle">
            A
          </div>
        </header>

        {error && (
          <div
            style={{
              padding: "15px",
              marginBottom: "20px",
              borderRadius: "8px",
              background: "#fee2e2",
              color: "#991b1b",
            }}
          >
            {error}
          </div>
        )}

        <div className="stats-grid">
          <article className="stat-card">
            <p>Total Students</p>
            <h2>
              {loading ? "..." : students}
            </h2>
          </article>

          <article className="stat-card">
            <p>Total Teachers</p>
            <h2>
              {loading ? "..." : teachers}
            </h2>
          </article>

          <article className="stat-card">
            <p>Total Courses</p>
            <h2>
              {loading ? "..." : courses}
            </h2>
          </article>

          <article className="stat-card">
            <p>Total Departments</p>
            <h2>
              {loading ? "..." : departments}
            </h2>
          </article>
        </div>

        <section className="dashboard-section">
          <h2>Quick Actions</h2>

          <div className="action-grid">
            <button
              type="button"
              onClick={() =>
                navigate("/admin/students")
              }
            >
              Add Student
            </button>

            <button
              type="button"
              onClick={() =>
                navigate("/admin/teachers")
              }
            >
              Add Teacher
            </button>

            <button
              type="button"
              onClick={() =>
                navigate("/admin/courses")
              }
            >
              Add Course
            </button>

            <button
              type="button"
              onClick={() =>
                navigate("/admin/departments")
              }
            >
              Manage Departments
            </button>
          </div>
        </section>
      </section>
    </main>
  );
}

export default AdminDashboard;
