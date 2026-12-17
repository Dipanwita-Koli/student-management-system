import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../../styles/auth.css";


function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.email || !formData.password) {
      alert("Email and password are required");
      return;
    }

    try {
      setLoading(true);

      console.log("LOGIN REQUEST:", {
        email: formData.email,
      });

      const response = await api.post("/auth/login", {
        email: formData.email,
        password: formData.password,
      });

      console.log("LOGIN SUCCESS:", response.data);

      const { token, user } = response.data;

      if (!token) {
        alert("Login failed: Token was not received");
        return;
      }

      localStorage.setItem("token", token);

      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      }

      alert("Login successful!");

      if (user?.role === "admin") {
        navigate("/admin/dashboard");
      } else if (user?.role === "teacher") {
        navigate("/teacher/dashboard");
      } else if (user?.role === "student") {
        navigate("/student/dashboard");
      } else {
        navigate("/");
      }
    } catch (error) {
      console.error("LOGIN ERROR:", error);
      console.error("LOGIN ERROR RESPONSE:", error.response?.data);
      console.error("LOGIN ERROR STATUS:", error.response?.status);

      if (error.response) {
        alert(
          error.response.data?.message ||
            `Login failed. Server status: ${error.response.status}`
        );
      } else if (error.request) {
        alert(
          "Cannot connect to backend server. Please check backend server and IP address."
        );
      } else {
        alert("Login error: " + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Student Management System</h1>

        <h2>Login</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;