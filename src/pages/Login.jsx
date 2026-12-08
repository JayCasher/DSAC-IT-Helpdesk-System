import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!email.trim() || !password) {
      setMessage("Please enter your email and password.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await axios.post(
        "http://localhost:5000/api/auth/login",
        {
          email: email.trim(),
          password,
        }
      );

      const loggedInUser = response.data.user;

      localStorage.setItem(
        "dsacUser",
        JSON.stringify(loggedInUser)
      );

      if (
        loggedInUser.role === "technician" ||
        loggedInUser.role === "admin"
      ) {
        navigate("/technician");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Login error:", error);

      setMessage(
        error.response?.data?.message ||
          "Login failed. Check your email and password."
      );
    } finally {
      setSubmitting(false);
    }
  };

 return (
  <main className="auth-page">

   <header className="login-topbar">

  <div className="login-topbar-inner">

<div className="login-brand">

  <div className="login-brand-mark">
    DSAC
  </div>

  <div className="login-logo">

    <strong>IT Helpdesk System</strong>

    <small>
      Department of Sport, Arts and Culture
    </small>

  </div>

</div>

    <div className="login-links">
      <Link to="/">Login</Link>
      <Link to="/register">Register</Link>
    </div>

  </div>

</header>

    <div className="login-layout">

      <section className="login-welcome">

  <span className="login-badge">
    Department of Sport, Arts and Culture
  </span>

  <p className="hero-tagline">
    Digital Support Platform
  </p>

  <h1>
    Welcome to the DSAC IT Helpdesk System
  </h1>

        <p>
          A centralized platform for employees to report,
          monitor and manage ICT support requests across
          the Department of Sport, Arts and Culture.
        </p>

        <div className="login-features">

          <div className="feature-item">
            ✅ Submit support requests instantly
          </div>

          <div className="feature-item">
            ✅ Track ticket progress in real time
          </div>

          <div className="feature-item">
            ✅ Faster IT issue resolution
          </div>

          <div className="feature-item">
            ✅ Secure employee support portal
          </div>

        </div>

        <div className="system-info">
          Olympic Towers • Polokwane
        </div>

      </section>

      <section className="auth-card">

        <p className="eyebrow">
          DSAC IT HELPDESK
        </p>

        <h2>Welcome Back</h2>

        <p className="auth-description">
          Sign in to submit and track support requests.
        </p>

        {message && (
          <div
            className="form-message form-message-error"
            role="alert"
          >
            {message}
          </div>
        )}

        <form onSubmit={handleLogin}>

          <div className="form-group">

            <label htmlFor="email">
              Email Address
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="Enter your work email"
              required
            />

          </div>

          <div className="form-group">

            <label htmlFor="password">
              Password
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              placeholder="Enter your password"
              required
            />

          </div>

          <button
            className="submit-button full-button"
            type="submit"
            disabled={submitting}
          >
            {submitting
              ? "Signing In..."
              : "Sign In"}
          </button>

        </form>

        <p className="auth-footer">
          Do not have an account?{" "}
          <Link to="/register">
            Register here
          </Link>
        </p>

      </section>

    </div>

  </main>
);
}

export default Login;