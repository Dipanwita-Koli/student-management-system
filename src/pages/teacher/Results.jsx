
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../../styles/dashboard.css";

function getGradeInfo(marks) {
  const value = Number(marks);

  if (value >= 80) return { grade: "A+", gradePoint: 4.0 };
  if (value >= 75) return { grade: "A", gradePoint: 3.75 };
  if (value >= 70) return { grade: "A-", gradePoint: 3.5 };
  if (value >= 65) return { grade: "B+", gradePoint: 3.25 };
  if (value >= 60) return { grade: "B", gradePoint: 3.0 };
  if (value >= 55) return { grade: "B-", gradePoint: 2.75 };
  if (value >= 50) return { grade: "C+", gradePoint: 2.5 };
  if (value >= 45) return { grade: "C", gradePoint: 2.25 };
  if (value >= 40) return { grade: "D", gradePoint: 2.0 };

  return { grade: "F", gradePoint: 0.0 };
}

const getArray = (data, key) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  return [];
};

function Results() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [students, setStudents] = useState([]);
  const [results, setResults] = useState([]);
  const [semester, setSemester] = useState("");

  const [marks, setMarks] = useState({});
  const [remarks, setRemarks] = useState({});

  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({
    marks: "",
    remarks: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load only teacher's assigned courses
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        const response = await api.get("/attendance/my-courses");
        const list = getArray(response.data, "courses");

        setCourses(list);

        if (list.length > 0) {
          setSelectedCourse(list[0]._id);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load assigned courses."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  // Load selected course students and results
  useEffect(() => {
    if (!selectedCourse) {
      setStudents([]);
      setResults([]);
      return;
    }

    const fetchCourseData = async () => {
      try {
        setLoading(true);
        setError("");
        setMessage("");

        const [studentResponse, resultResponse, enrollmentResponse] =
          await Promise.all([
            api.get(`/attendance/course/${selectedCourse}/students`),
            api.get("/results", { params: { course: selectedCourse } }),
            api.get("/enrollments"),
          ]);

        const studentList = getArray(studentResponse.data, "students");
        const resultList = getArray(resultResponse.data, "results");
        const enrollmentList = getArray(
          enrollmentResponse.data,
          "enrollments"
        );

        const courseEnrollments = enrollmentList.filter((item) => {
          const courseId = item.course?._id || item.course;
          return (
            String(courseId) === String(selectedCourse) &&
            item.status === "active"
          );
        });

        setStudents(studentList);
        setResults(resultList);

        setSemester(courseEnrollments[0]?.semester || "");

        const initialMarks = {};
        const initialRemarks = {};

        studentList.forEach((student) => {
          const existing = resultList.find((result) => {
            const id = result.student?._id || result.student;
            return String(id) === String(student._id);
          });

          initialMarks[student._id] = existing ? existing.marks : "";
          initialRemarks[student._id] = existing?.remarks || "";
        });

        setMarks(initialMarks);
        setRemarks(initialRemarks);
      } catch (err) {
        console.error("Result loading error:", err);
        setError(
          err.response?.data?.message ||
          "Failed to load course students and results."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCourseData();
  }, [selectedCourse]);

  const handleMarksChange = (studentId, value) => {
    if (value !== "" && (Number(value) < 0 || Number(value) > 100)) {
      return;
    }

    setMarks((current) => ({
      ...current,
      [studentId]: value,
    }));
  };

  const handleRemarksChange = (studentId, value) => {
    setRemarks((current) => ({
      ...current,
      [studentId]: value,
    }));
  };

  // Create new results or update existing ones
  const saveResults = async () => {
    if (!selectedCourse || !semester) {
      setError("Course or semester information is missing.");
      return;
    }

    if (students.length === 0) {
      setError("No enrolled students found.");
      return;
    }

    const incomplete = students.some(
      (student) =>
        marks[student._id] === "" ||
        marks[student._id] === undefined
    );

    if (incomplete) {
      setError("Please enter marks for all students.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      for (const student of students) {
        const studentId = student._id;
        const studentMarks = Number(marks[studentId]);
        const gradeInfo = getGradeInfo(studentMarks);

        const existing = results.find((result) => {
          const id = result.student?._id || result.student;
          return String(id) === String(studentId);
        });

        const payload = {
          marks: studentMarks,
          grade: gradeInfo.grade,
          gradePoint: gradeInfo.gradePoint,
          remarks: remarks[studentId] || "",
        };

        if (existing) {
          await api.put(`/results/${existing._id}`, payload);
        } else {
          await api.post("/results", {
            student: studentId,
            course: selectedCourse,
            semester,
            ...payload,
          });
        }
      }

      setMessage("Results saved successfully!");

      const response = await api.get("/results", {
        params: { course: selectedCourse },
      });

      setResults(getArray(response.data, "results"));
    } catch (err) {
      console.error("Result save error:", err);
      setError(
        err.response?.data?.message || "Failed to save results."
      );
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (result) => {
    setEditingId(result._id);
    setEditData({
      marks: result.marks,
      remarks: result.remarks || "",
    });
  };

  const updateResult = async (event) => {
    event.preventDefault();

    const gradeInfo = getGradeInfo(editData.marks);

    try {
      setSaving(true);

      await api.put(`/results/${editingId}`, {
        marks: Number(editData.marks),
        grade: gradeInfo.grade,
        gradePoint: gradeInfo.gradePoint,
        remarks: editData.remarks,
      });

      setEditingId(null);
      setMessage("Result updated successfully!");

      const response = await api.get("/results", {
        params: { course: selectedCourse },
      });

      setResults(getArray(response.data, "results"));
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update result."
      );
    } finally {
      setSaving(false);
    }
  };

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
          <Link to="/teacher/dashboard">Dashboard</Link>
          <Link to="/teacher/attendance">Attendance</Link>
          <Link className="active" to="/teacher/results">Results</Link>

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
            <p className="welcome-text">Teacher Portal</p>
            <h1>Result Management</h1>
          </div>
          <div className="profile-circle">T</div>
        </header>

        <section className="table-card">
          <div className="table-toolbar">
            <h2>Enter Student Results</h2>
          </div>

          <div style={{ padding: "20px" }}>
            <label>
              Select Assigned Course

              <select
                value={selectedCourse}
                onChange={(event) => setSelectedCourse(event.target.value)}
                style={{ padding: "10px", minWidth: "250px", marginLeft: "10px" }}
              >
                <option value="">Select Course</option>

                {courses.map((course) => (
                  <option key={course._id} value={course._id}>
                    {course.courseCode} - {course.courseName}
                  </option>
                ))}
              </select>
            </label>

            {semester && (
              <p style={{ marginTop: "12px" }}>
                Semester: {semester}
              </p>
            )}
          </div>

          {loading ? (
            <p style={{ padding: "20px" }}>Loading...</p>
          ) : error ? (
            <p style={{ padding: "20px", color: "red" }}>{error}</p>
          ) : !selectedCourse ? (
            <p style={{ padding: "20px" }}>No assigned course found.</p>
          ) : students.length === 0 ? (
            <p style={{ padding: "20px" }}>No enrolled students found.</p>
          ) : (
            <>
              {message && (
                <p style={{ padding: "10px 20px", color: "green" }}>
                  {message}
                </p>
              )}

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Student ID</th>
                      <th>Student Name</th>
                      <th>Marks</th>
                      <th>Grade</th>
                      <th>Grade Point</th>
                      <th>Remarks</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {students.map((student) => {
                      const existing = results.find((result) => {
                        const id = result.student?._id || result.student;
                        return String(id) === String(student._id);
                      });

                      const info =
                        marks[student._id] !== "" &&
                        marks[student._id] !== undefined
                          ? getGradeInfo(marks[student._id])
                          : null;

                      return (
                        <tr key={student._id}>
                          <td>{student.studentId || "-"}</td>
                          <td>{student.name || "-"}</td>

                          <td>
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={marks[student._id] ?? ""}
                              onChange={(event) =>
                                handleMarksChange(student._id, event.target.value)
                              }
                              style={{ width: "80px" }}
                              disabled={!!existing}
                            />
                          </td>

                          <td>{info?.grade || "-"}</td>
                          <td>{info?.gradePoint ?? "-"}</td>

                          <td>
                            <input
                              type="text"
                              value={remarks[student._id] || ""}
                              onChange={(event) =>
                                handleRemarksChange(student._id, event.target.value)
                              }
                              placeholder="Optional"
                              disabled={!!existing}
                            />
                          </td>

                          <td className="table-actions">
                            {existing ? (
                              <button
                                type="button"
                                onClick={() => openEdit(existing)}
                              >
                                Edit
                              </button>
                            ) : (
                              <span>New</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="form-actions" style={{ padding: "20px" }}>
                <button onClick={saveResults} disabled={saving}>
                  {saving ? "Saving..." : "Save Results"}
                </button>
              </div>
            </>
          )}
        </section>

        {editingId && (
          <div className="modal-overlay">
            <section className="student-form-card">
              <div className="form-header">
                <h2>Edit Student Result</h2>

                <button
                  type="button"
                  className="close-button"
                  onClick={() => setEditingId(null)}
                >
                  ×
                </button>
              </div>

              <form className="student-form" onSubmit={updateResult}>
                <div className="form-grid">
                  <label>
                    Marks (0–100)
                    <input
                      type="number"
                      min="0"
                      max="100"
                      required
                      value={editData.marks}
                      onChange={(event) =>
                        setEditData((current) => ({
                          ...current,
                          marks: event.target.value,
                        }))
                      }
                    />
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
                    />
                  </label>
                </div>

                <p>
                  Grade: {editData.marks !== ""
                    ? getGradeInfo(editData.marks).grade
                    : "-"}
                  {" | "}
                  Grade Point: {editData.marks !== ""
                    ? getGradeInfo(editData.marks).gradePoint
                    : "-"}
                </p>

                <div className="form-actions">
                  <button
                    type="button"
                    className="cancel-button"
                    onClick={() => setEditingId(null)}
                  >
                    Cancel
                  </button>

                  <button type="submit" disabled={saving}>
                    {saving ? "Updating..." : "Update Result"}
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

export default Results;
