import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./TechnicianDashboard.css";

function TechnicianDashboard() {
  const navigate = useNavigate();

  const [technician, setTechnician] = useState(null);
  const [tickets, setTickets] = useState([]);
const [technicianStats, setTechnicianStats] = useState([]);
const [loading, setLoading] = useState(true);

  const loadTickets = async () => {
    try {
const [ticketsResponse, performanceResponse] =
  await Promise.all([
    axios.get("http://localhost:5000/api/tickets"),
    axios.get(
      "http://localhost:5000/api/tickets/technician-performance"
    ),
  ]);

setTickets(ticketsResponse.data);
setTechnicianStats(performanceResponse.data);
    } catch (error) {
      console.error(error);
      alert("Could not load tickets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("dsacUser");

    if (!storedUser) {
      navigate("/");
      return;
    }

    const user = JSON.parse(storedUser);

    if (
      user.role !== "technician" &&
      user.role !== "admin"
    ) {
      navigate("/dashboard");
      return;
    }

    setTechnician(user);
    loadTickets();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("dsacUser");
    navigate("/");
  };

  const assignTicket = async (ticketId) => {
    try {
      await axios.put(
        `http://localhost:5000/api/tickets/assign/${ticketId}`,
        {
          assigned_to: technician.name,
        }
      );

      alert("Ticket assigned successfully");
      loadTickets();
    } catch (error) {
      console.error(error);
      alert("Could not assign ticket");
    }
  };

  const resolveTicket = async (ticketId) => {
    const resolutionNotes = prompt(
      "Enter resolution notes:"
    );

    if (!resolutionNotes) {
      return;
    }

    try {
      await axios.put(
        `http://localhost:5000/api/tickets/resolve/${ticketId}`,
        {
          resolution_notes: resolutionNotes,
        }
      );

      alert("Ticket resolved successfully");
      loadTickets();
    } catch (error) {
      console.error(error);
      alert("Could not resolve ticket");
    }
  };

  const totalTickets = tickets.length;

  const pendingTickets = tickets.filter(
    (ticket) => ticket.status === "Pending"
  ).length;

  const inProgressTickets = tickets.filter(
    (ticket) => ticket.status === "In Progress"
  ).length;

  const resolvedTickets = tickets.filter(
    (ticket) => ticket.status === "Resolved"
  ).length;

  const highPriorityTickets = tickets.filter(
    (ticket) => ticket.priority === "High"
  ).length;

  return (
    <div className="technician-page">
      <header className="technician-navbar">
        <div className="technician-navbar-inner">
          <div className="technician-brand">
            <div className="technician-brand-mark">
              DSAC
            </div>

            <div className="technician-brand-text">
              <strong>IT Helpdesk</strong>
              <small>
                Department of Sport, Arts and Culture
              </small>
            </div>
          </div>

          <div className="technician-account">
            <div className="technician-avatar">
              {technician?.name
                ? technician.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .substring(0, 2)
                    .toUpperCase()
                : "IT"}
            </div>

            <div>
              <strong>
                {technician?.name || "Technician"}
              </strong>

              <small>
                {technician?.role || "technician"}
              </small>
            </div>

            <button
              type="button"
              onClick={handleLogout}
            >
              Log Out
            </button>
          </div>
        </div>
      </header>

      <main className="technician-main">
        <section className="technician-heading">
          <div>
            <span>TECHNICIAN SUPPORT PORTAL</span>

            <h1>
              Welcome back,{" "}
              {technician?.name || "Technician"}
            </h1>

            <p>
              Manage, assign and resolve support
              tickets submitted by employees.
            </p>
          </div>

          <button
            className="refresh-tickets-button"
            onClick={loadTickets}
          >
            Refresh Tickets
          </button>
        </section>

        <section className="technician-statistics">
          <div className="technician-stat stat-all">
            <span>Total Tickets</span>
            <strong>{totalTickets}</strong>
            <small>
              All support requests
            </small>
          </div>

          <div className="technician-stat stat-waiting">
            <span>Pending</span>
            <strong>{pendingTickets}</strong>
            <small>
              Waiting for assistance
            </small>
          </div>

          <div className="technician-stat stat-working">
            <span>In Progress</span>
            <strong>{inProgressTickets}</strong>
            <small>
              Currently being handled
            </small>
          </div>

          <div className="technician-stat stat-done">
            <span>Resolved</span>
            <strong>{resolvedTickets}</strong>
            <small>
              Successfully completed
            </small>
          </div>

          <div className="technician-stat stat-urgent">
            <span>High Priority</span>
            <strong>
              {highPriorityTickets}
            </strong>
            <small>
              Requires attention
            </small>
          </div>
        </section>

        <section className="technician-leaderboard-card">

  <div className="technician-card-heading">

    <div>
      <span>PERFORMANCE</span>
      <h2>Technician Leaderboard</h2>
      <p>Resolved ticket statistics.</p>
    </div>

  </div>

  {technicianStats.length > 0 ? (

    <table className="technician-table">

      <thead>
        <tr>
          <th>Rank</th>
          <th>Technician</th>
          <th>Resolved Tickets</th>
        </tr>
      </thead>

      <tbody>

        {technicianStats.map((tech, index) => (

          <tr key={index}>

            <td>
              {index === 0
                ? "🥇"
                : index === 1
                ? "🥈"
                : index === 2
                ? "🥉"
                : index + 1}
            </td>

            <td>{tech.assigned_to}</td>

            <td>
              <strong>
                {tech.resolved_count}
              </strong>
            </td>

          </tr>

        ))}

      </tbody>

    </table>

  ) : (

    <p>No technician statistics available.</p>

  )}

</section>

        <section className="technician-ticket-card">
          <div className="technician-card-heading">
            <div>
              <span>LATEST ACTIVITY</span>

              <h2>
                Recent Support Tickets
              </h2>

              <p>
                Manage employee support
                requests.
              </p>
            </div>

            <strong>
              {tickets.length} Tickets
            </strong>
          </div>

          <div className="technician-table-wrapper">
            {loading ? (
              <div className="technician-loading">
                Loading tickets...
              </div>
            ) : (
              <table className="technician-table">
                <thead>
                  <tr>
                    <th>Ticket</th>
                    <th>Requester</th>
                    <th>Location</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Assigned To</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {tickets.map((ticket) => (
                    <tr key={ticket.ticket_id}>
                      <td>
                        <strong className="technician-ticket-id">
                          #
                          {ticket.ticket_id}
                        </strong>
                      </td>

                      <td>
                        <div className="requester-cell">
                          <strong>
                            {
                              ticket.requester_name
                            }
                          </strong>
                        </div>
                      </td>

                      <td>
                        <div className="location-cell">
                          <strong>
                            Office{" "}
                            {
                              ticket.office_number
                            }
                          </strong>

                          <span>
                            {
                              ticket.floor_number
                            }
                          </span>
                        </div>
                      </td>

                      <td>
                        {ticket.category}
                      </td>

                      <td>
                        <span
                          className={`technician-priority ${
                            ticket.priority ===
                            "High"
                              ? "technician-high"
                              : ticket.priority ===
                                "Medium"
                              ? "technician-medium"
                              : "technician-low"
                          }`}
                        >
                          {ticket.priority}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`technician-status ${
                            ticket.status ===
                            "Pending"
                              ? "technician-pending"
                              : ticket.status ===
                                "In Progress"
                              ? "technician-progress"
                              : ticket.status ===
                                "Resolved"
                              ? "technician-resolved"
                              : "technician-closed"
                          }`}
                        >
                          {ticket.status}
                        </span>
                      </td>

                      <td>
                        {ticket.assigned_to ? (
                          ticket.assigned_to
                        ) : (
                          <span className="unassigned-text">
                            Not Assigned
                          </span>
                        )}
                      </td>

                      <td>
                        {!ticket.assigned_to && (
                          <button
                            className="manage-ticket-button"
                            onClick={() =>
                              assignTicket(
                                ticket.ticket_id
                              )
                            }
                          >
                            Assign
                          </button>
                        )}

                        {ticket.status !==
                          "Resolved" && (
                          <button
                            className="manage-ticket-button"
                            style={{
                              marginLeft:
                                "6px",
                            }}
                            onClick={() =>
                              resolveTicket(
                                ticket.ticket_id
                              )
                            }
                          >
                            Resolve
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default TechnicianDashboard;