
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../services/api";
import "../../styles/dashboard.css";

function TeacherDashboard() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Get teacher's assigned courses
        const courseResponse = await api.get(
          "/attendance/my-courses"
        );

        const myCourses = Array.isArray(courseResponse.data)
          ? courseResponse.data
          : courseResponse.data?.courses || [];

        // Get enrolled students for each course
        const courseData = await Promise.all(
          myCourses.map(async (course) => {
            const courseId = course._id || course.id;

            try {
              const studentResponse = await api.get(
                `/attendance/course/${courseId}/students`
              );

              const students = Array.isArray(studentResponse.data)
                ? studentResponse.data
                : studentResponse.data?.students || [];

              return {
                ...course,
                studentCount: students.length,
                students,
              };
            } catch (error) {
              console.error(
                "Failed to load course students:",
                error
              );

              return {
                ...course,
                studentCount: 0,
                students: [],
              };
            }
          })
        );

        setCourses(courseData);

        // Count unique students
        const uniqueStudents = new Set();

        courseData.forEach((course) => {
          course.students.forEach((student) => {
            const studentId =
              student._id ||
              student.id ||
              student.student?._id ||
              student.student?.id;

            if (studentId) {
              uniqueStudents.add(String(studentId));
            }
          });
        });

        setTotalStudents(uniqueStudents.size);
      } catch (error) {
        console.error("Teacher dashboard error:", error);
        setCourses([]);
        setTotalStudents(0);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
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
            <h2>{loading ? "..." : courses.length}</h2>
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
                {loading ? (
                  <tr>
                    <td colSpan="5">Loading courses...</td>
                  </tr>
                ) : courses.length === 0 ? (
                  <tr>
                    <td colSpan="5">
                      No assigned courses found.
                    </td>
                  </tr>
                ) : (
                  courses.map((course) => (
                    <tr key={course._id || course.id}>
                      <td>{course.courseCode}</td>
                      <td>{course.courseName}</td>
                      <td>{course.semester || "N/A"}</td>
                      <td>{course.studentCount}</td>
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
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </main>
  );
}

export default TeacherDashboard;
