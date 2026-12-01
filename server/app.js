require("dotenv").config();

const express = require("express");
const cors = require("cors");

const db = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const ticketRoutes = require("./routes/ticketRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Home Route
 app.get("/", (req, res) => {
  res.json({
    message: "DSAC Helpdesk API Running",
  });
 });

// Users Route
app.get("/users", (req, res) => {
  db.query("SELECT * FROM users", (err, results) => {
    if (err) {
     console.error("Error fetching users:", err);
     return res.status(500).json({
error: "Internal Server Error",
   });
  }

   res.json(results);
  });
 });

// Authentication Routes
app.use("/api/auth", authRoutes);

// Ticket Routes
app.use("/api/tickets", ticketRoutes);

// Server Port
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
   console.log(`Server is running on port ${PORT}`);
});