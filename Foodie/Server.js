const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");
const { review } = require("./customerfeedback");
// const cors = require("cors");

// Import routes
const loginRoutes = require("./login");
const signupRoutes = require("./signup");
const cartRoutes = require("./cart");
const session = require("express-session");
const app = express();

app.use(session({
  secret: "yourSecretKey",
  resave: false,
  saveUninitialized: true,
}));

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
// app.use(cors());
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "HomePage.html"));
  
});

app.use(express.static(__dirname)); // Serve HTML/CSS/JS from current folder
// Feedback page
app.get("/feedback", (req, res) => {
  res.sendFile(path.join(__dirname, "feedback.html"));
});

// Feedback API
const db = require("./db");
app.post("/feedback", review(db));

// Use routes
app.use("/login", loginRoutes);
app.use("/signup", signupRoutes);
app.use("/cart", cartRoutes);
// Start server
app.listen(4000, () => {
  console.log("Server running on http://localhost:4000");
});
