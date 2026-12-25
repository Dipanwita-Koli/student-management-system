
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../../styles/dashboard.css";
import api from "../../services/api";

const today = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getArray = (data, key) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  return [];
};

const getDateKey = (date) => {
  if (!date) return "";
  return new Date(date).toISOString().slice(0, 10);
};

const getStudentId = (record) => {
  return typeof record.student === "object"
    ? record.student?._id
    : record.student;
};

function Attendance() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [students, setStudents] = useState([]);
  const [attendances, setAttendances] = useState([]);

  const [date, setDate] = useState(today());
  const [statuses, setStatuses] = useState({});
  const [remarks, setRemarks] = useState({});

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editingAttendance, setEditingAttendance] = useState(null);
  const [editData, setEditData] = useState({
    status: "present",
    remarks: "",
  });

  // Load assigned courses
  const fetchCourses = async () => {
    try {
      setLoading(true);

      const response = await api.get("/attendance/my-courses");
      const courseList = getArray(response.data, "courses");

      setCourses(courseList);

      if (courseList.length > 0) {
        setSelectedCourse(courseList[0]._id);
      }
    } catch (error) {
      console.error("Course loading error:", error);

      alert(
        error.response?.data?.message ||
        "Failed to load assigned courses"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // Load selected course students and attendance
  const fetchCourseData = async () => {
    if (!selectedCourse) {
      setStudents([]);
      setAttendances([]);
      setStatuses({});
      setRemarks({});
      return;
    }

    try {
      setLoading(true);

      const [studentResponse, attendanceResponse] =
        await Promise.all([
          api.get(
            `/attendance/course/${selectedCourse}/students`
          ),
          api.get("/attendance", {
            params: { course: selectedCourse },
          }),
        ]);

      const studentList = getArray(
        studentResponse.data,
        "students"
      );

      const attendanceList = getArray(
        attendanceResponse.data,
        "attendances"
      );

      const dailyRecords = attendanceList.filter(
        (item) => getDateKey(item.date) === date
      );

      setStudents(studentList);
      setAttendances(dailyRecords);

      const savedStatuses = {};
      const savedRemarks = {};

      dailyRecords.forEach((record) => {
        const studentId = getStudentId(record);

        if (studentId) {
          savedStatuses[studentId] = record.status;
          savedRemarks[studentId] = record.remarks || "";
        }
      });

      setStatuses(savedStatuses);
      setRemarks(savedRemarks);
    } catch (error) {
      console.error("Attendance loading error:", error);

      setStudents([]);
      setAttendances([]);

      alert(
        error.response?.data?.message ||
        "Failed to load course attendance"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseData();
  }, [selectedCourse, date]);

  // Find attendance for one student
  const getAttendanceForStudent = (studentId) => {
    return attendances.find(
      (item) =>
        String(getStudentId(item)) === String(studentId)
    );
  };

  // Students without saved attendance
  const unmarkedStudents = useMemo(() => {
    return students.filter(
      (student) =>
        !attendances.some(
          (record) =>
            String(getStudentId(record)) === String(student._id)
        )
    );
  }, [students, attendances]);

  // Search students
  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return students;

    return students.filter((student) =>
      `${student.name || ""} ${student.studentId || ""} ${
        student.email || ""
      }`
        .toLowerCase()
        .includes(query)
    );
  }, [students, search]);

  // Change status
  const handleStatusChange = (studentId, value) => {
    setStatuses((current) => ({
      ...current,
      [studentId]: value,
    }));
  };

  // Change remarks
  const handleRemarksChange = (studentId, value) => {
    setRemarks((current) => ({
      ...current,
      [studentId]: value,
    }));
  };

  // Save attendance for new students only
  const handleSaveAttendance = async () => {
    if (!selectedCourse || !date) {
      alert("Please select a course and date.");
      return;
    }

    if (unmarkedStudents.length === 0) {
      alert("All students already have attendance records.");
      return;
    }

    const allMarked = unmarkedStudents.every(
      (student) => statuses[student._id]
    );

    if (!allMarked) {
      alert(
        "Please select Present or Absent for every new student."
      );
      return;
    }

    const records = unmarkedStudents.map((student) => ({
      student: student._id,
      status: statuses[student._id],
      remarks: remarks[student._id] || "",
    }));

    try {
      setSaving(true);

      await api.post("/attendance/bulk", {
        course: selectedCourse,
        date,
        records,
      });

      alert("Attendance saved successfully!");

      await fetchCourseData();
    } catch (error) {
      console.error("Attendance save error:", error);

      alert(
        error.response?.data?.message ||
        "Failed to save attendance"
      );

      await fetchCourseData();
    } finally {
      setSaving(false);
    }
  };

  // Open edit form
  const openEditForm = (attendance) => {
    setEditingAttendance(attendance);

    setEditData({
      status: attendance.status || "present",
      remarks: attendance.remarks || "",
    });
  };

  // Update attendance
  const handleUpdateAttendance = async (event) => {
    event.preventDefault();

    try {
      await api.put(
        `/attendance/${editingAttendance._id}`,
        editData
      );

      alert("Attendance updated successfully!");

      setEditingAttendance(null);
      await fetchCourseData();
    } catch (error) {
      console.error("Attendance update error:", error);

      alert(
        error.response?.data?.message ||
        "Failed to update attendance"
      );
    }
  };

  // Delete attendance
  const handleDeleteAttendance = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this attendance record?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/attendance/${id}`);

      alert("Attendance deleted successfully!");

      await fetchCourseData();
    } catch (error) {
      console.error("Attendance delete error:", error);

      alert(
        error.response?.data?.message ||
        "Failed to delete attendance"
      );
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const alreadySaved = attendances.length > 0;

  const presentCount = attendances.filter(
    (item) => item.status === "present"
  ).length;

  const absentCount = attendances.filter(
    (item) => item.status === "absent"
  ).length;

  const allNewStudentsMarked =
    unmarkedStudents.length > 0 &&
    unmarkedStudents.every(
      (student) => statuses[student._id]
    );

  return (
    <main className="dashboard-page">
      <aside className="sidebar">
        <div className="sidebar-brand">SM</div>

        <h2>Teacher Panel</h2>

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

      <section className="dashboard-content">
        <header className="page-title">
          <div>
            <p className="welcome-text">
              Teacher Portal
            </p>

            <h1>Attendance Management</h1>
          </div>
        </header>

        {/* Course and date */}
        <section className="table-card">
          <div className="table-toolbar">
            <div>
              <h2>Select Course & Date</h2>

              <p className="table-count">
                Select one of your assigned courses.
              </p>
            </div>
          </div>

          <div className="form-grid">
            <label>
              Course

              <select
                value={selectedCourse}
                onChange={(event) =>
                  setSelectedCourse(event.target.value)
                }
                disabled={courses.length === 0}
              >
                <option value="">
                  Select Course
                </option>

                {courses.map((course) => (
                  <option
                    key={course._id}
                    value={course._id}
                  >
                    {course.courseCode} - {course.courseName}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Attendance Date

              <input
                type="date"
                value={date}
                onChange={(event) =>
                  setDate(event.target.value)
                }
              />
            </label>
          </div>
        </section>

        {/* Summary */}
        {alreadySaved && (
          <section className="table-card">
            <h2>Attendance Summary</h2>

            <p>
              Total: {attendances.length} |
              Present: {presentCount} |
              Absent: {absentCount}
            </p>
          </section>
        )}

        {/* Student table */}
        <section className="table-card">
          <div className="table-toolbar">
            <div>
              <h2>Enrolled Students</h2>

              <p className="table-count">
                {filteredStudents.length} students shown
              </p>
            </div>

            <input
              type="search"
              placeholder="Search student..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>

          {alreadySaved && (
            <p className="table-count">
              Existing attendance is saved. You can edit or delete
              existing records and save attendance for new students.
            </p>
          )}

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Student Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Remarks</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="empty-state">
                      Loading attendance...
                    </td>
                  </tr>
                ) : !selectedCourse ? (
                  <tr>
                    <td colSpan="6" className="empty-state">
                      No assigned course available.
                    </td>
                  </tr>
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty-state">
                      No enrolled students found.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => {
                    const record =
                      getAttendanceForStudent(student._id);

                    return (
                      <tr key={student._id}>
                        <td>
                          {student.studentId || "N/A"}
                        </td>

                        <td>
                          {student.name || "N/A"}
                        </td>

                        <td>
                          {student.email || "N/A"}
                        </td>

                        <td>
                          {record ? (
                            record.status
                          ) : (
                            <select
                              value={statuses[student._id] || ""}
                              onChange={(event) =>
                                handleStatusChange(
                                  student._id,
                                  event.target.value
                                )
                              }
                            >
                              <option value="">
                                Select Status
                              </option>

                              <option value="present">
                                Present
                              </option>

                              <option value="absent">
                                Absent
                              </option>
                            </select>
                          )}
                        </td>

                        <td>
                          {record ? (
                            record.remarks || "-"
                          ) : (
                            <input
                              type="text"
                              placeholder="Optional"
                              value={remarks[student._id] || ""}
                              onChange={(event) =>
                                handleRemarksChange(
                                  student._id,
                                  event.target.value
                                )
                              }
                            />
                          )}
                        </td>

                        <td className="table-actions">
                          {record ? (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  openEditForm(record)
                                }
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                className="delete-button"
                                onClick={() =>
                                  handleDeleteAttendance(record._id)
                                }
                              >
                                Delete
                              </button>
                            </>
                          ) : (
                            <span>Not saved</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {!loading && unmarkedStudents.length > 0 && (
            <div className="form-actions">
              <button
                type="button"
                onClick={handleSaveAttendance}
                disabled={!allNewStudentsMarked || saving}
              >
                {saving
                  ? "Saving..."
                  : `Save Attendance (${unmarkedStudents.length} new)`}
              </button>
            </div>
          )}
        </section>

        {/* Edit modal */}
        {editingAttendance && (
          <div className="modal-overlay">
            <section className="student-form-card">
              <div className="form-header">
                <div>
                  <p className="welcome-text">
                    Update record
                  </p>

                  <h2>Edit Attendance</h2>
                </div>

                <button
                  className="close-button"
                  type="button"
                  onClick={() =>
                    setEditingAttendance(null)
                  }
                >
                  ×
                </button>
              </div>

              <form
                className="student-form"
                onSubmit={handleUpdateAttendance}
              >
                <div className="form-grid">
                  <label>
                    Status

                    <select
                      value={editData.status}
                      onChange={(event) =>
                        setEditData((current) => ({
                          ...current,
                          status: event.target.value,
                        }))
                      }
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

                  <label>
                    Remarks

                    <input
                      type="text"
                      value={editData.remarks}
                      onChange={(event) =>
                        setEditData((current) => ({
                          ...current,
                          remarks: event.target.value,
                        }))
                      }
                      placeholder="Optional remarks"
                    />
                  </label>
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="cancel-button"
                    onClick={() =>
                      setEditingAttendance(null)
                    }
                  >
                    Cancel
                  </button>

                  <button type="submit">
                    Update Attendance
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
