import { useEffect, useMemo, useState } from "react";
import "../../styles/dashboard.css";
import api from "../../services/api";

const emptyForm = {
  teacherId: "",
  name: "",
  email: "",
  phone: "",
  department: "",
  designation: "",
  specialization: "",
};

function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);

  const [formData, setFormData] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // =========================
  // GET TEACHERS
  // =========================
  const fetchTeachers = async () => {
    try {
      const response = await api.get("/teachers");

      console.log("Teachers API response:", response.data);

      setTeachers(
        Array.isArray(response.data)
          ? response.data
          : response.data.teachers || []
      );
    } catch (error) {
      console.error("Fetch teachers error:", error);

      alert(
        error.response?.data?.message ||
          "Failed to load teachers."
      );
    }
  };

  // =========================
  // GET DEPARTMENTS
  // =========================
  const fetchDepartments = async () => {
    try {
      const response = await api.get("/departments");

      console.log(
        "Departments API response:",
        response.data
      );

      setDepartments(
        Array.isArray(response.data)
          ? response.data
          : response.data.departments || []
      );
    } catch (error) {
      console.error(
        "Fetch departments error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to load departments."
      );
    }
  };

  // =========================
  // LOAD DATA
  // =========================
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);

      await Promise.all([
        fetchTeachers(),
        fetchDepartments(),
      ]);

      setLoading(false);
    };

    loadData();
  }, []);

  // =========================
  // SEARCH
  // =========================
  const filteredTeachers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return teachers;
    }

    return teachers.filter((teacher) => {
      const departmentText =
        typeof teacher.department === "object"
          ? `${teacher.department?.name || ""} ${
              teacher.department?.code || ""
            }`
          : teacher.department || "";

      return `${teacher.teacherId || ""} ${
        teacher.name || ""
      } ${teacher.email || ""} ${
        teacher.phone || ""
      } ${departmentText} ${
        teacher.designation || ""
      } ${teacher.specialization || ""}`
        .toLowerCase()
        .includes(query);
    });
  }, [teachers, search]);

  // =========================
  // OPEN ADD FORM
  // =========================
  const openAddForm = () => {
    setEditingTeacher(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  // =========================
  // OPEN EDIT FORM
  // =========================
  const openEditForm = (teacher) => {
    setEditingTeacher(teacher);

    setFormData({
      teacherId: teacher.teacherId || "",
      name: teacher.name || "",
      email: teacher.email || "",
      phone: teacher.phone || "",
      department:
        typeof teacher.department === "object"
          ? teacher.department?._id || ""
          : teacher.department || "",
      designation: teacher.designation || "",
      specialization: teacher.specialization || "",
    });

    setShowForm(true);
  };

  // =========================
  // CLOSE FORM
  // =========================
  const closeForm = () => {
    setShowForm(false);
    setEditingTeacher(null);
    setFormData(emptyForm);
  };

  // =========================
  // INPUT CHANGE
  // =========================
  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  // =========================
  // ADD / UPDATE TEACHER
  // =========================
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);

      if (!formData.department) {
        alert("Please select a department.");
        return;
      }

      // =========================
      // UPDATE
      // =========================
      if (editingTeacher) {
        const teacherId =
          editingTeacher._id ||
          editingTeacher.id;

        await api.put(
          `/teachers/${teacherId}`,
          {
            teacherId: formData.teacherId,
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            department: formData.department,
            designation: formData.designation,
            specialization:
              formData.specialization,
          }
        );

        alert("Teacher updated successfully.");
      }

      // =========================
      // CREATE
      // =========================
      else {
        const storedUser =
          localStorage.getItem("user");

        if (!storedUser) {
          alert(
            "User information not found. Please login again."
          );
          return;
        }

        const loggedInUser =
          JSON.parse(storedUser);

        if (!loggedInUser.id) {
          alert(
            "User ID not found. Please login again."
          );
          return;
        }

        await api.post("/teachers", {
          user: loggedInUser.id,
          teacherId: formData.teacherId,
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          department: formData.department,
          designation: formData.designation,
          specialization:
            formData.specialization,
        });

        alert("Teacher added successfully.");
      }

      closeForm();

      await fetchTeachers();

    } catch (error) {
      console.error(
        "Save teacher error:",
        error
      );

      alert(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to save teacher."
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // DELETE TEACHER
  // =========================
  const deleteTeacher = async (id) => {
    const teacher = teachers.find(
      (item) =>
        (item._id || item.id) === id
    );

    if (!teacher) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${teacher.name}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/teachers/${id}`);

      alert("Teacher deleted successfully.");

      await fetchTeachers();

    } catch (error) {
      console.error(
        "Delete teacher error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to delete teacher."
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

          <a
            className="active"
            href="/admin/teachers"
          >
            Teachers
          </a>

          <a href="/admin/departments">
            Departments
          </a>

          <a href="/admin/courses">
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
              Teacher Management
            </h1>
          </div>

          <button
            onClick={openAddForm}
          >
            + Add Teacher
          </button>
        </header>

        {/* TABLE */}
        <section className="table-card">

          <div className="table-toolbar">

            <div>
              <h2>
                All Teachers
              </h2>

              <p className="table-count">
                {filteredTeachers.length} teacher
                {filteredTeachers.length !== 1
                  ? "s"
                  : ""}{" "}
                shown
              </p>
            </div>

            <input
              type="search"
              placeholder="Search teachers..."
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
                  <th>Teacher ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Department</th>
                  <th>Designation</th>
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
                      Loading teachers...
                    </td>
                  </tr>

                ) : filteredTeachers.length > 0 ? (

                  filteredTeachers.map((teacher) => {

                    const teacherKey =
                      teacher._id ||
                      teacher.id;

                    const department =
                      typeof teacher.department ===
                      "object"
                        ? teacher.department
                        : null;

                    return (
                      <tr key={teacherKey}>

                        <td>
                          {teacher.teacherId}
                        </td>

                        <td>
                          {teacher.name}
                        </td>

                        <td>
                          {teacher.email}
                        </td>

                        <td>
                          {teacher.phone || "N/A"}
                        </td>

                        <td>
                          {department?.code ||
                            department?.name ||
                            teacher.department ||
                            "N/A"}
                        </td>

                        <td>
                          {teacher.designation}
                        </td>

                        <td className="table-actions">

                          <button
                            onClick={() =>
                              openEditForm(
                                teacher
                              )
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="delete-button"
                            onClick={() =>
                              deleteTeacher(
                                teacherKey
                              )
                            }
                          >
                            Delete
                          </button>

                        </td>

                      </tr>
                    );
                  })

                ) : (

                  <tr>
                    <td
                      colSpan="7"
                      className="empty-state"
                    >
                      No teachers found.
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
                    {editingTeacher
                      ? "Update record"
                      : "New record"}
                  </p>

                  <h2>
                    {editingTeacher
                      ? "Edit Teacher"
                      : "Add New Teacher"}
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

                  <label>
                    Teacher ID

                    <input
                      name="teacherId"
                      value={
                        formData.teacherId
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Example: T-003"
                      required
                    />
                  </label>

                  <label>
                    Full Name

                    <input
                      name="name"
                      value={
                        formData.name
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Teacher name"
                      required
                    />
                  </label>

                  <label>
                    Email Address

                    <input
                      type="email"
                      name="email"
                      value={
                        formData.email
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="teacher@email.com"
                      required
                    />
                  </label>

                  <label>
                    Phone

                    <input
                      name="phone"
                      value={
                        formData.phone
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="01XXXXXXXXX"
                    />
                  </label>

                  <label>
                    Department

                    <select
                      name="department"
                      value={
                        formData.department
                      }
                      onChange={
                        handleChange
                      }
                      required
                    >
                      <option value="">
                        Select Department
                      </option>

                      {departments.map(
                        (department) => (
                          <option
                            key={
                              department._id
                            }
                            value={
                              department._id
                            }
                          >
                            {department.code} -{" "}
                            {department.name}
                          </option>
                        )
                      )}
                    </select>
                  </label>

                  <label>
                    Designation

                    <input
                      name="designation"
                      value={
                        formData.designation
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Example: Lecturer"
                      required
                    />
                  </label>

                  <label>
                    Specialization

                    <input
                      name="specialization"
                      value={
                        formData.specialization
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Example: AI & Machine Learning"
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

                  <button
                    type="submit"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingTeacher
                      ? "Update Teacher"
                      : "Save Teacher"}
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

export default Teachers;