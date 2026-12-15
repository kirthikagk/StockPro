let products = JSON.parse(localStorage.getItem("products")) || [
  {name:"product 1", stock:50},
  {name:"product 2", stock:5},
  {name:"product 3", stock:39},
  {name:"product 4", stock:20},
  {name:"product 5", stock:50},
  {name:"product 6", stock:46},
  {name:"product 7", stock:67},
  {name:"product 8", stock:49}
];

let chart;

// LOGIN FUNCTION
function login() {
  let u = document.getElementById("username").value;
  let p = document.getElementById("password").value;

  if (u === "admin" && p === "1234") {
    localStorage.setItem("loggedIn", "true");
    window.location.href = "dashboard.html"; // redirect only
  } else {
    alert("Invalid login");
  }
}

// ✅ CHECK LOGIN + SHOW ALERT ONLY IN DASHBOARD
if (window.location.pathname.includes("dashboard.html")) {
  if (localStorage.getItem("loggedIn") !== "true") {
    window.location.href = "index.html";
  } else {
    // 🔥 show alert only after entering dashboard
    setTimeout(() => {
      showStockAlert();
    }, 300);
  }
}

function showDashboard() {
  dashboardPage.style.display = "block";
  productPage.style.display = "none";
  render();
}

function showAddProduct() {
  dashboardPage.style.display = "none";
  productPage.style.display = "block";
  renderTable();
}

// RENDER DASHBOARD
function render() {
  let totalStock = 0, low = 0, out = 0, inStock = 0;

  products.forEach(p => {
    totalStock += p.stock;

    if (p.stock === 0) out++;
    else if (p.stock < 10) low++;
    else inStock++;
  });

  totalProducts.innerText = products.length;
  totalStockEl = document.getElementById("totalStock");
  totalStockEl.innerText = totalStock;
  lowStock.innerText = low;
  outStock.innerText = out;

  drawChart(inStock, low, out);
  safePieChart(inStock, low, out);
}

// BAR CHART
function drawChart(inStock, low, out) {
  let ctx = document.getElementById("barChart");

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["In Stock", "Low Stock", "Out of Stock"],
      datasets: [{
        label: "Products",
        data: [inStock, low, out],
        backgroundColor: ["green", "orange", "red"]
      }]
    }
  });
}

// TABLE
function renderTable() {
  let table = productTable;
  table.innerHTML = "";

  products.forEach((p, i) => {
    let status = p.stock === 0 ? "Out" :
                 p.stock < 10 ? "Low" : "In";

    table.innerHTML += `
      <tr>
        <td>${i+1}</td>
        <td>${p.name}</td>
        <td>${p.stock}</td>
        <td>${status}</td>
        <td>
          <button onclick="editProduct(${i})">Edit</button>
          <button onclick="deleteProduct(${i})">Delete</button>
        </td>
      </tr>
    `;
  });

  localStorage.setItem("products", JSON.stringify(products));
}

// ADD
function addProduct() {
  let name = pname.value;
  let stock = parseInt(pstock.value);

  if (!name || isNaN(stock)) return alert("Invalid");

  products.push({name, stock});
  renderTable();
  render();

  pname.value = "";
  pstock.value = "";
}

// DELETE
function deleteProduct(i) {
  products.splice(i,1);
  renderTable();
  render();
}

// EDIT
function editProduct(i) {
  let name = prompt("Name:", products[i].name);
  let stock = prompt("Stock:", products[i].stock);

  if (name && stock) {
    products[i].name = name;
    products[i].stock = parseInt(stock);
    renderTable();
    render();
  }
}

// LOGOUT
function logout() {
  localStorage.removeItem("loggedIn");
  window.location.href = "index.html";
}

// PIE CHART
let pieChartInstance;

function safePieChart(inStock, low, out) {
  let canvas = document.getElementById("pieChart");
  if (!canvas) return;

  let ctx = canvas.getContext("2d");

  if (pieChartInstance) {
    pieChartInstance.destroy();
  }

  pieChartInstance = new Chart(ctx, {
    type: "pie",
    data: {
      labels: ["In Stock", "Low", "Out"],
      datasets: [{
        data: [inStock, low, out],
        backgroundColor: ["#22c55e", "#f59e0b", "#ef4444"]
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "bottom"
        }
      }
    }
  });
}

// SEARCH
function safeSearchProduct() {
  let input = document.getElementById("productSearch");
  if (!input) return;

  let filter = input.value.toLowerCase();
  let rows = document.querySelectorAll("#productTable tr");

  rows.forEach(row => {
    let text = row.innerText.toLowerCase();
    row.style.display = text.includes(filter) ? "" : "none";
  });
}

// NOTIFICATIONS PAGE
function loadNotifications() {
  let box = notificationList;
  box.innerHTML = "";

  products.forEach(p => {
    if (p.stock === 0) {
      box.innerHTML += `<p>❌ ${p.name} is OUT OF STOCK</p>`;
    } else if (p.stock < 10) {
      box.innerHTML += `<p>⚠ ${p.name} is LOW (${p.stock})</p>`;
    }
  });
}

// 🔔 ALERT FUNCTION
function showStockAlert() {
  if (!products || products.length === 0) return;

  let messages = [];

  products.forEach(p => {
    if (p.stock === 0) {
      messages.push(`❌ ${p.name} is OUT OF STOCK`);
    } else if (p.stock < 10) {
      messages.push(`⚠ ${p.name} is LOW (${p.stock})`);
    }
  });

  if (messages.length > 0) {
    alert("Stock Alerts:\n\n" + messages.join("\n"));
  }
}
// SPLASH CONTROL
function showSplashThenDashboard() {
  let splash = document.getElementById("splashScreen");

  if (!splash) return;

  // hide after 2 seconds
  setTimeout(() => {
    splash.style.display = "none";

    // then show dashboard normally
    showDashboard();

  }, 2000);
}

// LOAD DEFAULT
showDashboard();