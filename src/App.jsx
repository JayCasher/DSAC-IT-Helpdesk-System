import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CreateTicket from "./pages/CreateTicket";
import MyTickets from "./pages/MyTickets";
import TechnicianDashboard from "./pages/TechnicianDashboard";

function EmployeeRoute({ children }) {
  const storedUser = localStorage.getItem("dsacUser");

  if (!storedUser) {
    return <Navigate to="/" replace />;
  }

  try {
    const user = JSON.parse(storedUser);

    if (
      user.role === "technician" ||
      user.role === "admin"
    ) {
      return (
        <Navigate to="/technician" replace />
      );
    }

    return children;
  } catch {
    localStorage.removeItem("dsacUser");
    return <Navigate to="/" replace />;
  }
}

function TechnicianRoute({ children }) {
  const storedUser = localStorage.getItem("dsacUser");

  if (!storedUser) {
    return <Navigate to="/" replace />;
  }

  try {
    const user = JSON.parse(storedUser);

    if (
      user.role !== "technician" &&
      user.role !== "admin"
    ) {
      return <Navigate to="/dashboard" replace />;
    }

    return children;
  } catch {
    localStorage.removeItem("dsacUser");
    return <Navigate to="/" replace />;
  }
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/dashboard"
          element={
            <EmployeeRoute>
              <Dashboard />
            </EmployeeRoute>
          }
        />

        <Route
          path="/create-ticket"
          element={
            <EmployeeRoute>
              <CreateTicket />
            </EmployeeRoute>
          }
        />

        <Route
          path="/my-tickets"
          element={
            <EmployeeRoute>
              <MyTickets />
            </EmployeeRoute>
          }
        />

        <Route
          path="/technician"
          element={
            <TechnicianRoute>
              <TechnicianDashboard />
            </TechnicianRoute>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;