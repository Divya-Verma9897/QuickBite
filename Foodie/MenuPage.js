function activateCounter(btn, price) {
  let container = btn.closest(".orderArea");
  let productBox = btn.closest(".box");
  let productName = productBox.querySelector("h3").innerText;

  //esma hum click par 2 button bna rha hai
  container.innerHTML = `
    <div class="counter">
      <button onclick="decrease(this, '${productName}', ${price})">-</button>
      <span class="count">1</span>
      <button onclick="increase(this, '${productName}', ${price})">+</button>
    </div>
  `;

  let item = { product_name: productName, price: price, quantity: 1 };

  // Save to localStorage for tempory ususge or ui maintainace 
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  let existing = cart.find((x) => x.product_name === productName);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push(item);
  }
  localStorage.setItem("cart", JSON.stringify(cart));

  fetch("http://localhost:4000/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include", 
    body: JSON.stringify({
      product_name: productName,
      price: price,
      quantity: existing ? existing.quantity : 1,
    }),
  })
    .then((res) => res.text())
    .then((msg) => console.log(" DB Response:", msg))
    .catch((err) => console.error(" DB Error:", err));
}

function increase(btn, productName, price) {
  let counter = btn.parentElement.querySelector(".count");
  let count = parseInt(counter.innerText) + 1;
  counter.innerText = count;

  updateCart(productName, price, count);
}

function decrease(btn, productName, price) {
  let counter = btn.parentElement.querySelector(".count");
  let count = parseInt(counter.innerText) - 1;

  if (count <= 0) {
    btn.parentElement.parentElement.innerHTML = `<button class="btn" onclick="activateCounter(this, ${price})">ADD</button>`;
    removeFromCart(productName);
  } else {
    counter.innerText = count;
    updateCart(productName, price, count);
  }
}

function updateCart(productName, price, quantity) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  let item = cart.find((x) => x.product_name === productName);
  if (item) {
    item.quantity = quantity;
  } else {
    cart.push({ product_name: productName, price, quantity });
  }
  localStorage.setItem("cart", JSON.stringify(cart));

  fetch("http://localhost:4000/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include", 
    body: JSON.stringify({ product_name: productName, price, quantity }),
  });
}

function removeFromCart(productName) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart = cart.filter((item) => item.product_name !== productName);
  localStorage.setItem("cart", JSON.stringify(cart));

  fetch("http://localhost:4000/cart", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    credentials: "include", // 🔥 so session is sent
    body: JSON.stringify({ product_name: productName }),
  })
    .then((res) => res.text())
    .then((msg) => console.log(" DB Delete:", msg))
    .catch((err) => console.error("DB Delete Error:", err));
}

function goNext() {
  window.location.href = "./order.html"; // link to your next page
}

//taki apki window load hona par element rha ui mae kho na jaya apna select kiya hai 
window.onload = function () {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  cart.forEach((item) => {
    let boxes = document.querySelectorAll(".box");

    boxes.forEach((box) => {
      let name = box.querySelector("h3").innerText.trim();

      if (name === item.product_name) {
        let orderArea = box.querySelector(".orderArea");
        orderArea.innerHTML = `
          <div class="counter">
            <button onclick="decrease(this, '${name}', ${item.price})">-</button>
            <span class="count">${item.quantity}</span>
            <button onclick="increase(this, '${name}', ${item.price})">+</button>
          </div>
        `;
      }
    });
  });
};
