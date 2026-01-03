const express = require("express");
const bcrypt = require("bcrypt");
const path = require("path");
const db = require("./db");

const router = express.Router();

// Serve signup page
router.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "SignUp.html"));
});

// Handle signup
router.post("/", async (req, res) => {
  console.log("Signup request received:", req.body);

  const { Name,Email, Password } = req.body;
  const hashedPassword = await bcrypt.hash(Password, 10);

  const sql = "INSERT INTO user (email,username, password) VALUES (?, ?,?)";
  db.query(sql, [Email, Name, hashedPassword], (err) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.send("Email already exists!");
      }
      throw err;
    }
    // res.send("User registered successfully!");
    return res.sendFile(path.join(__dirname, "Login.html"));
  });
});

module.exports = router;
