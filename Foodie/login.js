const express = require("express"); //it is a libary of nodejs to make call easy for us
const bcrypt = require("bcrypt"); //we use this to encrypt the password
const path = require("path");
const db = require("./db");

const router = express.Router();

// Serve login page
router.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "Login.html"));
});

// Handle login
router.post("/", (req, res) => {
  console.log("Login request received:", req.body);

  const { Email, Password } = req.body;

  const sql = "SELECT * FROM user WHERE email = ?";
  db.query(sql, [Email], async (err, results) => {
    if (err) throw err;

    if (results.length === 0) {
      return res.send("User not found!");
    }

    const user = results[0];
    const isMatch = await bcrypt.compare(Password, user.password);

    if (isMatch) {
      req.session.user = user.username;
// console.log(localStorage.getItem("cart"));

      // DELETE CART FROM DATABASE FOR THIS USER
      const sql = "DELETE FROM cart WHERE user_name = ?";
      db.query(sql, [user.username], (err) => {
        if (err) throw err;

        // also tell frontend to clear local storage
        res.cookie("clearCart", "1");

        return res.sendFile(path.join(__dirname, "MenuPage.html"));
      });
    }
  });
});

module.exports = router;
