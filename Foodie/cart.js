const express = require("express");
const db = require("./db");

const router = express.Router();

router.get("/", (req, res) => {
  if (!req.session.user) return res.status(401).send("Not logged in");

  const sql = "SELECT * FROM cart WHERE user_name = ?";
  db.query(sql, [req.session.user], (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

// save/update cart item
router.post("/", (req, res) => {
    if (!req.session.user) return res.status(401).send("Not logged in");
  const user_name = req.session.user;
  const {product_name, price, quantity } = req.body;
  const total = price * quantity;

  // check if product already exists for this user
  const sqlCheck =
    "SELECT * FROM cart WHERE user_name = ? AND product_name = ?";
  db.query(sqlCheck, [user_name, product_name], (err, result) => {
    if (err) return res.status(500).send(err);

    if (result.length > 0) {
      // update quantity
      const sqlUpdate =
        "UPDATE cart SET quantity = ?, total = ? WHERE user_name = ? AND product_name = ?";
      db.query(sqlUpdate, [quantity, total, user_name, product_name], (err2) => {
        if (err2) return res.status(500).send(err2);
        res.send("Cart updated");
      });
    } else {
      // insert new item
      const sqlInsert =
        "INSERT INTO cart (user_name, product_name, price, quantity, total) VALUES (?,?,?,?,?)";
      db.query(sqlInsert, [user_name, product_name, price, quantity, total], (err3) => {
        if (err3) return res.status(500).send(err3);
        res.send("Item added to cart");
      });
    }
  });
});
// delete cart item
router.delete("/", (req, res) => {
  if (!req.session.user) return res.status(401).send("Not logged in");

  const { product_name } = req.body;
  const sqlDelete = "DELETE FROM cart WHERE user_name = ? AND product_name = ?";
  
  db.query(sqlDelete, [req.session.user, product_name], (err, result) => {
    if (err) return res.status(500).send(err);
    res.send("Item removed from cart");
  });
});


module.exports = router;
