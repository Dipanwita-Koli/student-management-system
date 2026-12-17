
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../services/api";
import "../../styles/dashboard.css";

function StudentResults() {
  const navigate = useNavigate();

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/results/my");

        setResults(
          Array.isArray(response.data) ? response.data : []
        );
      } catch (error) {
        console.error("RESULT LOAD ERROR:", error);

        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/");
          return;
        }

        setError(
          error.response?.data?.message ||
          "Failed to load results."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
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
        <h2>Student Panel</h2>

        <nav>
          <Link to="/student/dashboard">Dashboard</Link>
          <Link to="/student/courses">My Courses</Link>
          <Link to="/student/attendance">My Attendance</Link>
          <Link className="active" to="/student/results">
            My Results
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
            <p className="welcome-text">Student Portal</p>
            <h1>My Results</h1>
          </div>

          <div className="profile-circle">S</div>
        </header>

        <section className="table-card">
          <div className="table-toolbar">
            <h2>Academic Results</h2>
          </div>

          {loading ? (
            <div style={{ padding: "30px" }}>
              Loading results...
            </div>
          ) : error ? (
            <div style={{ padding: "30px" }}>
              {error}
            </div>
          ) : results.length === 0 ? (
            <div style={{ padding: "30px" }}>
              No results found.
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Course Code</th>
                    <th>Course Name</th>
                    <th>Semester</th>
                    <th>Marks</th>
                    <th>Grade</th>
                    <th>Grade Point</th>
                    <th>Remarks</th>
                  </tr>
                </thead>

                <tbody>
                  {results.map((result) => (
                    <tr key={result._id}>
                      <td>{result.course?.courseCode || "-"}</td>
                      <td>{result.course?.courseName || "-"}</td>
                      <td>{result.semester || "-"}</td>
                      <td>{result.marks ?? "-"}</td>
                      <td>
                        <strong>{result.grade || "-"}</strong>
                      </td>
                      <td>{result.gradePoint ?? "-"}</td>
                      <td>{result.remarks || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

export default StudentResults;
