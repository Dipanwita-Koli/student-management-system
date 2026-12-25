import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../../styles/dashboard.css";
import api from "../../services/api";

const emptyForm = {
  student: "",
  course: "",
  date: "",
  status: "present",
  remarks: "",
};

function Attendance() {
  const navigate = useNavigate();

  const [attendances, setAttendances] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingAttendance, setEditingAttendance] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);

  // =========================
  // FETCH DATA
  // =========================
  const fetchData = async () => {
    try {
      setLoading(true);

      const [
        attendanceResponse,
        studentsResponse,
        coursesResponse,
      ] = await Promise.all([
        api.get("/attendance"),
        api.get("/students"),
        api.get("/courses"),
      ]);

      setAttendances(
        Array.isArray(attendanceResponse.data)
          ? attendanceResponse.data
          : attendanceResponse.data.attendances || []
      );

      setStudents(
        Array.isArray(studentsResponse.data)
          ? studentsResponse.data
          : studentsResponse.data.students || []
      );

      setCourses(
        Array.isArray(coursesResponse.data)
          ? coursesResponse.data
          : coursesResponse.data.courses || []
      );
    } catch (error) {
      console.error(
        "Attendance API error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to load attendance data"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // =========================
  // SEARCH
  // =========================
  const filteredAttendances = useMemo(() => {
    const query = search
      .trim()
      .toLowerCase();

    if (!query) {
      return attendances;
    }

    return attendances.filter((attendance) => {
      const studentText =
        typeof attendance.student === "object"
          ? `
              ${attendance.student?.studentId || ""}
              ${attendance.student?.name || ""}
              ${attendance.student?.email || ""}
            `
          : "";

      const courseText =
        typeof attendance.course === "object"
          ? `
              ${attendance.course?.courseCode || ""}
              ${attendance.course?.courseName || ""}
            `
          : "";

      return `
        ${studentText}
        ${courseText}
        ${attendance.status || ""}
        ${attendance.remarks || ""}
      `
        .toLowerCase()
        .includes(query);
    });
  }, [attendances, search]);

  // =========================
  // ADD FORM
  // =========================
  const openAddForm = () => {
    setEditingAttendance(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  // =========================
  // EDIT FORM
  // =========================
  const openEditForm = (attendance) => {
    setEditingAttendance(attendance);

    const formattedDate = attendance.date
      ? new Date(attendance.date)
          .toISOString()
          .split("T")[0]
      : "";

    setFormData({
      student:
        typeof attendance.student === "object"
          ? attendance.student?._id || ""
          : attendance.student || "",

      course:
        typeof attendance.course === "object"
          ? attendance.course?._id || ""
          : attendance.course || "",

      date: formattedDate,
      status: attendance.status || "present",
      remarks: attendance.remarks || "",
    });

    setShowForm(true);
  };

  // =========================
  // CLOSE FORM
  // =========================
  const closeForm = () => {
    setShowForm(false);
    setEditingAttendance(null);
    setFormData(emptyForm);
  };

  // =========================
  // INPUT CHANGE
  // =========================
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  // =========================
  // CREATE / UPDATE
  // =========================
  const handleSubmit = async (event) => {
    event.preventDefault();

    const attendanceData = {
      student: formData.student,
      course: formData.course,
      date: formData.date,
      status: formData.status,
      remarks: formData.remarks,
    };

    try {
      if (editingAttendance) {
        await api.put(
          `/attendance/${editingAttendance._id}`,
          attendanceData
        );

        alert("Attendance updated successfully");
      } else {
        await api.post(
          "/attendance",
          attendanceData
        );

        alert("Attendance created successfully");
      }

      closeForm();
      fetchData();
    } catch (error) {
      console.error(
        "Attendance save error:",
        error
      );

      alert(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to save attendance"
      );
    }
  };

  // =========================
  // DELETE
  // =========================
  const deleteAttendance = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this attendance record?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/attendance/${id}`);

      alert(
        "Attendance deleted successfully"
      );

      fetchData();
    } catch (error) {
      console.error(
        "Attendance delete error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to delete attendance"
      );
    }
  };

  // =========================
  // DATE FORMAT
  // =========================
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(
      date
    ).toLocaleDateString();
  };

  // =========================
  // LOGOUT
  // =========================
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/");
  };

  return (
    <main className="dashboard-page">

      {/* ========================= */}
      {/* TEACHER SIDEBAR */}
      {/* ========================= */}

      <aside className="sidebar">

        <div className="sidebar-brand">
          SM
        </div>

        <h2>
          Teacher Panel
        </h2>

        <nav>

          <Link to="/teacher/dashboard">
            Dashboard
          </Link>

          <Link
            className="active"
            to="/teacher/attendance"
          >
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

      {/* ========================= */}
      {/* MAIN CONTENT */}
      {/* ========================= */}

      <section className="dashboard-content">

        <header className="page-title">

          <div>

            <p className="welcome-text">
              Teacher Portal
            </p>

            <h1>
              Attendance Management
            </h1>

          </div>

          <button onClick={openAddForm}>
            + Add Attendance
          </button>

        </header>

        {/* ========================= */}
        {/* TABLE */}
        {/* ========================= */}

        <section className="table-card">

          <div className="table-toolbar">

            <div>

              <h2>
                Attendance Records
              </h2>

              <p className="table-count">

                {filteredAttendances.length}{" "}
                record
                {filteredAttendances.length !== 1
                  ? "s"
                  : ""}{" "}
                shown

              </p>

            </div>

            <input
              type="search"
              placeholder="Search student or course..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

          </div>

          <div className="table-wrapper">

            <table>

              <thead>

                <tr>
                  <th>Student ID</th>
                  <th>Student Name</th>
                  <th>Course</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Remarks</th>
                  <th>Actions</th>
                </tr>

              </thead>

              <tbody>

                {loading ? (

                  <tr>
                    <td
                      colSpan="7"
                      className="empty-state"
                    >
                      Loading attendance...
                    </td>
                  </tr>

                ) : filteredAttendances.length > 0 ? (

                  filteredAttendances.map(
                    (attendance) => (

                      <tr
                        key={attendance._id}
                      >

                        <td>
                          {typeof attendance.student ===
                          "object"
                            ? attendance.student
                                ?.studentId || "N/A"
                            : "N/A"}
                        </td>

                        <td>
                          {typeof attendance.student ===
                          "object"
                            ? attendance.student
                                ?.name || "N/A"
                            : "N/A"}
                        </td>

                        <td>
                          {typeof attendance.course ===
                          "object"
                            ? `${attendance.course?.courseCode || ""} - ${attendance.course?.courseName || ""}`
                            : "N/A"}
                        </td>

                        <td>
                          {formatDate(
                            attendance.date
                          )}
                        </td>

                        <td>
                          {attendance.status}
                        </td>

                        <td>
                          {attendance.remarks ||
                            "-"}
                        </td>

                        <td className="table-actions">

                          <button
                            onClick={() =>
                              openEditForm(
                                attendance
                              )
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="delete-button"
                            onClick={() =>
                              deleteAttendance(
                                attendance._id
                              )
                            }
                          >
                            Delete
                          </button>

                        </td>

                      </tr>

                    )
                  )

                ) : (

                  <tr>

                    <td
                      colSpan="7"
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

        {/* ========================= */}
        {/* ADD / EDIT MODAL */}
        {/* ========================= */}

        {showForm && (

          <div className="modal-overlay">

            <section className="student-form-card">

              <div className="form-header">

                <div>

                  <p className="welcome-text">

                    {editingAttendance
                      ? "Update record"
                      : "New record"}

                  </p>

                  <h2>

                    {editingAttendance
                      ? "Edit Attendance"
                      : "Add Attendance"}

                  </h2>

                </div>

                <button
                  className="close-button"
                  type="button"
                  onClick={closeForm}
                >
                  ×
                </button>

              </div>

              <form
                className="student-form"
                onSubmit={handleSubmit}
              >

                <div className="form-grid">

                  {/* STUDENT */}

                  <label>

                    Student

                    <select
                      name="student"
                      value={formData.student}
                      onChange={handleChange}
                      required
                    >

                      <option value="">
                        Select Student
                      </option>

                      {students.map(
                        (student) => (

                          <option
                            key={student._id}
                            value={student._id}
                          >

                            {student.name} (
                            {student.studentId}
                            )

                          </option>

                        )
                      )}

                    </select>

                  </label>

                  {/* COURSE */}

                  <label>

                    Course

                    <select
                      name="course"
                      value={formData.course}
                      onChange={handleChange}
                      required
                    >

                      <option value="">
                        Select Course
                      </option>

                      {courses.map(
                        (course) => (

                          <option
                            key={course._id}
                            value={course._id}
                          >

                            {course.courseCode} -{" "}
                            {course.courseName}

                          </option>

                        )
                      )}

                    </select>

                  </label>

                  {/* DATE */}

                  <label>

                    Date

                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      required
                    />

                  </label>

                  {/* STATUS */}

                  <label>

                    Status

                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      required
                    >

                      <option value="present">
                        Present
                      </option>

                      <option value="absent">
                        Absent
                      </option>

                    </select>

                  </label>

                  {/* REMARKS */}

                  <label>

                    Remarks

                    <input
                      type="text"
                      name="remarks"
                      value={formData.remarks}
                      onChange={handleChange}
                      placeholder="Optional remarks"
                    />

                  </label>

                </div>

                <div className="form-actions">

                  <button
                    type="button"
                    className="cancel-button"
                    onClick={closeForm}
                  >
                    Cancel
                  </button>

                  <button type="submit">

                    {editingAttendance
                      ? "Update Attendance"
                      : "Save Attendance"}

                  </button>

                </div>

              </form>

            </section>

          </div>

        )}

      </section>

    </main>
  );
}

export default Attendance;