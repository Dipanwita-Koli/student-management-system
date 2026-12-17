import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../../styles/dashboard.css";

function getGradeInfo(marks) {
  const numberMarks = Number(marks);

  if (numberMarks >= 80) return { grade: "A+", gradePoint: 4.0 };
  if (numberMarks >= 75) return { grade: "A", gradePoint: 3.75 };
  if (numberMarks >= 70) return { grade: "A-", gradePoint: 3.5 };
  if (numberMarks >= 65) return { grade: "B+", gradePoint: 3.25 };
  if (numberMarks >= 60) return { grade: "B", gradePoint: 3.0 };
  if (numberMarks >= 55) return { grade: "B-", gradePoint: 2.75 };
  if (numberMarks >= 50) return { grade: "C+", gradePoint: 2.5 };
  if (numberMarks >= 45) return { grade: "C", gradePoint: 2.25 };
  if (numberMarks >= 40) return { grade: "D", gradePoint: 2.0 };

  return { grade: "F", gradePoint: 0.0 };
}

function Results() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [semester, setSemester] = useState("");
  const [remarks, setRemarks] = useState({});
  const [marks, setMarks] = useState({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      fetchStudents();
    } else {
      setStudents([]);
    }
  }, [selectedCourse]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/courses");

      const courseData = Array.isArray(response.data)
        ? response.data
        : response.data.courses || [];

      setCourses(courseData);
    } catch (error) {
      console.error("COURSE LOAD ERROR:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load courses."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await api.get("/enrollments");

      const enrollmentData = Array.isArray(response.data)
        ? response.data
        : response.data.enrollments || [];

      const filteredEnrollments = enrollmentData.filter(
        (enrollment) =>
          String(
            enrollment.course?._id || enrollment.course
          ) === String(selectedCourse)
      );

      const studentData = filteredEnrollments
        .map((enrollment) => enrollment.student)
        .filter(Boolean);

      setStudents(studentData);

      if (filteredEnrollments.length > 0) {
        setSemester(filteredEnrollments[0].semester || "");
      }

      const initialMarks = {};
      const initialRemarks = {};

      studentData.forEach((student) => {
        initialMarks[student._id] = "";
        initialRemarks[student._id] = "";
      });

      setMarks(initialMarks);
      setRemarks(initialRemarks);
    } catch (error) {
      console.error("STUDENT LOAD ERROR:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load enrolled students."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleMarksChange = (studentId, value) => {
    let numberValue = value;

    if (value !== "") {
      numberValue = Number(value);

      if (numberValue < 0) numberValue = 0;
      if (numberValue > 100) numberValue = 100;
    }

    setMarks((previous) => ({
      ...previous,
      [studentId]: numberValue,
    }));
  };

  const handleRemarksChange = (studentId, value) => {
    setRemarks((previous) => ({
      ...previous,
      [studentId]: value,
    }));
  };

  const saveResults = async () => {
    if (!selectedCourse) {
      setError("Please select a course.");
      return;
    }

    if (!semester) {
      setError("Semester information is missing.");
      return;
    }

    if (students.length === 0) {
      setError("No enrolled students found.");
      return;
    }

    const emptyMarks = students.some(
      (student) =>
        marks[student._id] === "" ||
        marks[student._id] === undefined
    );

    if (emptyMarks) {
      setError("Please enter marks for all students.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const requests = students.map((student) => {
        const studentMarks = Number(marks[student._id]);
        const gradeInfo = getGradeInfo(studentMarks);

        return api.post("/results", {
          student: student._id,
          course: selectedCourse,
          semester,
          marks: studentMarks,
          grade: gradeInfo.grade,
          gradePoint: gradeInfo.gradePoint,
          remarks: remarks[student._id] || "",
        });
      });

      await Promise.all(requests);

      setMessage("Results saved successfully!");

      setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (error) {
      console.error("RESULT SAVE ERROR:", error);

      setError(
        error.response?.data?.message ||
          "Failed to save results."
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
          <Link to="/teacher/dashboard">
            Dashboard
          </Link>

          <Link to="/teacher/attendance">
            Attendance
          </Link>

          <Link
            className="active"
            to="/teacher/results"
          >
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
              Teacher Portal
            </p>

            <h1>
              Result Management
            </h1>
          </div>

          <div className="profile-circle">
            T
          </div>
        </header>

        <section className="table-card">
          <div className="table-toolbar">
            <h2>Enter Student Results</h2>
          </div>

          <div
            style={{
              padding: "20px",
              display: "flex",
              gap: "15px",
              flexWrap: "wrap",
            }}
          >
            <select
              value={selectedCourse}
              onChange={(event) =>
                setSelectedCourse(event.target.value)
              }
              style={{
                minWidth: "250px",
                padding: "10px",
              }}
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

            {semester && (
              <input
                type="text"
                value={semester}
                readOnly
                style={{
                  padding: "10px",
                  minWidth: "150px",
                }}
              />
            )}
          </div>

          {loading ? (
            <div style={{ padding: "25px" }}>
              Loading...
            </div>
          ) : error ? (
            <div
              style={{
                padding: "20px",
                color: "red",
              }}
            >
              {error}
            </div>
          ) : message ? (
            <div
              style={{
                padding: "20px",
                color: "green",
              }}
            >
              {message}
            </div>
          ) : !selectedCourse ? (
            <div style={{ padding: "25px" }}>
              Please select a course.
            </div>
          ) : students.length === 0 ? (
            <div style={{ padding: "25px" }}>
              No enrolled students found for this course.
            </div>
          ) : (
            <>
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
                    </tr>
                  </thead>

                  <tbody>
                    {students.map((student) => {
                      const studentMarks =
                        marks[student._id];

                      const gradeInfo =
                        studentMarks !== "" &&
                        studentMarks !== undefined
                          ? getGradeInfo(studentMarks)
                          : null;

                      return (
                        <tr key={student._id}>
                          <td>
                            {student.studentId || "-"}
                          </td>

                          <td>
                            {student.name || "-"}
                          </td>

                          <td>
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={
                                marks[student._id] ?? ""
                              }
                              onChange={(event) =>
                                handleMarksChange(
                                  student._id,
                                  event.target.value
                                )
                              }
                              style={{
                                width: "90px",
                              }}
                            />
                          </td>

                          <td>
                            <strong>
                              {gradeInfo?.grade || "-"}
                            </strong>
                          </td>

                          <td>
                            {gradeInfo?.gradePoint ?? "-"}
                          </td>

                          <td>
                            <input
                              type="text"
                              value={
                                remarks[student._id] || ""
                              }
                              onChange={(event) =>
                                handleRemarksChange(
                                  student._id,
                                  event.target.value
                                )
                              }
                              placeholder="Remarks"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div
                style={{
                  padding: "20px",
                  display: "flex",
                  justifyContent: "flex-end",
                }}
              >
                <button
                  onClick={saveResults}
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : "Save Results"}
                </button>
              </div>
            </>
          )}
        </section>
      </section>
    </main>
  );
}

export default Results;