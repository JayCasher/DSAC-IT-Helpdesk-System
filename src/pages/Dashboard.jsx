import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  const [statistics, setStatistics] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    closed: 0,
  });

  const [recentTickets, setRecentTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      const storedUser = localStorage.getItem("dsacUser");

      if (!storedUser) {
        navigate("/");
        return;
      }

      let loggedInUser;

      try {
        loggedInUser = JSON.parse(storedUser);
      } catch {
        localStorage.removeItem("dsacUser");
        navigate("/");
        return;
      }

      setUser(loggedInUser);

      try {
        const [statisticsResponse, ticketsResponse] =
          await Promise.all([
            axios.get(
              `http://localhost:5000/api/tickets/stats/user/${loggedInUser.id}`
            ),
            axios.get(
              `http://localhost:5000/api/tickets/user/${loggedInUser.id}`
            ),
          ]);

        setStatistics(statisticsResponse.data);
        setRecentTickets(ticketsResponse.data.slice(0, 5));
      } catch (error) {
        console.error("Dashboard loading error:", error);

        setMessage(
          error.response?.data?.message ||
            "Dashboard information could not be loaded. Check that the backend is running."
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("dsacUser");
    navigate("/");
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

  const getStatusClass = (status) => {
    const normalizedStatus = status?.toLowerCase();

    if (normalizedStatus === "resolved") {
      return "dashboard-status dashboard-status-resolved";
    }

    if (normalizedStatus === "in progress") {
      return "dashboard-status dashboard-status-progress";
    }

    if (normalizedStatus === "closed") {
      return "dashboard-status dashboard-status-closed";
    }

    return "dashboard-status dashboard-status-pending";
  };

  const getPriorityClass = (priority) => {
    const normalizedPriority = priority?.toLowerCase();

    if (normalizedPriority === "high") {
      return "dashboard-priority dashboard-priority-high";
    }

    if (normalizedPriority === "medium") {
      return "dashboard-priority dashboard-priority-medium";
    }

    return "dashboard-priority dashboard-priority-low";
  };

  const filteredTickets = recentTickets.filter((ticket) => {
  const matchesSearch =
    ticket.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ticket.ticket_id?.toString().includes(searchTerm);

  const matchesStatus =
    statusFilter === "All" ||
    ticket.status === statusFilter;

  return matchesSearch && matchesStatus;
});

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Not available";
    }

    return new Date(dateValue).toLocaleDateString("en-ZA", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="dsac-dashboard-page">
      <header className="dashboard-navbar">
        <div className="dashboard-navbar-inner">
          <Link className="dashboard-brand" to="/dashboard">
            <span className="dashboard-brand-mark">DSAC</span>

            <span className="dashboard-brand-text">
              <strong>IT Helpdesk</strong>

              <small>
                Department of Sport, Arts and Culture
              </small>
            </span>
          </Link>

          <nav
            className="dashboard-navigation"
            aria-label="Main navigation"
          >
            <Link className="active" to="/dashboard">
              Dashboard
            </Link>

            <Link to="/create-ticket">
              Create Ticket
            </Link>

            <Link to="/my-tickets">
              My Tickets
            </Link>
          </nav>

          <div className="dashboard-account">
            <span className="dashboard-account-avatar">
              {getInitials(user?.name)}
            </span>

            <div className="dashboard-account-details">
              <strong>{user?.name || "Employee"}</strong>

              <small>{user?.role || "user"}</small>
            </div>

            <button
              className="dashboard-logout-button"
              type="button"
              onClick={handleLogout}
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="dashboard-welcome">
          <div>
            <span className="dashboard-eyebrow">
              Employee support portal
            </span>

            <h1>
              Welcome back
              {user?.name ? `, ${user.name}` : ""}
            </h1>

            <p>
              Create and monitor IT support requests for
              hardware, software, printers, networks, Wi-Fi,
              Microsoft 365, accounts, and VoIP phones.
            </p>
          </div>

          <Link
            className="dashboard-create-button"
            to="/create-ticket"
          >
            <span className="dashboard-create-symbol">+</span>
            Create New Ticket
          </Link>
        </section>

        <section className="dashboard-user-location">
          <div className="dashboard-location-profile">
            <span className="dashboard-large-avatar">
              {getInitials(user?.name)}
            </span>

            <div>
              <small>Signed in as</small>
              <strong>{user?.name || "Employee"}</strong>
              <span>{user?.email || "Email not available"}</span>
            </div>
          </div>

          <div className="dashboard-location-item">
            <span className="dashboard-location-icon">O</span>

            <div>
              <small>Office number</small>
              <strong>
                {user?.officeNumber || "Not provided"}
              </strong>
            </div>
          </div>

          <div className="dashboard-location-item">
            <span className="dashboard-location-icon">F</span>

            <div>
              <small>Floor</small>
              <strong>
                {user?.floorNumber || "Not provided"}
              </strong>
            </div>
          </div>

          <div className="dashboard-location-item">
            <span className="dashboard-location-icon">L</span>

            <div>
              <small>Building</small>
              <strong>Olympic Towers</strong>
            </div>
          </div>
        </section>

        {loading && (
          <section className="dashboard-loading">
            <span className="dashboard-spinner" />
            <p>Loading dashboard information...</p>
          </section>
        )}

        {!loading && message && (
          <section className="dashboard-error-message">
            <strong>Dashboard could not be loaded</strong>
            <span>{message}</span>
          </section>
        )}

        {!loading && !message && (
          <>
            <section className="dashboard-statistics">
              <article className="dashboard-stat-card stat-total">
                <div className="stat-icon">T</div>

                <div>
                  <span>Total tickets</span>
                  <strong>{statistics.total}</strong>
                  <small>All support requests</small>
                </div>
              </article>

              <article className="dashboard-stat-card stat-pending">
                <div className="stat-icon">P</div>

                <div>
                  <span>Pending</span>
                  <strong>{statistics.pending}</strong>
                  <small>Waiting for assistance</small>
                </div>
              </article>

              <article className="dashboard-stat-card stat-progress">
                <div className="stat-icon">I</div>

                <div>
                  <span>In progress</span>
                  <strong>{statistics.inProgress}</strong>
                  <small>Currently being handled</small>
                </div>
              </article>

              <article className="dashboard-stat-card stat-resolved">
                <div className="stat-icon">R</div>

                <div>
                  <span>Resolved</span>
                  <strong>{statistics.resolved}</strong>
                  <small>Successfully completed</small>
                </div>
              </article>
            </section>

            <div className="dashboard-content-grid">
              <section className="dashboard-recent-card">
                <div className="dashboard-section-heading">
                  <div>
                    <span className="dashboard-section-label">
                      Latest activity
                    </span>

                    <h2>Recent Support Tickets</h2>

                    <p>
                      Your five most recently submitted support
                      requests.
                    </p>
                    <div className="dashboard-ticket-controls">
  <input
    type="text"
    placeholder="Search ticket..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
    className="dashboard-search"
  />

  <select
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
    className="dashboard-filter"
  >
    <option value="All">All Statuses</option>
    <option value="Pending">Pending</option>
    <option value="In Progress">In Progress</option>
    <option value="Resolved">Resolved</option>
  </select>
</div>
                  </div>

                  <Link
                    className="dashboard-view-all"
                    to="/my-tickets"
                  >
                    View All Tickets
                  </Link>
                </div>

                {recentTickets.length === 0 ? (
                  <div className="dashboard-empty-state">
                    <div className="dashboard-empty-icon">+</div>

                    <h3>No tickets submitted yet</h3>

                    <p>
                      Create your first support ticket when you
                      need assistance from the ICT team.
                    </p>

                    <Link
                      className="dashboard-empty-button"
                      to="/create-ticket"
                    >
                      Create First Ticket
                    </Link>
                  </div>
                ) : (
                  <div className="dashboard-table-wrapper">
                    <table className="dashboard-ticket-table">
                      <thead>
                        <tr>
                          <th>Ticket</th>
                          <th>Category</th>
                          <th>Priority</th>
                          <th>Status</th>
                          <th>Created</th>
                        </tr>
                      </thead>

<tbody>
  {filteredTickets.length > 0 ? (
    filteredTickets.map((ticket) => (
      <tr key={ticket.ticket_id}>
        <td>
          <span className="dashboard-ticket-number">
            #{ticket.ticket_id}
          </span>
        </td>

        <td>
          <strong>{ticket.category}</strong>
        </td>

        <td>
          <span className={getPriorityClass(ticket.priority)}>
            {ticket.priority}
          </span>
        </td>

        <td>
          <span className={getStatusClass(ticket.status)}>
            {ticket.status}
          </span>
        </td>

        <td>{formatDate(ticket.created_at)}</td>
      </tr>
    ))
  ) : (
    <tr>
      <td colSpan="5" style={{ textAlign: "center", padding: "30px" }}>
        No tickets found
      </td>
    </tr>
  )}
</tbody>
                    </table>
                  </div>
                )}
              </section>

              <aside className="dashboard-side-column">
                <section className="dashboard-quick-card">
                  <div className="dashboard-section-heading compact">
                    <div>
                      <span className="dashboard-section-label">
                        Shortcuts
                      </span>

                      <h2>Quick Actions</h2>
                    </div>
                  </div>

                  <Link
                    className="dashboard-action-item"
                    to="/create-ticket"
                  >
                    <span className="dashboard-action-icon">
                      +
                    </span>

                    <span>
                      <strong>Create Ticket</strong>
                      <small>
                        Report a new IT problem
                      </small>
                    </span>

                    <span className="dashboard-action-arrow">
                      →
                    </span>
                  </Link>

                  <Link
                    className="dashboard-action-item"
                    to="/my-tickets"
                  >
                    <span className="dashboard-action-icon">
                      #
                    </span>

                    <span>
                      <strong>My Tickets</strong>
                      <small>
                        Track existing requests
                      </small>
                    </span>

                    <span className="dashboard-action-arrow">
                      →
                    </span>
                  </Link>
                </section>

                <section className="dashboard-help-card">
                  <span className="dashboard-help-icon">i</span>

                  <div>
                    <h2>Before reporting a problem</h2>

                    <ul>
                      <li>Restart the affected device once.</li>
                      <li>Check cables and power connections.</li>
                      <li>Write down any error message.</li>
                      <li>Never include a password in a ticket.</li>
                    </ul>
                  </div>
                </section>

                <section className="dashboard-support-card">
                  <span>ICT support location</span>
                  <strong>Olympic Towers, Polokwane</strong>
                  <p>
                    Select High priority only when work cannot
                    continue or a critical service is unavailable.
                  </p>
                </section>
              </aside>
            </div>
          </>
        )}
      </main>

      <footer className="dashboard-footer">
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

export default Dashboard;

