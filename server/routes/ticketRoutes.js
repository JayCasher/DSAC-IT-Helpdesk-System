const express = require("express");
const db = require("../config/db");

const router = express.Router();

console.log("Ticket routes loaded");

// Create a new support ticket
router.post("/create", (req, res) => {
  const {
    user_id,
    category,
    description,
    priority,
  } = req.body;

  if (
    !user_id ||
    !category ||
    !description ||
    !priority
  ) {
    return res.status(400).json({
      message: "All fields are required",
    });
  }

  const sql = `
    INSERT INTO tickets (
      user_id,
      category,
      description,
      priority,
      status
    )
    VALUES (?, ?, ?, ?, 'Pending')
  `;

  db.query(
    sql,
    [
      user_id,
      category,
      description,
      priority,
    ],
    (err, result) => {
      if (err) {
        console.error(
          "Ticket creation error:",
          err
        );

        return res.status(500).json({
          message:
            "Could not create support ticket",
        });
      }

      res.status(201).json({
        message:
          "Support ticket created successfully",
        ticketId: result.insertId,
      });
    }
  );
});

// Get all tickets with requester information
router.get("/", (req, res) => {
  const sql = `
    SELECT
      tickets.ticket_id,
      tickets.user_id,
      tickets.category,
      tickets.description,
      tickets.priority,
      tickets.status,
      tickets.assigned_to,
      tickets.resolution_notes,
      tickets.created_at,
      users.full_name AS requester_name,
      users.email AS requester_email,
      users.office_number,
      users.floor_number
    FROM tickets
    INNER JOIN users
      ON tickets.user_id = users.user_id
    ORDER BY tickets.created_at DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error loading all tickets:", err);

      return res.status(500).json({
        message: "Could not load support tickets",
      });
    }

    res.json(results);
  });
});

// Assign a ticket to a technician
router.put("/assign/:id", (req, res) => {
  const ticketId = req.params.id;
  const { assigned_to } = req.body;

  if (!assigned_to || !assigned_to.trim()) {
    return res.status(400).json({
      message: "Technician name is required",
    });
  }

  const sql = `
    UPDATE tickets
    SET
      assigned_to = ?,
      status = CASE
        WHEN status = 'Pending' THEN 'In Progress'
        ELSE status
      END
    WHERE ticket_id = ?
  `;

  db.query(
    sql,
    [assigned_to.trim(), ticketId],
    (err, result) => {
      if (err) {
        console.error("Ticket assignment error:", err);

        return res.status(500).json({
          message: "Could not assign the ticket",
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Ticket not found",
        });
      }

      res.json({
        message:
          "Ticket assigned and moved to In Progress",
      });
    }
  );
});

// Resolve a ticket and save resolution notes
router.put("/resolve/:id", (req, res) => {
  const ticketId = req.params.id;
  const { resolution_notes } = req.body;

  if (!resolution_notes || !resolution_notes.trim()) {
    return res.status(400).json({
      message: "Resolution notes are required",
    });
  }

  if (resolution_notes.trim().length < 10) {
    return res.status(400).json({
      message:
        "Resolution notes must contain at least 10 characters",
    });
  }

  const sql = `
    UPDATE tickets
    SET
      status = 'Resolved',
      resolution_notes = ?
    WHERE ticket_id = ?
  `;

  db.query(
    sql,
    [resolution_notes.trim(), ticketId],
    (err, result) => {
      if (err) {
        console.error("Ticket resolution error:", err);

        return res.status(500).json({
          message: "Could not resolve the ticket",
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Ticket not found",
        });
      }

      res.json({
        message: "Ticket resolved successfully",
      });
    }
  );
});

// Get dashboard statistics for one user
router.get("/stats/user/:id", (req, res) => {
  const userId = req.params.id;

  const sql = `
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pending,
      SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) AS inProgress,
      SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) AS resolved,
      SUM(CASE WHEN status = 'Closed' THEN 1 ELSE 0 END) AS closed
    FROM tickets
    WHERE user_id = ?
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error(
        "Error loading ticket statistics:",
        err
      );

      return res.status(500).json({
        message:
          "Could not load ticket statistics",
      });
    }

    const stats = results[0];

    res.json({
      total: Number(stats.total) || 0,
      pending: Number(stats.pending) || 0,
      inProgress: Number(stats.inProgress) || 0,
      resolved: Number(stats.resolved) || 0,
      closed: Number(stats.closed) || 0,
    });
  });
});

// Get tickets for one user
router.get("/user/:id", (req, res) => {
  const userId = req.params.id;

  const sql = `
    SELECT *
    FROM tickets
    WHERE user_id = ?
    ORDER BY created_at DESC
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error(
        "Error loading user tickets:",
        err
      );

      return res.status(500).json({
        message:
          "Could not load user tickets",
      });
    }

    res.json(results);
  });
});

// Update ticket status
router.put("/status/:id", (req, res) => {
  const ticketId = req.params.id;
  const { status } = req.body;

  if (!status || !status.trim()) {
    return res.status(400).json({
      message: "Status is required",
    });
  }

  const allowedStatuses = [
    "Pending",
    "In Progress",
    "Resolved",
    "Closed",
  ];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      message: "Invalid status",
    });
  }

  const sql = `
    UPDATE tickets
    SET status = ?
    WHERE ticket_id = ?
  `;

  db.query(
    sql,
    [status, ticketId],
    (err, result) => {
      if (err) {
        console.error(
          "Status update error:",
          err
        );

        return res.status(500).json({
          message:
            "Could not update ticket status",
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Ticket not found",
        });
      }

      res.json({
        message:
          "Ticket status updated successfully",
      });
    }
  );
});

router.get("/technician-performance", async (req, res) => {
  try {
    const [results] = await db.promise().query(`
      SELECT
        assigned_to,
        COUNT(*) AS resolved_count
      FROM tickets
      WHERE status = 'Resolved'
      AND assigned_to IS NOT NULL
      GROUP BY assigned_to
      ORDER BY resolved_count DESC
    `);

    res.json(results);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to load technician performance"
    });
  }
});

module.exports = router;