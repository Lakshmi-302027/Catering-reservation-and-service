// user.js


async function requireUser() {
  const { data } = await supabaseClient.auth.getUser();
  if (!data.user) {
    window.location.href = "login.html";
    return;
  }
}
requireUser();

const userLogout = document.getElementById("userLogout");
if (userLogout) {
  userLogout.addEventListener("click", async (e) => {
    e.preventDefault();
    await supabaseClient.auth.signOut();
    window.location.href = "index.html";
  });
}


// tabs
const userSidebarLinks = document.querySelectorAll(".sidebar a");
const userTabs = document.querySelectorAll(".user-tab");

userSidebarLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    userSidebarLinks.forEach((l) => l.classList.remove("active"));
    link.classList.add("active");
    const tabId = link.dataset.tab;
    userTabs.forEach((t) => (t.style.display = t.id === tabId ? "block" : "none"));
  });
});

// PROFILE

const profileCard = document.getElementById("profileCard");
let currentUserId = null;

async function loadProfile() {
  const { data } = await supabaseClient.auth.getUser();
  if (!data.user) return;
  currentUserId = data.user.id;

  const { data: profile, error } = await supabaseClient
    .from("profiles")
    .select("*")
    .eq("id", currentUserId)
    .single();
  if (error) {
    console.error(error);
    return;
  }

  const { data: assignedOrders } = await supabaseClient
    .from("orders_view")
    .select("*")
    .eq("user_id", currentUserId)
    .order("created_at", { ascending: false })
    .limit(3);

  profileCard.innerHTML = `
    <p><strong>Name:</strong> ${profile.full_name}</p>
    <p><strong>Email:</strong> ${data.user.email}</p>
    <p><strong>Phone:</strong> ${profile.phone || "-"}</p>
    <p><strong>Role:</strong> ${profile.role}</p>
    <hr style="margin:0.75rem 0;" />
    <p><strong>Recent Orders:</strong></p>
    ${
      (assignedOrders || [])
        .map(
          (o) =>
            `<p>#${o.order_id} – ${o.event_date} (${o.slot_name}) – ${o.status}</p>`
        )
        .join("") || "<p>No orders yet.</p>"
    }
  `;
}

// CART

const cartTableBody = document.querySelector("#cartTable tbody");
const cartTotalEl = document.getElementById("cartTotal");
const placeOrderBtn = document.getElementById("placeOrderBtn");

function getCartFromSummary() {
  return JSON.parse(localStorage.getItem("menuSummary") || "[]");
}

function renderCart() {
  const items = getCartFromSummary();
  cartTableBody.innerHTML = "";
  let total = 0;

  items.forEach((i, idx) => {
    const itemTotal = i.price_per_plate * i.qty;
    total += itemTotal;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${i.name}</td>
      <td>${i.qty}</td>
      <td>₹${i.price_per_plate}</td>
      <td>₹${itemTotal}</td>
      <td><button class="btn" data-remove="${idx}">Remove</button></td>
    `;
    cartTableBody.appendChild(tr);
  });

  cartTotalEl.textContent = "₹" + total;

  cartTableBody.querySelectorAll("button[data-remove]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.dataset.remove, 10);
      const items = getCartFromSummary();
      items.splice(idx, 1);
      localStorage.setItem("menuSummary", JSON.stringify(items));
      renderCart();
    });
  });
}

if (placeOrderBtn) {
  placeOrderBtn.addEventListener("click", async () => {
    const items = getCartFromSummary();
    if (!items.length) {
      alert("Cart is empty.");
      return;
    }

    const { data: userData } = await supabaseClient.auth.getUser();
    if (!userData.user) {
      alert("Please login again.");
      window.location.href = "login.html";
      return;
    }

    const { data: order, error } = await supabaseClient
      .from("orders")
      .insert({
        user_id: userData.user.id,
        items_json: items,
        status: "pending"
      })
      .select()
      .single();

    if (error) {
      alert("Order failed: " + error.message);
      return;
    }

    await logAction("order_place", `Order #${order.id} placed`);
    alert(
      "Order placed. Please submit reservation details from the homepage with same registered details."
    );
  });
}

// ORDERS

const userOrdersTableBody = document.querySelector("#userOrdersTable tbody");

async function loadUserOrders() {
  if (!currentUserId) return;
  const { data, error } = await supabaseClient
    .from("orders_view")
    .select("*")
    .eq("user_id", currentUserId)
    .order("created_at", { ascending: false });
  if (error) {
    console.error(error);
    return;
  }
  userOrdersTableBody.innerHTML = "";
  data.forEach((o) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${o.order_id}</td>
      <td>${o.event_date || "-"}</td>
      <td>${o.slot_name || "-"}</td>
      <td>${o.guests || "-"}</td>
      <td>${o.status}</td>
    `;
    userOrdersTableBody.appendChild(tr);
  });
}

// TRANSACTIONS

const transactionsTableBody = document.querySelector("#transactionsTable tbody");

async function loadTransactions() {
  if (!currentUserId) return;
  const { data, error } = await supabaseClient
    .from("transactions")
    .select("*")
    .eq("user_id", currentUserId)
    .order("created_at", { ascending: false });
  if (error) {
    console.error(error);
    return;
  }
  transactionsTableBody.innerHTML = "";
  data.forEach((t) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${t.order_id}</td>
      <td>₹${t.amount}</td>
      <td>${t.method}</td>
      <td>${t.status}</td>
      <td>${t.created_at}</td>
    `;
    transactionsTableBody.appendChild(tr);
  });
}

// RECEIPTS

const receiptsTableBody = document.querySelector("#receiptsTable tbody");
const searchReceiptsInput = document.getElementById("searchReceipts");
let cachedReceipts = [];

async function loadReceipts() {
  if (!currentUserId) return;
  const { data, error } = await supabaseClient
    .from("bills_view") // join of bills + orders for user
    .select("*")
    .eq("user_id", currentUserId);
  if (error) {
    console.error(error);
    return;
  }
  cachedReceipts = data;
  renderReceiptsTable(data);
}

function renderReceiptsTable(items) {
  receiptsTableBody.innerHTML = "";
  items.forEach((b) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${b.order_id}</td>
      <td>₹${b.amount}</td>
      <td>${b.status}</td>
      <td><button class="btn" data-download="${b.order_id}">Download</button></td>
    `;
    receiptsTableBody.appendChild(tr);
  });

  receiptsTableBody.querySelectorAll("button[data-download]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.download;
      alert("Demo: Receipt download for Order #" + id);
    });
  });
}

if (searchReceiptsInput) {
  searchReceiptsInput.addEventListener("input", () => {
    const q = searchReceiptsInput.value.toLowerCase();
    const filtered = cachedReceipts.filter(
      (b) =>
        (b.order_id + "").includes(q) ||
        (b.status || "").toLowerCase().includes(q)
    );
    renderReceiptsTable(filtered);
  });
}

// NOTIFICATIONS

const userNotificationsTableBody = document.querySelector(
  "#userNotificationsTable tbody"
);

async function loadUserNotifications() {
  const { data, error } = await supabaseClient
    .from("notifications")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    console.error(error);
    return;
  }
  userNotificationsTableBody.innerHTML = "";
  data.forEach((n) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${n.title}</td>
      <td>${n.message}</td>
      <td>${n.created_at}</td>
    `;
    userNotificationsTableBody.appendChild(tr);
  });
}

// PAYMENTS

const paymentForm = document.getElementById("paymentForm");

if (paymentForm) {
  paymentForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const bill_id = document.getElementById("pay_bill_id").value;
    const amount = parseInt(document.getElementById("pay_amount").value, 10);
    const method = document.getElementById("pay_method").value;

    const { data: userData } = await supabaseClient.auth.getUser();
    if (!userData.user) {
      alert("Please login again.");
      return;
    }

    await supabaseClient.from("transactions").insert({
      bill_id,
      amount,
      method,
      status: "success",
      user_id: userData.user.id
    });

    await logAction("payment_make", `Bill #${bill_id}, amount ${amount}`);
    alert("Demo payment recorded successfully.");
  });
}

// INITIAL LOAD

(async () => {
  await loadProfile();
  renderCart();
  await loadUserOrders();
  await loadTransactions();
  await loadReceipts();
  await loadUserNotifications();
})();

// ===== DASHBOARD NAVIGATION & MOBILE TOGGLE =====

async function updateDashboardLinks() {
  const { data } = await supabaseClient.auth.getUser();
  if (!data.user) return;

  const { data: profile } = await supabaseClient
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  const adminDashboardLink = document.getElementById("adminDashboardLink");
  
  if (adminDashboardLink && profile && profile.role === "admin") {
    adminDashboardLink.style.display = "block";
  } else if (adminDashboardLink) {
    adminDashboardLink.style.display = "none";
  }
}

updateDashboardLinks();

const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });
}


