
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../../styles/dashboard.css";

function StudentDashboard() {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/students/dashboard");
        setDashboardData(response.data);
      } catch (error) {
        console.error(
          "Student dashboard error:",
          error.response?.data || error.message
        );

        setError(
          error.response?.data?.message ||
          "Failed to load student dashboard"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <section className="dashboard-content">
          <h2>Loading Student Dashboard...</h2>
        </section>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <section className="dashboard-content">
          <h2>Unable to Load Dashboard</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            Try Again
          </button>
        </section>
      </div>
    );
  }

  const student = dashboardData?.student;
  const statistics = dashboardData?.statistics;

  return (
    <main className="dashboard-page">
      <aside className="sidebar">
        <div className="sidebar-brand">SM</div>
        <h2>Student Panel</h2>

        <nav>
          <Link className="active" to="/student/dashboard">
            Dashboard
          </Link>

          <Link to="/student/courses">
            My Courses
          </Link>

          <Link to="/student/attendance">
            Attendance
          </Link>

          <Link to="/student/results">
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
            <p className="welcome-text">
              Welcome back, {student?.name || "Student"}
            </p>
            <h1>Student Dashboard</h1>
          </div>

          <div className="profile-circle">
            {student?.name?.charAt(0)?.toUpperCase() || "S"}
          </div>
        </header>

        <div className="stats-grid">
          <article className="stat-card">
            <p>Enrolled Courses</p>
            <h2>{statistics?.enrolledCourses ?? 0}</h2>
          </article>

          <article className="stat-card">
            <p>Attendance</p>
            <h2>{statistics?.attendancePercentage ?? 0}%</h2>
          </article>

          <article className="stat-card">
            <p>Results Published</p>
            <h2>{statistics?.resultsPublished ?? 0}</h2>
          </article>
        </div>

        <section className="table-card">
          <div className="table-toolbar">
            <h2>My Profile</h2>
          </div>

          <div className="table-wrapper">
            <table>
              <tbody>
                <tr>
                  <th>Name</th>
                  <td>{student?.name || "N/A"}</td>
                </tr>

                <tr>
                  <th>Student ID</th>
                  <td>{student?.studentId || "N/A"}</td>
                </tr>

                <tr>
                  <th>Email</th>
                  <td>{student?.email || "N/A"}</td>
                </tr>

                <tr>
                  <th>Department</th>
                  <td>
                    {student?.department?.name || "N/A"}
                  </td>
                </tr>

                <tr>
                  <th>Semester</th>
                  <td>{student?.semester || "N/A"}</td>
                </tr>

                <tr>
                  <th>Session</th>
                  <td>{student?.session || "N/A"}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </main>
  );
}

export default StudentDashboard;
