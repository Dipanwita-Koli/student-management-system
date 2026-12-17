import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../../styles/dashboard.css";
import api from "../../services/api";

function StudentCourses() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  // =========================
  // LOGOUT
  // =========================
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/");
  };

  // =========================
  // FETCH MY COURSES
  // =========================
  const fetchMyCourses = async () => {
    try {
      setLoading(true);

      const response = await api.get(
        "/enrollments/my"
      );

      console.log(
        "My Courses:",
        response.data
      );

      setCourses(response.data);
    } catch (error) {
      console.error(
        "My Courses API error:",
        error
      );

      if (error.response?.status === 401) {
        alert("Session expired. Please login again.");
        handleLogout();
        return;
      }

      alert(
        error.response?.data?.message ||
          "Failed to load courses"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyCourses();
  }, []);

  return (
    <main className="dashboard-page">

      {/* =========================
          SIDEBAR
      ========================= */}
      <aside className="sidebar">

        <div className="sidebar-brand">
          SM
        </div>

        <h2>
          Student Panel
        </h2>

        <nav>

          <Link to="/student/dashboard">
            Dashboard
          </Link>

          <Link
            className="active"
            to="/student/courses"
          >
            My Courses
          </Link>

          <Link to="/student/attendance">
            My Attendance
          </Link>

          <Link to="/student/results">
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

      {/* =========================
          MAIN CONTENT
      ========================= */}
      <section className="dashboard-content">

        <header className="dashboard-header">

          <div>

            <p className="welcome-text">
              Student Portal
            </p>

            <h1>
              My Courses
            </h1>

          </div>

          <div className="profile-circle">
            S
          </div>

        </header>

        {/* =========================
            COURSES TABLE
        ========================= */}
        <section className="table-card">

          <div className="table-toolbar">

            <div>

              <h2>
                Enrolled Courses
              </h2>

              <p className="table-count">
                {courses.length} course
                {courses.length !== 1
                  ? "s"
                  : ""}{" "}
                found
              </p>

            </div>

          </div>

          <div className="table-wrapper">

            <table>

              <thead>

                <tr>
                  <th>Course Code</th>
                  <th>Course Name</th>
                  <th>Credit</th>
                  <th>Semester</th>
                  <th>Status</th>
                </tr>

              </thead>

              <tbody>

                {loading ? (

                  <tr>

                    <td
                      colSpan="5"
                      className="empty-state"
                    >
                      Loading courses...
                    </td>

                  </tr>

                ) : courses.length > 0 ? (

                  courses.map(
                    (enrollment) => (

                      <tr
                        key={enrollment._id}
                      >

                        <td>
                          {enrollment.course
                            ?.courseCode ||
                            "N/A"}
                        </td>

                        <td>
                          {enrollment.course
                            ?.courseName ||
                            "N/A"}
                        </td>

                        <td>
                          {enrollment.course
                            ?.credit ??
                            "N/A"}
                        </td>

                        <td>
                          {enrollment.semester ||
                            enrollment.course
                              ?.semester ||
                            "N/A"}
                        </td>

                        <td>
                          <strong>
                            {enrollment.status ||
                              "active"}
                          </strong>
                        </td>

                      </tr>

                    )
                  )

                ) : (

                  <tr>

                    <td
                      colSpan="5"
                      className="empty-state"
                    >
                      No enrolled courses found.
                    </td>

                  </tr>

                )}

              </tbody>

            </table>

          </div>

        </section>

      </section>

    </main>
  );
}

export default StudentCourses;