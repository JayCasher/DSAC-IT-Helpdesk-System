import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./CreateTicket.css";

function CreateTicket() {
  const navigate = useNavigate();

  const storedUser = localStorage.getItem("dsacUser");

  let loggedInUser = null;

  try {
    loggedInUser = storedUser ? JSON.parse(storedUser) : null;
  } catch {
    localStorage.removeItem("dsacUser");
  }

  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);

  const analyseTicket = () => {
  const text = description.toLowerCase();

  let category = "General Support";
  let priority = "Low";
  let reason =
    "No specific issue keywords were found.";

  if (
    text.includes("password") ||
    text.includes("login") ||
    text.includes("account locked") ||
    text.includes("sign in")
  ) {
    category = "Account Access";
    priority = "High";
    reason =
      "The issue appears related to account access or authentication.";
  } else if (
    text.includes("printer") ||
    text.includes("printing")
  ) {
    category = "Printer";
    priority = "Medium";
    reason =
      "The issue appears related to printer services.";
  } else if (
    text.includes("internet") ||
    text.includes("wifi") ||
    text.includes("network")
  ) {
    category = "Network";
    priority = "High";
    reason =
      "The issue appears to affect network connectivity.";
  } else if (
    text.includes("email") ||
    text.includes("outlook")
  ) {
    category = "Email";
    priority = "Medium";
    reason =
      "The issue appears related to email communication.";
  } else if (
  text.includes("computer") ||
  text.includes("laptop") ||
  text.includes("pc")
) {
  category = "Computer";
  priority = "Medium";
  reason =
    "The issue appears related to workstation hardware.";
} else if (
  text.includes("phone") ||
  text.includes("telephone") ||
  text.includes("extension") ||
  text.includes("call") ||
  text.includes("dial tone") ||
  text.includes("voip")
) {
  category = "Telephone or extension";
  priority = "Medium";
  reason =
    "The issue appears related to telephone or extension services.";
}

  setCategory(category);
  setPriority(priority);

  setAiSuggestion({
    category,
    priority,
    reason,
  });
};

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage("");
    setMessageType("");

    if (!loggedInUser) {
      setMessage("Please sign in before creating a ticket.");
      setMessageType("error");

      setTimeout(() => {
        navigate("/");
      }, 1500);

      return;
    }

    if (!category || !description.trim() || !priority) {
      setMessage("Please complete all the required fields.");
      setMessageType("error");
      return;
    }

    if (description.trim().length < 10) {
      setMessage(
        "Please provide at least 10 characters in the problem description."
      );
      setMessageType("error");
      return;
    }

    try {
      setSubmitting(true);

      const response = await axios.post(
        "http://localhost:5000/api/tickets/create",
        {
          user_id: loggedInUser.id,
          category,
          description: description.trim(),
          priority,
        }
      );

      setMessage(response.data.message);
      setMessageType("success");

      setCategory("");
      setDescription("");
      setPriority("");
    } catch (error) {
      console.error("Ticket creation error:", error);

      setMessage(
        error.response?.data?.message ||
          "The ticket could not be created. Make sure the backend is running."
      );

      setMessageType("error");
    } finally {
      setSubmitting(false);
    }
  };

  const getInitials = (name) => {
    if (!name) {
      return "DS";
    }

    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");
  };

  return (
    <div className="create-ticket-page">
      <header className="ticket-navbar">
        <div className="ticket-navbar-inner">
          <Link className="ticket-brand" to="/dashboard">
            <span className="ticket-brand-mark">DSAC</span>

            <span className="ticket-brand-text">
              <strong>IT Helpdesk</strong>
              <small>
                Department of Sport, Arts and Culture
              </small>
            </span>
          </Link>

          <nav className="ticket-nav-links">
            <Link to="/dashboard">Dashboard</Link>

            <Link className="active" to="/create-ticket">
              Create Ticket
            </Link>

            <Link to="/my-tickets">My Tickets</Link>
          </nav>

          <div className="ticket-user-menu">
            <span className="ticket-user-avatar">
              {getInitials(loggedInUser?.name)}
            </span>

            <span className="ticket-user-name">
              {loggedInUser?.name || "Employee"}
            </span>
          </div>
        </div>
      </header>

      <main className="create-ticket-main">
        <div className="ticket-breadcrumb">
          <Link to="/dashboard">Dashboard</Link>
          <span>/</span>
          <span>Create Ticket</span>
        </div>

        <section className="ticket-page-heading">
          <div>
            <span className="ticket-page-label">
              New support request
            </span>

            <h1>Create an IT Support Ticket</h1>

            <p>
              Give the ICT team enough information to
              understand, locate, and resolve the problem.
            </p>
          </div>

          <Link className="dashboard-button" to="/dashboard">
            Back to Dashboard
          </Link>
        </section>

        <div className="ticket-layout">
          <section className="ticket-form-card">
            <div className="card-heading">
              <div className="card-heading-number">1</div>

              <div>
                <h2>Requester information</h2>

                <p>
                  Confirm who needs assistance and where the
                  employee is located.
                </p>
              </div>
            </div>

            <div className="requester-information">
              <div className="requester-main">
                <span className="requester-avatar">
                  {getInitials(loggedInUser?.name)}
                </span>

                <div>
                  <small>Requester</small>

                  <strong>
                    {loggedInUser?.name || "Not available"}
                  </strong>

                  <span>
                    {loggedInUser?.email || "Email not available"}
                  </span>
                </div>
              </div>

              <div className="location-detail">
                <span className="detail-icon">O</span>

                <div>
                  <small>Office number</small>

                  <strong>
                    {loggedInUser?.officeNumber ||
                      "Not provided"}
                  </strong>
                </div>
              </div>

              <div className="location-detail">
                <span className="detail-icon">F</span>

                <div>
                  <small>Floor</small>

                  <strong>
                    {loggedInUser?.floorNumber ||
                      "Not provided"}
                  </strong>
                </div>
              </div>
            </div>

            <div className="section-divider" />

            <div className="card-heading">
              <div className="card-heading-number">2</div>

              <div>
                <h2>Problem details</h2>

                <p>
                  Describe the issue and select the correct
                  priority.
                </p>
              </div>
            </div>

            {message && (
              <div
                className={`ticket-alert ticket-alert-${messageType}`}
                role="status"
              >
                <span className="alert-symbol">
                  {messageType === "success" ? "✓" : "!"}
                </span>

                <span>{message}</span>
              </div>
            )}

            <form
              className="support-ticket-form"
              onSubmit={handleSubmit}
            >
              <div className="ticket-field">
                <label htmlFor="category">
                  Problem category
                  <span className="required-mark">*</span>
                </label>

                <select
                  id="category"
                  value={category}
                  onChange={(event) =>
                    setCategory(event.target.value)
                  }
                  required
                >
                  <option value="">
                    Select the type of problem
                  </option>
                  <option value="Hardware">
                    Computer or hardware
                  </option>
                  <option value="Software">
                    Software or application
                  </option>
                  <option value="Printer">
                    Printer or scanner
                  </option>
                  <option value="LAN">
                    Network or LAN connection
                  </option>
                  <option value="Wi-Fi">
                    Wi-Fi connection
                  </option>
                  <option value="Telephone or extension">
                    Telephone or extension
                  </option>
                  <option value="Microsoft 365">
                    Microsoft 365
                  </option>
                  <option value="Account Access">
                    Account or password
                  </option>
                  <option value="Other">Other problem</option>
                </select>
              </div>

              <div className="ticket-field">
                <div className="field-label-row">
                  <label htmlFor="description">
                    Problem description
                    <span className="required-mark">*</span>
                  </label>

                  <span>
                    {description.length}/1000
                  </span>
                </div>

                <textarea
                  id="description"
                  rows="7"
                  maxLength="1000"
                  value={description}
                  onChange={(event) =>
                    setDescription(event.target.value)
                  }
                  placeholder="Explain what happened, which device or system is affected, any error message shown, and when the problem started."
                  required
                />

                <small className="field-help">
                  Example: The HP printer in Office 6 shows
                  “offline” and has not printed since this
                  morning.
                </small>
              </div>

              <div className="ticket-field">
                <label>
                  Priority
                  <span className="required-mark">*</span>
                </label>

                <div className="priority-options">
                  <label
                    className={`priority-option priority-low ${
                      priority === "Low" ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="priority"
                      value="Low"
                      checked={priority === "Low"}
                      onChange={(event) =>
                        setPriority(event.target.value)
                      }
                    />

                    <span className="priority-dot" />

                    <span>
                      <strong>Low</strong>
                      <small>Work can continue normally</small>
                    </span>
                  </label>

                  <label
                    className={`priority-option priority-medium ${
                      priority === "Medium" ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="priority"
                      value="Medium"
                      checked={priority === "Medium"}
                      onChange={(event) =>
                        setPriority(event.target.value)
                      }
                    />

                    <span className="priority-dot" />

                    <span>
                      <strong>Medium</strong>
                      <small>Work is affected or delayed</small>
                    </span>
                  </label>

                  <label
                    className={`priority-option priority-high ${
                      priority === "High" ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="priority"
                      value="High"
                      checked={priority === "High"}
                      onChange={(event) =>
                        setPriority(event.target.value)
                      }
                    />

                    <span className="priority-dot" />

                    <span>
                      <strong>High</strong>
                      <small>Work cannot continue</small>
                    </span>
                  </label>
                </div>
              </div>

              <div className="ticket-form-actions">
                <Link
                  className="cancel-ticket-button"
                  to="/dashboard"
                >
                  Cancel
                </Link>

<button
  type="button"
  className="ai-button"
  onClick={analyseTicket}
>
  ✨ AI Analyse Ticket
</button>

{aiSuggestion && (
  <div className="ai-suggestion">
    <h3>AI Recommendation</h3>

    <p>
      <strong>Suggested Category:</strong>{" "}
      {aiSuggestion.category}
    </p>

    <p>
      <strong>Suggested Priority:</strong>{" "}
      {aiSuggestion.priority}
    </p>

    <p>
      <strong>Reason:</strong>{" "}
      {aiSuggestion.reason}
    </p>
  </div>
)}

                <button
                  className="submit-ticket-button"
                  type="submit"
                  disabled={submitting}
                >
                  <span>
                    {submitting ? "Submitting..." : "Submit Ticket"}
                  </span>

                  {!submitting && <span aria-hidden="true">→</span>}
                </button>
              </div>
            </form>
          </section>

          <aside className="ticket-side-panel">
            <section className="help-card">
              <span className="help-card-icon">i</span>

              <div>
                <h2>Before submitting</h2>

                <ul>
                  <li>Check that all cables are connected.</li>
                  <li>Restart the affected device once.</li>
                  <li>Record any error message displayed.</li>
                  <li>
                    Do not include your password in the
                    description.
                  </li>
                </ul>
              </div>
            </section>

            <section className="priority-guide">
              <h2>Priority guide</h2>

              <div>
                <span className="guide-dot guide-low" />

                <p>
                  <strong>Low</strong>
                  General request or minor inconvenience.
                </p>
              </div>

              <div>
                <span className="guide-dot guide-medium" />

                <p>
                  <strong>Medium</strong>
                  Work can continue, but productivity is affected.
                </p>
              </div>

              <div>
                <span className="guide-dot guide-high" />

                <p>
                  <strong>High</strong>
                  A critical service or task cannot continue.
                </p>
              </div>
            </section>

            <section className="support-note">
              <strong>Need urgent assistance?</strong>

              <p>
                Submit the ticket as High priority and contact the
                ICT support office using the department’s approved
                communication channel.
              </p>
            </section>
          </aside>
        </div>
      </main>

      <footer className="ticket-footer">
        <div>
          <strong>DSAC IT Helpdesk</strong>

          <span>
            Department of Sport, Arts and Culture
          </span>
        </div>

        <span>Olympic Towers, Polokwane</span>
      </footer>
    </div>
  );
}

export default CreateTicket;