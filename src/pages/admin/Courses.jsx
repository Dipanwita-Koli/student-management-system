import { useEffect, useMemo, useState } from "react";
import "../../styles/dashboard.css";
import api from "../../services/api";

const emptyForm = {
  courseCode: "",
  courseName: "",
  credit: "",
  department: "",
  teacher: "",
  semester: "",
};

function Courses() {
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [teachers, setTeachers] = useState([]);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);

  // =========================
  // FETCH ALL DATA
  // =========================
  const fetchData = async () => {
    try {
      setLoading(true);

      const [coursesResponse, departmentsResponse, teachersResponse] =
        await Promise.all([
          api.get("/courses"),
          api.get("/departments"),
          api.get("/teachers"),
        ]);

      console.log("Courses:", coursesResponse.data);
      console.log("Departments:", departmentsResponse.data);
      console.log("Teachers:", teachersResponse.data);

      setCourses(coursesResponse.data);
      setDepartments(departmentsResponse.data);
      setTeachers(teachersResponse.data);
    } catch (error) {
      console.error("Courses API error:", error);

      alert(
        error.response?.data?.message ||
          "Failed to load course data"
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
  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return courses;
    }

    return courses.filter((course) => {
      const departmentName =
        typeof course.department === "object"
          ? `${course.department?.name || ""} ${course.department?.code || ""}`
          : "";

      const teacherName =
        typeof course.teacher === "object"
          ? `${course.teacher?.teacherId || ""} ${course.teacher?.name || ""}`
          : "";

      return `${course.courseCode || ""} 
              ${course.courseName || ""} 
              ${course.credit || ""} 
              ${course.semester || ""} 
              ${departmentName} 
              ${teacherName}`
        .toLowerCase()
        .includes(query);
    });
  }, [courses, search]);

  // =========================
  // ADD FORM
  // =========================
  const openAddForm = () => {
    setEditingCourse(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  // =========================
  // EDIT FORM
  // =========================
  const openEditForm = (course) => {
    setEditingCourse(course);

    setFormData({
      courseCode: course.courseCode || "",
      courseName: course.courseName || "",
      credit: course.credit || "",
      department:
        typeof course.department === "object"
          ? course.department?._id || ""
          : course.department || "",
      teacher:
        typeof course.teacher === "object"
          ? course.teacher?._id || ""
          : course.teacher || "",
      semester: course.semester || "",
    });

    setShowForm(true);
  };

  // =========================
  // CLOSE FORM
  // =========================
  const closeForm = () => {
    setShowForm(false);
    setEditingCourse(null);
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
  // CREATE / UPDATE COURSE
  // =========================
  const handleSubmit = async (event) => {
    event.preventDefault();

    const courseData = {
      courseCode: formData.courseCode,
      courseName: formData.courseName,
      credit: Number(formData.credit),
      department: formData.department,
      teacher: formData.teacher,
      semester: formData.semester,
    };

    try {
      if (editingCourse) {
        await api.put(
          `/courses/${editingCourse._id}`,
          courseData
        );

        alert("Course updated successfully");
      } else {
        await api.post(
          "/courses",
          courseData
        );

        alert("Course created successfully");
      }

      closeForm();

      fetchData();
    } catch (error) {
      console.error("Course save error:", error);

      alert(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to save course"
      );
    }
  };

  // =========================
  // DELETE COURSE
  // =========================
  const deleteCourse = async (id, name) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${name}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/courses/${id}`);

      alert("Course deleted successfully");

      fetchData();
    } catch (error) {
      console.error("Course delete error:", error);

      alert(
        error.response?.data?.message ||
          "Failed to delete course"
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

        <h2>Admin Panel</h2>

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

          <a
            className="active"
            href="/admin/courses"
          >
            Courses
          </a>

          <a href="/admin/enrollments">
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
              Course Management
            </h1>

          </div>

          <button onClick={openAddForm}>
            + Add Course
          </button>

        </header>

        {/* TABLE */}
        <section className="table-card">

          <div className="table-toolbar">

            <div>

              <h2>
                All Courses
              </h2>

              <p className="table-count">
                {filteredCourses.length} course
                {filteredCourses.length !== 1
                  ? "s"
                  : ""}{" "}
                shown
              </p>

            </div>

            <input
              type="search"
              placeholder="Search courses..."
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
                  <th>Course Code</th>
                  <th>Course Name</th>
                  <th>Department</th>
                  <th>Credit</th>
                  <th>Semester</th>
                  <th>Teacher</th>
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
                      Loading courses...
                    </td>
                  </tr>

                ) : filteredCourses.length > 0 ? (

                  filteredCourses.map((course) => (

                    <tr key={course._id}>

                      <td>
                        {course.courseCode}
                      </td>

                      <td>
                        {course.courseName}
                      </td>

                      <td>
                        {typeof course.department === "object"
                          ? `${course.department?.name || ""}${
                              course.department?.code
                                ? ` (${course.department.code})`
                                : ""
                            }`
                          : "N/A"}
                      </td>

                      <td>
                        {course.credit}
                      </td>

                      <td>
                        {course.semester}
                      </td>

                      <td>
                        {typeof course.teacher === "object"
                          ? course.teacher?.name || "N/A"
                          : "N/A"}
                      </td>

                      <td className="table-actions">

                        <button
                          onClick={() =>
                            openEditForm(course)
                          }
                        >
                          Edit
                        </button>

                        <button
                          className="delete-button"
                          onClick={() =>
                            deleteCourse(
                              course._id,
                              course.courseName
                            )
                          }
                        >
                          Delete
                        </button>

                      </td>

                    </tr>

                  ))

                ) : (

                  <tr>

                    <td
                      colSpan="7"
                      className="empty-state"
                    >
                      No courses found.
                    </td>

                  </tr>

                )}

              </tbody>

            </table>

          </div>

        </section>

        {/* ADD / EDIT MODAL */}
        {showForm && (

          <div className="modal-overlay">

            <section className="student-form-card">

              <div className="form-header">

                <div>

                  <p className="welcome-text">
                    {editingCourse
                      ? "Update record"
                      : "New record"}
                  </p>

                  <h2>
                    {editingCourse
                      ? "Edit Course"
                      : "Add New Course"}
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

                  {/* COURSE CODE */}
                  <label>

                    Course Code

                    <input
                      name="courseCode"
                      value={formData.courseCode}
                      onChange={handleChange}
                      placeholder="Example: CSE301"
                      required
                    />

                  </label>

                  {/* COURSE NAME */}
                  <label>

                    Course Name

                    <input
                      name="courseName"
                      value={formData.courseName}
                      onChange={handleChange}
                      placeholder="Example: Database Management"
                      required
                    />

                  </label>

                  {/* CREDIT */}
                  <label>

                    Credit

                    <input
                      type="number"
                      min="1"
                      max="6"
                      step="0.5"
                      name="credit"
                      value={formData.credit}
                      onChange={handleChange}
                      placeholder="Example: 3"
                      required
                    />

                  </label>

                  {/* DEPARTMENT */}
                  <label>

                    Department

                    <select
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      required
                    >

                      <option value="">
                        Select Department
                      </option>

                      {departments.map(
                        (department) => (

                          <option
                            key={department._id}
                            value={department._id}
                          >
                            {department.name} ({department.code})
                          </option>

                        )
                      )}

                    </select>

                  </label>

                  {/* TEACHER */}
                  <label>

                    Teacher

                    <select
                      name="teacher"
                      value={formData.teacher}
                      onChange={handleChange}
                      required
                    >

                      <option value="">
                        Select Teacher
                      </option>

                      {teachers.map(
                        (teacher) => (

                          <option
                            key={teacher._id}
                            value={teacher._id}
                          >
                            {teacher.name} ({teacher.teacherId})
                          </option>

                        )
                      )}

                    </select>

                  </label>

                  {/* SEMESTER */}
                  <label>

                    Semester

                    <input
                      name="semester"
                      value={formData.semester}
                      onChange={handleChange}
                      placeholder="Example: 5th"
                      required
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

                    {editingCourse
                      ? "Update Course"
                      : "Save Course"}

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

export default Courses;