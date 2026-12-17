import { useEffect, useMemo, useState } from "react";
import "../../styles/dashboard.css";
import api from "../../services/api";

const emptyForm = {
  student: "",
  course: "",
  semester: "",
  status: "active",
};

function Enrollments() {
  const [enrollments, setEnrollments] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingEnrollment, setEditingEnrollment] = useState(null);

  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);

  // =========================
  // FETCH ALL DATA
  // =========================
  const fetchData = async () => {
    try {
      setLoading(true);

      const [
        enrollmentsResponse,
        studentsResponse,
        coursesResponse,
      ] = await Promise.all([
        api.get("/enrollments"),
        api.get("/students"),
        api.get("/courses"),
      ]);

      console.log(
        "Enrollments:",
        enrollmentsResponse.data
      );

      console.log(
        "Students:",
        studentsResponse.data
      );

      console.log(
        "Courses:",
        coursesResponse.data
      );

      setEnrollments(
        enrollmentsResponse.data
      );

      setStudents(
        studentsResponse.data
      );

      setCourses(
        coursesResponse.data
      );
    } catch (error) {
      console.error(
        "Enrollment API error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to load enrollment data"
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
  const filteredEnrollments = useMemo(() => {
    const query = search
      .trim()
      .toLowerCase();

    if (!query) {
      return enrollments;
    }

    return enrollments.filter(
      (enrollment) => {
        const studentText =
          typeof enrollment.student ===
          "object"
            ? `
              ${enrollment.student?.studentId || ""}
              ${enrollment.student?.name || ""}
              ${enrollment.student?.email || ""}
            `
            : "";

        const courseText =
          typeof enrollment.course ===
          "object"
            ? `
              ${enrollment.course?.courseCode || ""}
              ${enrollment.course?.courseName || ""}
            `
            : "";

        return `
          ${studentText}
          ${courseText}
          ${enrollment.semester || ""}
          ${enrollment.status || ""}
        `
          .toLowerCase()
          .includes(query);
      }
    );
  }, [enrollments, search]);

  // =========================
  // OPEN ADD FORM
  // =========================
  const openAddForm = () => {
    setEditingEnrollment(null);

    setFormData(
      emptyForm
    );

    setShowForm(true);
  };

  // =========================
  // OPEN EDIT FORM
  // =========================
  const openEditForm = (
    enrollment
  ) => {
    setEditingEnrollment(
      enrollment
    );

    setFormData({
      student:
        typeof enrollment.student ===
        "object"
          ? enrollment.student?._id || ""
          : enrollment.student || "",

      course:
        typeof enrollment.course ===
        "object"
          ? enrollment.course?._id || ""
          : enrollment.course || "",

      semester:
        enrollment.semester || "",

      status:
        enrollment.status || "active",
    });

    setShowForm(true);
  };

  // =========================
  // CLOSE FORM
  // =========================
  const closeForm = () => {
    setShowForm(false);

    setEditingEnrollment(null);

    setFormData(
      emptyForm
    );
  };

  // =========================
  // INPUT CHANGE
  // =========================
  const handleChange = (
    event
  ) => {
    const {
      name,
      value,
    } = event.target;

    setFormData(
      (current) => ({
        ...current,
        [name]: value,
      })
    );
  };

  // =========================
  // CREATE / UPDATE
  // =========================
  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    const enrollmentData = {
      student:
        formData.student,

      course:
        formData.course,

      semester:
        formData.semester,

      status:
        formData.status,
    };

    try {
      if (
        editingEnrollment
      ) {
        await api.put(
          `/enrollments/${editingEnrollment._id}`,
          enrollmentData
        );

        alert(
          "Enrollment updated successfully"
        );
      } else {
        await api.post(
          "/enrollments",
          enrollmentData
        );

        alert(
          "Enrollment created successfully"
        );
      }

      closeForm();

      fetchData();

    } catch (error) {
      console.error(
        "Enrollment save error:",
        error
      );

      alert(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to save enrollment"
      );
    }
  };

  // =========================
  // DELETE
  // =========================
  const deleteEnrollment = async (
    id
  ) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to delete this enrollment?"
      );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(
        `/enrollments/${id}`
      );

      alert(
        "Enrollment deleted successfully"
      );

      fetchData();

    } catch (error) {
      console.error(
        "Enrollment delete error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to delete enrollment"
      );
    }
  };

  return (
    <main className="dashboard-page">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="sidebar-brand">
          SM
        </div>

        <h2>
          Admin Panel
        </h2>

        <nav>

          <a href="/admin/dashboard">
            Dashboard
          </a>

          <a href="/admin/students">
            Students
          </a>

          <a href="/admin/teachers">
            Teachers
          </a>

          <a href="/admin/departments">
            Departments
          </a>

          <a href="/admin/courses">
            Courses
          </a>

          <a
            className="active"
            href="/admin/enrollments"
          >
            Enrollments
          </a>

          <a href="/">
            Logout
          </a>

        </nav>

      </aside>

      {/* MAIN CONTENT */}
      <section className="dashboard-content">

        {/* HEADER */}
        <header className="page-title">

          <div>

            <p className="welcome-text">
              Administration
            </p>

            <h1>
              Enrollment Management
            </h1>

          </div>

          <button
            onClick={openAddForm}
          >
            + Add Enrollment
          </button>

        </header>

        {/* TABLE */}
        <section className="table-card">

          <div className="table-toolbar">

            <div>

              <h2>
                All Enrollments
              </h2>

              <p className="table-count">

                {
                  filteredEnrollments.length
                }{" "}
                enrollment
                {
                  filteredEnrollments.length !==
                  1
                    ? "s"
                    : ""
                }{" "}
                shown

              </p>

            </div>

            <input
              type="search"
              placeholder="Search student or course..."
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value
                )
              }
            />

          </div>

          <div className="table-wrapper">

            <table>

              <thead>

                <tr>

                  <th>
                    Student ID
                  </th>

                  <th>
                    Student Name
                  </th>

                  <th>
                    Course
                  </th>

                  <th>
                    Semester
                  </th>

                  <th>
                    Status
                  </th>

                  <th>
                    Enrollment Date
                  </th>

                  <th>
                    Actions
                  </th>

                </tr>

              </thead>

              <tbody>

                {loading ? (

                  <tr>

                    <td
                      colSpan="7"
                      className="empty-state"
                    >
                      Loading enrollments...
                    </td>

                  </tr>

                ) : filteredEnrollments.length >
                  0 ? (

                  filteredEnrollments.map(
                    (enrollment) => (

                      <tr
                        key={
                          enrollment._id
                        }
                      >

                        <td>

                          {
                            typeof enrollment.student ===
                            "object"
                              ? enrollment
                                  .student
                                  ?.studentId ||
                                "N/A"
                              : "N/A"
                          }

                        </td>

                        <td>

                          {
                            typeof enrollment.student ===
                            "object"
                              ? enrollment
                                  .student
                                  ?.name ||
                                "N/A"
                              : "N/A"
                          }

                        </td>

                        <td>

                          {
                            typeof enrollment.course ===
                            "object"
                              ? `${
                                  enrollment
                                    .course
                                    ?.courseCode ||
                                  ""
                                } - ${
                                  enrollment
                                    .course
                                    ?.courseName ||
                                  ""
                                }`
                              : "N/A"
                          }

                        </td>

                        <td>
                          {
                            enrollment.semester
                          }
                        </td>

                        <td>
                          {
                            enrollment.status
                          }
                        </td>

                        <td>

                          {
                            enrollment.enrollmentDate
                              ? new Date(
                                  enrollment.enrollmentDate
                                ).toLocaleDateString()
                              : "N/A"
                          }

                        </td>

                        <td
                          className="table-actions"
                        >

                          <button
                            onClick={() =>
                              openEditForm(
                                enrollment
                              )
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="delete-button"
                            onClick={() =>
                              deleteEnrollment(
                                enrollment._id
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
                      No enrollments found.
                    </td>

                  </tr>

                )}

              </tbody>

            </table>

          </div>

        </section>

        {/* ADD / EDIT MODAL */}
        {
          showForm && (

            <div
              className="modal-overlay"
            >

              <section
                className="student-form-card"
              >

                <div
                  className="form-header"
                >

                  <div>

                    <p
                      className="welcome-text"
                    >

                      {
                        editingEnrollment
                          ? "Update record"
                          : "New record"
                      }

                    </p>

                    <h2>

                      {
                        editingEnrollment
                          ? "Edit Enrollment"
                          : "Add New Enrollment"
                      }

                    </h2>

                  </div>

                  <button
                    className="close-button"
                    type="button"
                    onClick={
                      closeForm
                    }
                  >
                    ×
                  </button>

                </div>

                <form
                  className="student-form"
                  onSubmit={
                    handleSubmit
                  }
                >

                  <div
                    className="form-grid"
                  >

                    {/* STUDENT */}
                    <label>

                      Student

                      <select
                        name="student"
                        value={
                          formData.student
                        }
                        onChange={
                          handleChange
                        }
                        required
                      >

                        <option value="">
                          Select Student
                        </option>

                        {
                          students.map(
                            (student) => (

                              <option
                                key={
                                  student._id
                                }
                                value={
                                  student._id
                                }
                              >

                                {
                                  student.name
                                }{" "}
                                (
                                {
                                  student.studentId
                                }
                                )

                              </option>

                            )
                          )
                        }

                      </select>

                    </label>

                    {/* COURSE */}
                    <label>

                      Course

                      <select
                        name="course"
                        value={
                          formData.course
                        }
                        onChange={
                          handleChange
                        }
                        required
                      >

                        <option value="">
                          Select Course
                        </option>

                        {
                          courses.map(
                            (course) => (

                              <option
                                key={
                                  course._id
                                }
                                value={
                                  course._id
                                }
                              >

                                {
                                  course.courseCode
                                }{" "}
                                -{" "}
                                {
                                  course.courseName
                                }

                              </option>

                            )
                          )
                        }

                      </select>

                    </label>

                    {/* SEMESTER */}
                    <label>

                      Semester

                      <input
                        name="semester"
                        value={
                          formData.semester
                        }
                        onChange={
                          handleChange
                        }
                        placeholder="Example: 5th"
                        required
                      />

                    </label>

                    {/* STATUS */}
                    <label>

                      Status

                      <select
                        name="status"
                        value={
                          formData.status
                        }
                        onChange={
                          handleChange
                        }
                      >

                        <option value="active">
                          Active
                        </option>

                        <option value="completed">
                          Completed
                        </option>

                        <option value="dropped">
                          Dropped
                        </option>

                      </select>

                    </label>

                  </div>

                  <div
                    className="form-actions"
                  >

                    <button
                      type="button"
                      className="cancel-button"
                      onClick={
                        closeForm
                      }
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                    >

                      {
                        editingEnrollment
                          ? "Update Enrollment"
                          : "Save Enrollment"
                      }

                    </button>

                  </div>

                </form>

              </section>

            </div>

          )
        }

      </section>

    </main>
  );
}

export default Enrollments;