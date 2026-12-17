import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../../styles/dashboard.css";
import api from "../../services/api";

function StudentAttendance() {
  const navigate = useNavigate();

  const [attendances, setAttendances] = useState([]);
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
  // FETCH MY ATTENDANCE
  // =========================
  const fetchMyAttendance = async () => {
    try {
      setLoading(true);

      const response = await api.get(
        "/attendance/my"
      );

      console.log(
        "My Attendance:",
        response.data
      );

      setAttendances(response.data);

    } catch (error) {
      console.error(
        "My Attendance API error:",
        error
      );

      if (error.response?.status === 401) {
        alert("Session expired. Please login again.");
        handleLogout();
        return;
      }

      alert(
        error.response?.data?.message ||
          "Failed to load attendance"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyAttendance();
  }, []);

  // =========================
  // FORMAT DATE
  // =========================
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString();
  };

  return (
    <main className="dashboard-page">

      {/* SIDEBAR */}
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

          <Link to="/student/courses">
            My Courses
          </Link>

          <Link
            className="active"
            to="/student/attendance"
          >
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

      {/* MAIN CONTENT */}
      <section className="dashboard-content">

        <header className="dashboard-header">

          <div>

            <p className="welcome-text">
              Student Portal
            </p>

            <h1>
              My Attendance
            </h1>

          </div>

          <div className="profile-circle">
            S
          </div>

        </header>

        <section className="table-card">

          <div className="table-toolbar">

            <div>

              <h2>
                Attendance Records
              </h2>

              <p className="table-count">
                {attendances.length} record
                {attendances.length !== 1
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
                  <th>Date</th>
                  <th>Status</th>
                  <th>Remarks</th>
                </tr>

              </thead>

              <tbody>

                {loading ? (

                  <tr>
                    <td
                      colSpan="5"
                      className="empty-state"
                    >
                      Loading attendance...
                    </td>
                  </tr>

                ) : attendances.length > 0 ? (

                  attendances.map(
                    (attendance) => (

                      <tr
                        key={attendance._id}
                      >

                        <td>
                          {attendance.course
                            ?.courseCode ||
                            "N/A"}
                        </td>

                        <td>
                          {attendance.course
                            ?.courseName ||
                            "N/A"}
                        </td>

                        <td>
                          {formatDate(
                            attendance.date
                          )}
                        </td>

                        <td>
                          <strong>
                            {attendance.status ||
                              "N/A"}
                          </strong>
                        </td>

                        <td>
                          {attendance.remarks ||
                            "-"}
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
                      No attendance records found.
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

export default StudentAttendance;