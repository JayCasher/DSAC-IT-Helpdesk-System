import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    office_number: "",
    floor_number: "",
    password: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

const handleChange = (event) => {
  const { name, value } = event.target;

  setFormData((currentData) => ({
    ...currentData,
    [name]: value,
  }));
};

  const handleRegister = async (event) => {
    event.preventDefault();
    setMessage("");

    if (formData.password !== formData.confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    if (formData.password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await axios.post(
        "http://localhost:5000/api/auth/register",
        {
          full_name: formData.full_name.trim(),
          email: formData.email.trim(),
          office_number: formData.office_number.trim(),
          floor_number: formData.floor_number.trim(),
          password: formData.password,
        }
      );

      alert(response.data.message);

      navigate("/");
    } catch (error) {
      console.error("Registration error:", error);

      setMessage(
        error.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card register-card">
        <p className="eyebrow">DSAC IT Helpdesk</p>

        <h1>Create an Account</h1>

        <p className="auth-description">
          Enter your employee and office information.
        </p>

        {message && (
          <div className="form-message form-message-error" role="alert">
            {message}
          </div>
        )}

        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label htmlFor="full_name">Full name</label>

            <input
              id="full_name"
              name="full_name"
              type="text"
              value={formData.full_name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email address</label>

            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your work email"
              autoComplete="email"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="office_number">Office number</label>

              <input
                id="office_number"
                name="office_number"
                type="text"
                value={formData.office_number}
                onChange={handleChange}
                placeholder="Example: 6"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="floor_number">Floor number</label>

              <select
                id="floor_number"
                name="floor_number"
                value={formData.floor_number}
                onChange={handleChange}
                required
              >
                <option value="">Select floor</option>
                <option value="Ground Floor">Ground Floor</option>
                <option value="First Floor">First Floor</option>
                <option value="Second Floor">Second Floor</option>
                <option value="Third Floor">Third Floor</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="password">Password</label>

              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="At least 6 characters"
                autoComplete="new-password"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">
                Confirm password
              </label>

              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Enter password again"
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          <button
            className="submit-button full-button"
            type="submit"
            disabled={submitting}
          >
            {submitting ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="auth-footer">
          Already registered? <Link to="/">Sign in here</Link>
        </p>
      </section>
    </main>
  );
}

export default Register;