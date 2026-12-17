
import { useEffect, useMemo, useState } from "react";
import "../../styles/dashboard.css";
import api from "../../services/api";

const emptyForm = {
  studentId: "",
  name: "",
  email: "",
  password: "",
  phone: "",
  department: "",
  semester: "",
  session: "",
};

function Students() {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // GET STUDENTS
  const fetchStudents = async () => {
    try {
      const response = await api.get("/students");

      setStudents(
        Array.isArray(response.data)
          ? response.data
          : response.data.students || []
      );
    } catch (error) {
      console.error("Fetch students error:", error);
      alert(error.response?.data?.message || "Failed to load students.");
    }
  };

  // GET DEPARTMENTS
  const fetchDepartments = async () => {
    try {
      const response = await api.get("/departments");

      setDepartments(
        Array.isArray(response.data)
          ? response.data
          : response.data.departments || []
      );
    } catch (error) {
      console.error("Fetch departments error:", error);
      alert(error.response?.data?.message || "Failed to load departments.");
    }
  };

  // LOAD DATA
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchStudents(), fetchDepartments()]);
      setLoading(false);
    };

    loadData();
  }, []);

  // SEARCH
  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return students;

    return students.filter((student) => {
      const departmentText =
        typeof student.department === "object"
          ? `${student.department?.name || ""} ${
              student.department?.code || ""
            }`
          : student.department || "";

      return `${student.studentId || ""} ${
        student.name || ""
      } ${student.email || ""} ${student.phone || ""} ${
        departmentText
      } ${student.semester || ""} ${student.session || ""}`
        .toLowerCase()
        .includes(query);
    });
  }, [students, search]);

  // OPEN ADD FORM
  const openAddForm = () => {
    setEditingStudent(null);
    setFormData({ ...emptyForm });
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const openEditForm = (student) => {
    setEditingStudent(student);

    setFormData({
      studentId: student.studentId || "",
      name: student.name || "",
      email: student.email || "",
      password: "",
      phone: student.phone || "",
      department:
        typeof student.department === "object"
          ? student.department?._id || ""
          : student.department || "",
      semester: student.semester || "",
      session: student.session || "",
    });

    setShowForm(true);
  };

  // CLOSE FORM
  const closeForm = () => {
    setShowForm(false);
    setEditingStudent(null);
    setFormData({ ...emptyForm });
  };

  // INPUT CHANGE
  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  // SAVE / UPDATE STUDENT
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !formData.studentId.trim() ||
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.department ||
      !formData.semester.trim() ||
      !formData.session.trim()
    ) {
      alert("Please fill in all required fields.");
      return;
    }

    try {
      setSaving(true);

      const studentData = {
        studentId: formData.studentId.trim(),
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        department: formData.department,
        semester: formData.semester.trim(),
        session: formData.session.trim(),
      };

      // UPDATE STUDENT
      if (editingStudent) {
        await api.put(
          `/students/${editingStudent._id}`,
          studentData
        );

        alert("Student updated successfully.");

        closeForm();
        await fetchStudents();
        return;
      }

      // CREATE STUDENT AND LINK LOGIN ACCOUNT
      await api.post("/students", {
        ...studentData,
        password: formData.password,
      });

      alert("Student added successfully. Login account is linked.");

      closeForm();
      await fetchStudents();

    } catch (error) {
      console.error("Save student error:", error);

      alert(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to save student."
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE STUDENT
  const deleteStudent = async (id) => {
    const student = students.find(
      (item) => (item._id || item.id) === id
    );

    if (!student) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete ${student.name}?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/students/${id}`);

      alert("Student deleted successfully.");
      await fetchStudents();

    } catch (error) {
      console.error("Delete student error:", error);

      alert(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to delete student."
      );
    }
  };

  return (
    <main className="dashboard-page">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-brand">SM</div>

        <h2>Admin Panel</h2>

        <nav>
          <a href="/admin/dashboard">Dashboard</a>
          <a className="active" href="/admin/students">Students</a>
          <a href="/admin/teachers">Teachers</a>
          <a href="/admin/departments">Departments</a>
          <a href="/admin/courses">Courses</a>
          <a href="/admin/enrollments">Enrollments</a>
          <a href="/">Logout</a>
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <section className="dashboard-content">

        {/* HEADER */}
        <header className="page-title">
          <div>
            <p className="welcome-text">Administration</p>
            <h1>Student Management</h1>
          </div>

          <button onClick={openAddForm}>
            + Add Student
          </button>
        </header>

        {/* TABLE */}
        <section className="table-card">
          <div className="table-toolbar">
            <div>
              <h2>All Students</h2>

              <p className="table-count">
                {filteredStudents.length} student
                {filteredStudents.length !== 1 ? "s" : ""} shown
              </p>
            </div>

            <input
              type="search"
              placeholder="Search students..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Department</th>
                  <th>Semester</th>
                  <th>Session</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" className="empty-state">
                      Loading students...
                    </td>
                  </tr>
                ) : filteredStudents.length > 0 ? (
                  filteredStudents.map((student) => {
                    const studentKey = student._id || student.id;

                    const department =
                      typeof student.department === "object"
                        ? student.department
                        : null;

                    return (
                      <tr key={studentKey}>
                        <td>{student.studentId}</td>
                        <td>{student.name}</td>
                        <td>{student.email}</td>
                        <td>{student.phone || "N/A"}</td>
                        <td>
                          {department?.code ||
                            department?.name ||
                            "N/A"}
                        </td>
                        <td>{student.semester}</td>
                        <td>{student.session}</td>

                        <td className="table-actions">
                          <button onClick={() => openEditForm(student)}>
                            Edit
                          </button>

                          <button
                            className="delete-button"
                            onClick={() => deleteStudent(studentKey)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="8" className="empty-state">
                      No students found.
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
                    {editingStudent ? "Update record" : "New record"}
                  </p>

                  <h2>
                    {editingStudent ? "Edit Student" : "Add New Student"}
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

              <form className="student-form" onSubmit={handleSubmit}>
                <div className="form-grid">

                  <label>
                    Student ID
                    <input
                      name="studentId"
                      value={formData.studentId}
                      onChange={handleChange}
                      placeholder="Example: S-001"
                      required
                    />
                  </label>

                  <label>
                    Full Name
                    <input
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Student name"
                      required
                    />
                  </label>

                  <label>
                    Email Address
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="student@email.com"
                      required
                    />
                  </label>

                  {!editingStudent && (
                    <label>
                      Login Password
                      <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="For a new account"
                        minLength={6}
                        autoComplete="new-password"
                      />
                    </label>
                  )}

                  <label>
                    Phone
                    <input
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="01XXXXXXXXX"
                    />
                  </label>

                  <label>
                    Department
                    <select
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Department</option>

                      {departments.map((department) => (
                        <option
                          key={department._id}
                          value={department._id}
                        >
                          {department.code} - {department.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Semester
                    <input
                      name="semester"
                      value={formData.semester}
                      onChange={handleChange}
                      placeholder="Example: 7th"
                      required
                    />
                  </label>

                  <label>
                    Session
                    <input
                      name="session"
                      value={formData.session}
                      onChange={handleChange}
                      placeholder="Example: 2023-24"
                      required
                    />
                  </label>

                </div>

                {!editingStudent && (
                  <p>
                    If this email already has a student login account,
                    leave the password empty. Otherwise, enter an initial
                    password of at least 6 characters.
                  </p>
                )}

                <div className="form-actions">
                  <button
                    type="button"
                    className="cancel-button"
                    onClick={closeForm}
                  >
                    Cancel
                  </button>

                  <button type="submit" disabled={saving}>
                    {saving
                      ? "Saving..."
                      : editingStudent
                      ? "Update Student"
                      : "Save Student"}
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

export default Students;
