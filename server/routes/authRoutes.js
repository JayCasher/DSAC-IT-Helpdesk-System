const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../config/db");

const router = express.Router();

// Register a new user
router.post("/register", async (req, res) => {
  const {
    full_name,
    email,
    office_number,
    floor_number,
    password,
  } = req.body;

  // Check that all required information was provided
  if (
    !full_name ||
    !email ||
    !office_number ||
    !floor_number ||
    !password
  ) {
    return res.status(400).json({
      message:
        "Full name, email, office number, floor number, and password are required",
    });
  }

  // Check password length
  if (password.length < 6) {
    return res.status(400).json({
      message: "Password must contain at least 6 characters",
    });
  }

  // Check whether the email address already exists
  const checkEmailSql = `
    SELECT user_id
    FROM users
    WHERE email = ?
  `;

  db.query(
    checkEmailSql,
    [email.trim()],
    async (checkError, existingUsers) => {
      if (checkError) {
        console.error("Email check error:", checkError);

        return res.status(500).json({
          message: "Could not check the email address",
        });
      }

      if (existingUsers.length > 0) {
        return res.status(409).json({
          message: "An account with this email already exists",
        });
      }

      try {
        // Encrypt the password
        const hashedPassword = await bcrypt.hash(password, 10);

        const insertUserSql = `
          INSERT INTO users
            (
              full_name,
              email,
              office_number,
              floor_number,
              password
            )
          VALUES
            (?, ?, ?, ?, ?)
        `;

        db.query(
          insertUserSql,
          [
            full_name.trim(),
            email.trim(),
            office_number.trim(),
            floor_number.trim(),
            hashedPassword,
          ],
          (insertError, result) => {
            if (insertError) {
              console.error("Registration error:", insertError);

              return res.status(500).json({
                message: "User registration failed",
              });
            }

            res.status(201).json({
              message: "User registered successfully",
              userId: result.insertId,
            });
          }
        );
      } catch (error) {
        console.error("Password encryption error:", error);

        res.status(500).json({
          message: "User registration failed",
        });
      }
    }
  );
});

// Log in an existing user
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password are required",
    });
  }

  const loginSql = `
    SELECT
      user_id,
      full_name,
      email,
      office_number,
      floor_number,
      password,
      role
    FROM users
    WHERE email = ?
  `;

  db.query(
    loginSql,
    [email.trim()],
    async (databaseError, results) => {
      if (databaseError) {
        console.error("Login database error:", databaseError);

        return res.status(500).json({
          message: "Login could not be completed",
        });
      }

      if (results.length === 0) {
        return res.status(401).json({
          message: "Invalid email or password",
        });
      }

      const user = results[0];

      try {
        const passwordMatches = await bcrypt.compare(
          password,
          user.password
        );

        if (!passwordMatches) {
          return res.status(401).json({
            message: "Invalid email or password",
          });
        }

        res.json({
          message: "Login successful",
          user: {
            id: user.user_id,
            name: user.full_name,
            email: user.email,
            officeNumber: user.office_number,
            floorNumber: user.floor_number,
            role: user.role,
          },
        });
      } catch (error) {
        console.error("Password comparison error:", error);

        res.status(500).json({
          message: "Login could not be completed",
        });
      }
    }
  );
});

module.exports = router;