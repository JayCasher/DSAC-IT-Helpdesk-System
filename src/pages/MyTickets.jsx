import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./MyTickets.css";

function MyTickets() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadTickets = async () => {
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
        const response = await axios.get(
          `http://localhost:5000/api/tickets/user/${loggedInUser.id}`
        );

        setTickets(response.data);
      } catch (error) {
        console.error("Ticket loading error:", error);

        setMessage(
          error.response?.data?.message ||
            "Your tickets could not be loaded. Check that the backend is running."
        );
      } finally {
        setLoading(false);
      }
    };

    loadTickets();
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
      return "my-ticket-status status-resolved";
    }

    if (normalizedStatus === "in progress") {
      return "my-ticket-status status-progress";
    }

    if (normalizedStatus === "closed") {
      return "my-ticket-status status-closed";
    }

    return "my-ticket-status status-pending";
  };

  const getPriorityClass = (priority) => {
    const normalizedPriority = priority?.toLowerCase();

    if (normalizedPriority === "high") {
      return "my-ticket-priority priority-high";
    }

    if (normalizedPriority === "medium") {
      return "my-ticket-priority priority-medium";
    }

    return "my-ticket-priority priority-low";
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Not available";
    }

    return new Date(dateValue).toLocaleString("en-ZA", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const ticketCounts = useMemo(() => {
    return tickets.reduce(
      (counts, ticket) => {
        counts.total += 1;

        const status = ticket.status?.toLowerCase();

        if (status === "pending") {
          counts.pending += 1;
        } else if (status === "in progress") {
          counts.inProgress += 1;
        } else if (status === "resolved") {
          counts.resolved += 1;
        } else if (status === "closed") {
          counts.closed += 1;
        }

        return counts;
      },
      {
        total: 0,
        pending: 0,
        inProgress: 0,
        resolved: 0,
        closed: 0,
      }
    );
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    return tickets.filter((ticket) => {
      const matchesSearch =
        !normalizedSearch ||
        String(ticket.ticket_id).includes(normalizedSearch) ||
        ticket.category
          ?.toLowerCase()
          .includes(normalizedSearch) ||
        ticket.description
          ?.toLowerCase()
          .includes(normalizedSearch) ||
        ticket.status
          ?.toLowerCase()
          .includes(normalizedSearch) ||
        ticket.assigned_to
          ?.toLowerCase()
          .includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "All" ||
        ticket.status === statusFilter;

      const matchesPriority =
        priorityFilter === "All" ||
        ticket.priority === priorityFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority
      );
    });
  }, [
    tickets,
    searchText,
    statusFilter,
    priorityFilter,
  ]);

  const clearFilters = () => {
    setSearchText("");
    setStatusFilter("All");
    setPriorityFilter("All");
  };

  return (
    <div className="my-tickets-page">
      <header className="my-tickets-navbar">
        <div className="my-tickets-navbar-inner">
          <Link className="my-tickets-brand" to="/dashboard">
            <span className="my-tickets-brand-mark">
              DSAC
            </span>

            <span className="my-tickets-brand-text">
              <strong>IT Helpdesk</strong>

              <small>
                Department of Sport, Arts and Culture
              </small>
            </span>
          </Link>

          <nav
            className="my-tickets-navigation"
            aria-label="Main navigation"
          >
            <Link to="/dashboard">Dashboard</Link>

            <Link to="/create-ticket">
              Create Ticket
            </Link>

            <Link className="active" to="/my-tickets">
              My Tickets
            </Link>
          </nav>

          <div className="my-tickets-account">
            <span className="my-tickets-account-avatar">
              {getInitials(user?.name)}
            </span>

            <div className="my-tickets-account-details">
              <strong>{user?.name || "Employee"}</strong>
              <small>{user?.role || "user"}</small>
            </div>

            <button
              className="my-tickets-logout"
              type="button"
              onClick={handleLogout}
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="my-tickets-main">
        <div className="my-tickets-breadcrumb">
          <Link to="/dashboard">Dashboard</Link>
          <span>/</span>
          <span>My Tickets</span>
        </div>

        <section className="my-tickets-heading">
          <div>
            <span className="my-tickets-eyebrow">
              Support request history
            </span>

            <h1>My Support Tickets</h1>

            <p>
              Search, filter, and track the progress of your
              submitted IT support requests.
            </p>
          </div>

          <Link
            className="my-tickets-create-button"
            to="/create-ticket"
          >
            <span>+</span>
            Create New Ticket
          </Link>
        </section>

        <section className="my-tickets-user-card">
          <div className="my-tickets-user-profile">
            <span className="my-tickets-large-avatar">
              {getInitials(user?.name)}
            </span>

            <div>
              <small>Requester</small>
              <strong>{user?.name || "Employee"}</strong>
              <span>{user?.email || "Email not available"}</span>
            </div>
          </div>

          <div className="my-tickets-location">
            <span className="location-letter">O</span>

            <div>
              <small>Office number</small>
              <strong>
                {user?.officeNumber || "Not provided"}
              </strong>
            </div>
          </div>

          <div className="my-tickets-location">
            <span className="location-letter">F</span>

            <div>
              <small>Floor</small>
              <strong>
                {user?.floorNumber || "Not provided"}
              </strong>
            </div>
          </div>

          <div className="my-tickets-location">
            <span className="location-letter">B</span>

            <div>
              <small>Building</small>
              <strong>Olympic Towers</strong>
            </div>
          </div>
        </section>

        {!loading && !message && (
          <section className="my-tickets-summary">
            <button
              className={`summary-card summary-total ${
                statusFilter === "All" ? "selected" : ""
              }`}
              type="button"
              onClick={() => setStatusFilter("All")}
            >
              <span>All tickets</span>
              <strong>{ticketCounts.total}</strong>
            </button>

            <button
              className={`summary-card summary-pending ${
                statusFilter === "Pending"
                  ? "selected"
                  : ""
              }`}
              type="button"
              onClick={() => setStatusFilter("Pending")}
            >
              <span>Pending</span>
              <strong>{ticketCounts.pending}</strong>
            </button>

            <button
              className={`summary-card summary-progress ${
                statusFilter === "In Progress"
                  ? "selected"
                  : ""
              }`}
              type="button"
              onClick={() => setStatusFilter("In Progress")}
            >
              <span>In progress</span>
              <strong>{ticketCounts.inProgress}</strong>
            </button>

            <button
              className={`summary-card summary-resolved ${
                statusFilter === "Resolved"
                  ? "selected"
                  : ""
              }`}
              type="button"
              onClick={() => setStatusFilter("Resolved")}
            >
              <span>Resolved</span>
              <strong>{ticketCounts.resolved}</strong>
            </button>

            <button
              className={`summary-card summary-closed ${
                statusFilter === "Closed"
                  ? "selected"
                  : ""
              }`}
              type="button"
              onClick={() => setStatusFilter("Closed")}
            >
              <span>Closed</span>
              <strong>{ticketCounts.closed}</strong>
            </button>
          </section>
        )}

        <section className="my-tickets-content-card">
          <div className="my-tickets-card-heading">
            <div>
              <span className="my-tickets-section-label">
                Ticket list
              </span>

              <h2>Submitted Requests</h2>

              <p>
                Select a ticket to view all its information.
              </p>
            </div>

            <span className="my-tickets-result-count">
              {filteredTickets.length} result
              {filteredTickets.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="my-tickets-filters">
            <div className="ticket-search-wrapper">
              <span className="search-symbol">⌕</span>

              <input
                type="search"
                value={searchText}
                onChange={(event) =>
                  setSearchText(event.target.value)
                }
                placeholder="Search ticket number, category, description, or technician"
                aria-label="Search tickets"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              aria-label="Filter by status"
            >
              <option value="All">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">
                In Progress
              </option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(event) =>
                setPriorityFilter(event.target.value)
              }
              aria-label="Filter by priority"
            >
              <option value="All">All priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>

            <button
              className="clear-filters-button"
              type="button"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          </div>

          {loading && (
            <div className="my-tickets-loading">
              <span className="my-tickets-spinner" />
              <p>Loading your support tickets...</p>
            </div>
          )}

          {!loading && message && (
            <div className="my-tickets-error">
              <strong>Tickets could not be loaded</strong>
              <span>{message}</span>
            </div>
          )}

          {!loading &&
            !message &&
            tickets.length === 0 && (
              <div className="my-tickets-empty">
                <span className="empty-ticket-icon">+</span>

                <h2>No support tickets yet</h2>

                <p>
                  Create your first ticket when you need help
                  from the ICT support team.
                </p>

                <Link to="/create-ticket">
                  Create First Ticket
                </Link>
              </div>
            )}

          {!loading &&
            !message &&
            tickets.length > 0 &&
            filteredTickets.length === 0 && (
              <div className="my-tickets-empty">
                <span className="empty-ticket-icon">⌕</span>

                <h2>No matching tickets</h2>

                <p>
                  Change your search or filters to see more
                  results.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                >
                  Clear Filters
                </button>
              </div>
            )}

          {!loading &&
            !message &&
            filteredTickets.length > 0 && (
              <div className="my-tickets-table-wrapper">
                <table className="my-tickets-table">
                  <thead>
                    <tr>
                      <th>Ticket</th>
                      <th>Category and description</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Assigned to</th>
                      <th>Created</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredTickets.map((ticket) => (
                      <tr key={ticket.ticket_id}>
                        <td>
                          <span className="ticket-id">
                            #{ticket.ticket_id}
                          </span>
                        </td>

                        <td>
                          <div className="ticket-summary">
                            <strong>
                              {ticket.category}
                            </strong>

                            <span>
                              {ticket.description}
                            </span>
                          </div>
                        </td>

                        <td>
                          <span
                            className={getPriorityClass(
                              ticket.priority
                            )}
                          >
                            {ticket.priority}
                          </span>
                        </td>

                        <td>
                          <span
                            className={getStatusClass(
                              ticket.status
                            )}
                          >
                            {ticket.status}
                          </span>
                        </td>

                        <td>
                          {ticket.assigned_to || (
                            <span className="not-assigned">
                              Not assigned
                            </span>
                          )}
                        </td>

                        <td>
                          <span className="ticket-date">
                            {formatDate(ticket.created_at)}
                          </span>
                        </td>

                        <td>
                          <button
                            className="view-ticket-button"
                            type="button"
                            onClick={() =>
                              setSelectedTicket(ticket)
                            }
                          >
                            View details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
        </section>
      </main>

      {selectedTicket && (
        <div
          className="ticket-modal-overlay"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedTicket(null);
            }
          }}
        >
          <section
            className="ticket-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ticket-details-title"
          >
            <header className="ticket-modal-header">
              <div>
                <span>Support request</span>

                <h2 id="ticket-details-title">
                  Ticket #{selectedTicket.ticket_id}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                aria-label="Close ticket details"
              >
                ×
              </button>
            </header>

            <div className="ticket-modal-body">
              <div className="modal-status-row">
                <span
                  className={getPriorityClass(
                    selectedTicket.priority
                  )}
                >
                  {selectedTicket.priority} priority
                </span>

                <span
                  className={getStatusClass(
                    selectedTicket.status
                  )}
                >
                  {selectedTicket.status}
                </span>
              </div>

              <div className="ticket-detail-grid">
                <div>
                  <small>Category</small>
                  <strong>
                    {selectedTicket.category}
                  </strong>
                </div>

                <div>
                  <small>Created</small>
                  <strong>
                    {formatDate(
                      selectedTicket.created_at
                    )}
                  </strong>
                </div>

                <div>
                  <small>Assigned technician</small>
                  <strong>
                    {selectedTicket.assigned_to ||
                      "Not assigned"}
                  </strong>
                </div>

                <div>
                  <small>Requester location</small>
                  <strong>
                    Office {user?.officeNumber || "N/A"},{" "}
                    {user?.floorNumber || "Floor not provided"}
                  </strong>
                </div>
              </div>

              <section className="ticket-detail-section">
                <h3>Problem description</h3>

                <p>{selectedTicket.description}</p>
              </section>

              <section className="ticket-detail-section resolution">
                <h3>Resolution notes</h3>

                <p>
                  {selectedTicket.resolution_notes ||
                    "The ICT technician has not added resolution notes yet."}
                </p>
              </section>
            </div>

            <footer className="ticket-modal-footer">
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
              >
                Close
              </button>
            </footer>
          </section>
        </div>
      )}

      <footer className="my-tickets-footer">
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

export default MyTickets;