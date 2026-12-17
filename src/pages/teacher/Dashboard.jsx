
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../services/api";
import "../../styles/dashboard.css";

const assignedCourses = [
  {
    code: "CSE-323",
    title: "Web Programming Lab",
    semester: "7th",
    students: 32,
  },
  {
    code: "CSE-321",
    title: "Database Management Systems",
    semester: "7th",
    students: 35,
  },
];

function TeacherDashboard() {
  const navigate = useNavigate();

  const [totalStudents, setTotalStudents] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await api.get("/students");

        const students = Array.isArray(response.data)
          ? response.data
          : response.data?.students || [];

        setTotalStudents(students.length);
      } catch (error) {
        console.error("Failed to load students:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <main className="dashboard-page">
      <aside className="sidebar">
        <div className="sidebar-brand">SM</div>
        <h2>Teacher Panel</h2>

        <nav>
          <Link className="active" to="/teacher/dashboard">
            Dashboard
          </Link>

          <Link to="/teacher/attendance">
            Attendance
          </Link>

          <Link to="/teacher/results">
            Results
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
            <p className="welcome-text">Welcome back,</p>
            <h1>Teacher Dashboard</h1>
          </div>

          <div className="profile-circle">T</div>
        </header>

        <div className="stats-grid teacher-stats">
          <article className="stat-card">
            <p>Assigned Courses</p>
            <h2>{assignedCourses.length}</h2>
          </article>

          <article className="stat-card">
            <p>Total Students</p>
            <h2>{loading ? "..." : totalStudents}</h2>
          </article>

          <article className="stat-card">
            <p>Pending Results</p>
            <h2>0</h2>
          </article>
        </div>

        <section className="table-card teacher-course-card">
          <div className="table-toolbar">
            <h2>My Assigned Courses</h2>

            <button
              onClick={() => navigate("/teacher/attendance")}
            >
              Manage Attendance
            </button>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Course Code</th>
                  <th>Course Title</th>
                  <th>Semester</th>
                  <th>Enrolled Students</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {assignedCourses.map((course) => (
                  <tr key={course.code}>
                    <td>{course.code}</td>
                    <td>{course.title}</td>
                    <td>{course.semester}</td>
                    <td>{course.students}</td>
                    <td className="table-actions">
                      <button
                        onClick={() =>
                          navigate("/teacher/attendance")
                        }
                      >
                        View Students
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </main>
  );
}

export default TeacherDashboard;
