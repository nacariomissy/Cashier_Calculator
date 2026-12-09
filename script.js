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
const maxUnits = 9;

const adminProductSelect = document.querySelector("#admin-product-select");
const checkoutProductSelect = document.querySelector("#checkout-product-select");
const receipt = document.querySelector("#receipt");
const adminMessage = document.querySelector("#admin-message");
const checkoutMessage = document.querySelector("#checkout-message");
const unitCount = document.querySelector("#unit-count");

function money(amount) {
  return "$" + amount.toFixed(2);
}

function updateProductMenus() {
  // The admin menu starts blank.
  adminProductSelect.innerHTML = '<option value=""></option>';
  checkoutProductSelect.innerHTML = "";

  products.forEach((product, index) => {
    adminProductSelect.add(new Option(product.name, index));
    checkoutProductSelect.add(
      new Option(`${product.name} $${product.price}/unit`, index)
    );
  });
}

function clearReceipt() {
  receipt.innerHTML = "";
}

// Add a new product.
document.querySelector("#add-product-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const nameInput = document.querySelector("#new-product-name");
  const name = nameInput.value.trim();

  if (name === "") return;

  const alreadyExists = products.some(
    (product) => product.name.toLowerCase() === name.toLowerCase()
  );

  if (alreadyExists) {
    adminMessage.textContent = "That product already exists.";
    return;
  }

  products.push({ name: name, price: 0 });
  updateProductMenus();

  nameInput.value = "";
  adminMessage.textContent = `${name} was added. Set its price before checkout.`;
});

// Set the price for a product.
document.querySelector("#set-price-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const priceInput = document.querySelector("#product-price");
  const product = products[adminProductSelect.value];
  const price = Number(priceInput.value);

  if (!product || price <= 0) {
    adminMessage.textContent = "Select a product and enter a price greater than zero.";
    return;
  }

  product.price = price;
  updateProductMenus();

  adminMessage.textContent = `${product.name} now costs ${money(price)} per unit.`;
  priceInput.value = "";
});

// Set the number of units using the keypad.
document.querySelectorAll(".keypad button").forEach((button) => {
  button.addEventListener("click", () => {
    unitCount.value = button.textContent;
  });
});

// Add the selected product and quantity to the cart.
document.querySelector("#add-to-cart").addEventListener("click", () => {
  const product = products[Number(checkoutProductSelect.value)];
  const units = Number(unitCount.value);

  if (!product) {
    checkoutMessage.textContent = "Add a product first.";
    return;
  }

  if (product.price <= 0) {
    checkoutMessage.textContent = "Set this product's price in Admin first.";
    return;
  }

  const existingItem = cart.find((item) => item.name === product.name);
  const unitsInCart = existingItem ? existingItem.units : 0;

  if (unitsInCart + units > maxUnits) {
    checkoutMessage.textContent =
      `Maximum is ${maxUnits} units. You already have ${unitsInCart} of ${product.name}.`;
    return;
  }

  if (existingItem) {
    existingItem.units += units;
  } else {
    cart.push({ name: product.name, price: product.price, units: units });
  }

  clearReceipt();
  checkoutMessage.textContent = `${units} unit(s) of ${product.name} added to cart.`;
});

// Pay and display the receipt.
document.querySelector("#pay-button").addEventListener("click", () => {
  if (cart.length === 0) {
    checkoutMessage.textContent = "Add products to the cart before paying.";
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.units, 0);
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  const now = new Date();
  const date = now.toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric"
  });
  const time = now.toLocaleTimeString("en-US", {
    hour: "numeric", minute: "2-digit"
  });

  const table = document.createElement("table");

  function addRow(values, cellType = "td") {
    const row = table.insertRow();
    values.forEach((value) => {
      const cell = document.createElement(cellType);
      cell.textContent = value;
      if (values.length === 1) {
        cell.colSpan = 4;
        cell.className = "full";
      }
      row.appendChild(cell);
    });
  }

  addRow([`Date: ${date}`], "th");
  addRow([`Time: ${time}`], "th");
  addRow(["Product", "$/unit", "Unit(s)", "Price"], "th");

  cart.forEach((item) => {
    addRow([
      item.name,
      item.price.toFixed(2),
      item.units,
      (item.price * item.units).toFixed(2)
    ]);
  });

  addRow([`Total Price: ${subtotal.toFixed(2)}`]);
  addRow([`Taxes: ${tax.toFixed(2)}`]);
  addRow([`Amount Due: ${total.toFixed(2)}`]);

  receipt.replaceChildren(table);

  // Empty the paid order so new items start a fresh cart.
  cart = [];

  checkoutMessage.textContent = "Payment received. Receipt is ready.";
});

// Start a new transaction.
document.querySelector("#new-transaction").addEventListener("click", () => {
  cart = [];
  clearReceipt();

  unitCount.value = "1";
  checkoutMessage.textContent = "New transaction started.";
});

updateProductMenus();