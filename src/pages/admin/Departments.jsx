import { useEffect, useMemo, useState } from "react";
import "../../styles/dashboard.css";
import api from "../../services/api";

const emptyForm = {
  code: "",
  name: "",
};

function Departments() {
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);

  // =========================
  // GET ALL DEPARTMENTS
  // =========================
  const fetchDepartments = async () => {
    try {
      setLoading(true);

      const response = await api.get("/departments");

      console.log("Departments API response:", response.data);

      setDepartments(response.data);
    } catch (error) {
      console.error("Departments API error:", error);

      alert(
        error.response?.data?.message ||
          "Failed to load departments"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  // =========================
  // SEARCH
  // =========================
  const filteredDepartments = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return departments;
    }

    return departments.filter((department) =>
      `${department.code || ""} ${department.name || ""}`
        .toLowerCase()
        .includes(query)
    );
  }, [departments, search]);

  // =========================
  // ADD FORM
  // =========================
  const openAddForm = () => {
    setEditingDepartment(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  // =========================
  // EDIT FORM
  // =========================
  const openEditForm = (department) => {
    setEditingDepartment(department);

    setFormData({
      code: department.code || "",
      name: department.name || "",
    });

    setShowForm(true);
  };

  // =========================
  // CLOSE FORM
  // =========================
  const closeForm = () => {
    setShowForm(false);
    setEditingDepartment(null);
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
  // ADD / UPDATE
  // =========================
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      if (editingDepartment) {
        await api.put(
          `/departments/${editingDepartment._id}`,
          {
            name: formData.name,
            code: formData.code,
          }
        );

        alert("Department updated successfully");
      } else {
        await api.post("/departments", {
          name: formData.name,
          code: formData.code,
        });

        alert("Department created successfully");
      }

      closeForm();

      fetchDepartments();
    } catch (error) {
      console.error("Department save error:", error);

      alert(
        error.response?.data?.message ||
          "Failed to save department"
      );
    }
  };

  // =========================
  // DELETE
  // =========================
  const deleteDepartment = async (id, name) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${name}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/departments/${id}`);

      alert("Department deleted successfully");

      fetchDepartments();
    } catch (error) {
      console.error("Department delete error:", error);

      alert(
        error.response?.data?.message ||
          "Failed to delete department"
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

          <a
            className="active"
            href="/admin/departments"
          >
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
              Department Management
            </h1>

          </div>

          <button onClick={openAddForm}>
            + Add Department
          </button>

        </header>

        {/* TABLE */}
        <section className="table-card">

          <div className="table-toolbar">

            <div>

              <h2>
                All Departments
              </h2>

              <p className="table-count">
                {filteredDepartments.length} department
                {filteredDepartments.length !== 1
                  ? "s"
                  : ""}{" "}
                shown
              </p>

            </div>

            <input
              type="search"
              placeholder="Search departments..."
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

                  <th>
                    Department Code
                  </th>

                  <th>
                    Department Name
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
                      colSpan="3"
                      className="empty-state"
                    >
                      Loading departments...
                    </td>

                  </tr>

                ) : filteredDepartments.length > 0 ? (

                  filteredDepartments.map(
                    (department) => (

                      <tr key={department._id}>

                        <td>
                          {department.code}
                        </td>

                        <td>
                          {department.name}
                        </td>

                        <td className="table-actions">

                          <button
                            onClick={() =>
                              openEditForm(department)
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="delete-button"
                            onClick={() =>
                              deleteDepartment(
                                department._id,
                                department.name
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
                      colSpan="3"
                      className="empty-state"
                    >
                      No departments found.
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
                    {editingDepartment
                      ? "Update record"
                      : "New record"}
                  </p>

                  <h2>
                    {editingDepartment
                      ? "Edit Department"
                      : "Add New Department"}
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

                    Department Code

                    <input
                      name="code"
                      value={formData.code}
                      onChange={handleChange}
                      placeholder="Example: CSE"
                      required
                    />

                  </label>

                  <label>

                    Department Name

                    <input
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Department name"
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

                    {editingDepartment
                      ? "Update Department"
                      : "Save Department"}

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

export default Departments;