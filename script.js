// Product information is stored in an array.
const products = [
  { name: "Apple", price: 1.00 },
  { name: "Orange", price: 2.00 },
  { name: "Banana", price: 0.25 },
  { name: "Tomato", price: 0.50 },
  { name: "Grape", price: 4.00 }
];

let cart = [];
const taxRate = 0.05;

const adminProductSelect = document.querySelector("#admin-product-select");
const checkoutProductSelect = document.querySelector("#checkout-product-select");
const cartList = document.querySelector("#cart-list");
const receipt = document.querySelector("#receipt");

function money(amount) {
  return "$" + amount.toFixed(2);
}

function updateProductMenus() {
  adminProductSelect.innerHTML = "";
  checkoutProductSelect.innerHTML = "";

  products.forEach((product, index) => {
    const adminOption = document.createElement("option");
    adminOption.value = index;
    adminOption.textContent = product.name;
    adminProductSelect.appendChild(adminOption);

    const checkoutOption = document.createElement("option");
    checkoutOption.value = index;
    checkoutOption.textContent =
      `${product.name} — ${money(product.price)} per unit`;
    checkoutProductSelect.appendChild(checkoutOption);
  });
}

function showCart() {
  cartList.innerHTML = "";

  if (cart.length === 0) {
    cartList.innerHTML = "<li>No items yet.</li>";
    return;
  }

  cart.forEach((item) => {
    const line = document.createElement("li");
    line.className = "cart-line";
    line.textContent =
      `${item.name} × ${item.units} — ${money(item.price * item.units)}`;
    cartList.appendChild(line);
  });
}

// Add a new product.
document.querySelector("#add-product-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.querySelector("#new-product-name").value.trim();

  if (name === "") return;

  const alreadyExists = products.some(
    (product) => product.name.toLowerCase() === name.toLowerCase()
  );

  if (alreadyExists) {
    document.querySelector("#admin-message").textContent =
      "That product already exists.";
    return;
  }

  products.push({ name: name, price: 0 });
  updateProductMenus();

  document.querySelector("#new-product-name").value = "";
  document.querySelector("#admin-message").textContent =
    `${name} was added. Set its price before checkout.`;
});

// Set the price for a product.
document.querySelector("#set-price-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const product = products[Number(adminProductSelect.value)];
  const price = Number(document.querySelector("#product-price").value);

  if (!product || price <= 0) {
    document.querySelector("#admin-message").textContent =
      "Enter a price greater than zero.";
    return;
  }

  product.price = price;
  updateProductMenus();

  document.querySelector("#admin-message").textContent =
    `${product.name} now costs ${money(price)} per unit.`;
  document.querySelector("#product-price").value = "";
});

// Set the number of units using the keypad.
document.querySelectorAll(".keypad button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector("#unit-count").value = button.dataset.units;
  });
});

// Add the selected product and quantity to the cart.
document.querySelector("#add-to-cart").addEventListener("click", () => {
  const product = products[Number(checkoutProductSelect.value)];
  const units = Number(document.querySelector("#unit-count").value);

  if (!product) {
    document.querySelector("#checkout-message").textContent =
      "Add a product first.";
    return;
  }

  if (product.price <= 0) {
    document.querySelector("#checkout-message").textContent =
      "Set this product's price in Admin first.";
    return;
  }

  const existingItem = cart.find((item) => item.name === product.name);

  if (existingItem) {
    existingItem.units += units;
  } else {
    cart.push({
      name: product.name,
      price: product.price,
      units: units
    });
  }

  showCart();
  receipt.className = "receipt empty-receipt";
  receipt.textContent = "Receipt appears after payment.";
  document.querySelector("#checkout-message").textContent =
    `${units} unit(s) of ${product.name} added to cart.`;
});

// Pay and display the receipt.
document.querySelector("#pay-button").addEventListener("click", () => {
  if (cart.length === 0) {
    document.querySelector("#checkout-message").textContent =
      "Add products to the cart before paying.";
    return;
  }

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.units,
    0
  );
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  const table = document.createElement("table");
  table.innerHTML = `
    <thead>
      <tr>
        <th>Product</th>
        <th>Price</th>
        <th>Units</th>
        <th>Total</th>
      </tr>
    </thead>
  `;

  const tableBody = document.createElement("tbody");

  cart.forEach((item) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${item.name}</td>
      <td>${money(item.price)}</td>
      <td>${item.units}</td>
      <td>${money(item.price * item.units)}</td>
    `;
    tableBody.appendChild(row);
  });

  table.appendChild(tableBody);

  const date = document.createElement("p");
  date.textContent = new Date().toLocaleString();

  const subtotalLine = document.createElement("p");
  subtotalLine.textContent = `Subtotal: ${money(subtotal)}`;

  const taxLine = document.createElement("p");
  taxLine.textContent = `Tax (5%): ${money(tax)}`;

  const totalLine = document.createElement("p");
  totalLine.className = "total";
  totalLine.textContent = `Amount due: ${money(total)}`;

  receipt.className = "receipt";
  receipt.replaceChildren(
    "Store Receipt",
    date,
    table,
    subtotalLine,
    taxLine,
    totalLine
  );

  document.querySelector("#checkout-message").textContent =
    "Payment received. Receipt is ready.";
});

// Start a new transaction.
document.querySelector("#new-transaction").addEventListener("click", () => {
  cart = [];
  showCart();

  receipt.className = "receipt empty-receipt";
  receipt.textContent = "Receipt appears after payment.";

  document.querySelector("#unit-count").value = "1";
  document.querySelector("#checkout-message").textContent =
    "New transaction started.";
});

updateProductMenus();
showCart();