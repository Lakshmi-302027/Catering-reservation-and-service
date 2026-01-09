// admin.js

async function requireAdmin() {
  const { data } = await supabaseClient.auth.getUser();
  if (!data.user) {
    window.location.href = "login.html";
    return;
  }
  const { data: profile } = await supabaseClient
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();
  if (!profile || profile.role !== "admin") {
    window.location.href = "login.html";
  }
}
requireAdmin();

// logout
const adminLogout = document.getElementById("adminLogout");
if (adminLogout) {
  adminLogout.addEventListener("click", async (e) => {
    e.preventDefault();
    await supabaseClient.auth.signOut();
    window.location.href = "index.html";
  });
}

// tabs
const adminSidebarLinks = document.querySelectorAll(".sidebar a");
const adminTabs = document.querySelectorAll(".admin-tab");

adminSidebarLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    adminSidebarLinks.forEach((l) => l.classList.remove("active"));
    link.classList.add("active");
    const tabId = link.dataset.tab;
    adminTabs.forEach((t) => (t.style.display = t.id === tabId ? "block" : "none"));
  });
});


// MENU MANAGEMENT

const adminMenuForm = document.getElementById("adminMenuForm");
const menuTableBody = document.querySelector("#menuTable tbody");
const searchMenuInput = document.getElementById("searchMenu");
let cachedMenuItems = [];

async function loadAdminMenu() {
  const { data, error } = await supabaseClient.from("menu_items").select("*");
  if (error) {
    console.error(error);
    return;
  }
  cachedMenuItems = data;
  renderMenuTable(data);
}

function renderMenuTable(items) {
  menuTableBody.innerHTML = "";
  items.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.name}</td>
      <td>${item.category}</td>
      <td>${item.type}</td>
      <td>₹${item.price_per_plate}</td>
      <td>${item.is_veg ? "Veg" : "Non-veg"}</td>
      <td>
        <button class="btn" data-edit="${item.id}">Edit</button>
        <button class="btn" data-delete="${item.id}">Delete</button>
      </td>
    `;
    menuTableBody.appendChild(tr);
  });

  menuTableBody.querySelectorAll("button[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.edit;
      const item = cachedMenuItems.find((i) => i.id == id);
      if (!item) return;
      document.getElementById("menu_name").value = item.name;
      document.getElementById("menu_category").value = item.category;
      document.getElementById("menu_type").value = item.type;
      document.getElementById("menu_price").value = item.price_per_plate;
      document.getElementById("menu_desc").value = item.description || "";
      document.getElementById("menu_image_url").value = item.image_url || "";
      document.getElementById("menu_is_veg").value = item.is_veg ? "true" : "false";
      adminMenuForm.dataset.editId = item.id;
    });
  });

  menuTableBody.querySelectorAll("button[data-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.delete;
      if (!confirm("Delete this item?")) return;
      await supabaseClient.from("menu_items").delete().eq("id", id);
      await logAction("menu_delete", `Menu item #${id}`);
      loadAdminMenu();
    });
  });
}

if (adminMenuForm) {
  adminMenuForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      name: document.getElementById("menu_name").value,
      category: document.getElementById("menu_category").value,
      type: document.getElementById("menu_type").value,
      price_per_plate: parseInt(document.getElementById("menu_price").value, 10),
      description: document.getElementById("menu_desc").value,
      image_url: document.getElementById("menu_image_url").value,
      is_veg: document.getElementById("menu_is_veg").value === "true"
    };

    if (adminMenuForm.dataset.editId) {
      const id = adminMenuForm.dataset.editId;
      await supabaseClient.from("menu_items").update(payload).eq("id", id);
      await logAction("menu_update", `Menu item #${id}`);
      adminMenuForm.dataset.editId = "";
    } else {
      await supabaseClient.from("menu_items").insert(payload);
      await logAction("menu_add", `Menu item ${payload.name}`);
    }

    adminMenuForm.reset();
    loadAdminMenu();
  });
}

if (searchMenuInput) {
  searchMenuInput.addEventListener("input", () => {
    const q = searchMenuInput.value.toLowerCase();
    const filtered = cachedMenuItems.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q) ||
        i.type.toLowerCase().includes(q)
    );
    renderMenuTable(filtered);
  });
}



// SERVICES

const servicesForm = document.getElementById("servicesForm");
const servicesTableBody = document.querySelector("#servicesTable tbody");

async function loadServices() {
  const { data, error } = await supabaseClient.from("services").select("*");
  if (error) {
    console.error(error);
    return;
  }
  servicesTableBody.innerHTML = "";
  data.forEach((s) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${s.name}</td>
      <td>${s.description || ""}</td>
      <td><button class="btn" data-delete="${s.id}">Delete</button></td>
    `;
    servicesTableBody.appendChild(tr);
  });

  servicesTableBody.querySelectorAll("button[data-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.delete;
      await supabaseClient.from("services").delete().eq("id", id);
      await logAction("service_delete", `Service #${id}`);
      loadServices();
    });
  });
}

if (servicesForm) {
  servicesForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("service_name").value;
    const description = document.getElementById("service_desc").value;
    await supabaseClient.from("services").insert({ name, description });
    await logAction("service_add", `Service ${name}`);
    servicesForm.reset();
    loadServices();
  });
}

// SLOTS

const slotsForm = document.getElementById("slotsForm");
const slotsTableBody = document.querySelector("#slotsTable tbody");

async function loadSlotsAdmin() {
  const { data, error } = await supabaseClient
    .from("reservation_slots")
    .select("*")
    .order("start_time");
  if (error) {
    console.error(error);
    return;
  }
  slotsTableBody.innerHTML = "";
  data.forEach((s) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${s.name}</td>
      <td>${s.start_time}</td>
      <td>${s.end_time}</td>
      <td><button class="btn" data-delete="${s.id}">Delete</button></td>
    `;
    slotsTableBody.appendChild(tr);
  });

  slotsTableBody.querySelectorAll("button[data-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.delete;
      await supabaseClient.from("reservation_slots").delete().eq("id", id);
      await logAction("slot_delete", `Slot #${id}`);
      loadSlotsAdmin();
    });
  });
}

if (slotsForm) {
  slotsForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("slot_name").value;
    const start_time = document.getElementById("slot_start").value;
    const end_time = document.getElementById("slot_end").value;
    await supabaseClient.from("reservation_slots").insert({ name, start_time, end_time });
    await logAction("slot_add", `Slot ${name}`);
    slotsForm.reset();
    loadSlotsAdmin();
  });
}

// ORDERS

const ordersTableBody = document.querySelector("#ordersTable tbody");
const searchOrdersInput = document.getElementById("searchOrders");
let cachedOrders = [];

async function loadOrders() {
  const { data, error } = await supabaseClient
    .from("orders_view") // view joining orders + reservations + users
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    console.error(error);
    return;
  }
  cachedOrders = data;
  renderOrdersTable(data);
}

function renderOrdersTable(items) {
  ordersTableBody.innerHTML = "";
  items.forEach((o) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${o.user_name}</td>
      <td>${o.event_date}</td>
      <td>${o.slot_name}</td>
      <td>${o.guests}</td>
      <td><span class="badge">${o.status}</span></td>
      <td>
        <button class="btn" data-approve="${o.order_id}">Approve</button>
        <button class="btn" data-reject="${o.order_id}">Reject</button>
      </td>
    `;
    ordersTableBody.appendChild(tr);
  });

  ordersTableBody.querySelectorAll("button[data-approve]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.approve;
      await supabaseClient.from("orders").update({ status: "approved" }).eq("id", id);
      await logAction("order_approve", `Order #${id}`);
      loadOrders();
    });
  });

  ordersTableBody.querySelectorAll("button[data-reject]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.reject;
      await supabaseClient.from("orders").update({ status: "rejected" }).eq("id", id);
      await logAction("order_reject", `Order #${id}`);
      loadOrders();
    });
  });
}

if (searchOrdersInput) {
  searchOrdersInput.addEventListener("input", () => {
    const q = searchOrdersInput.value.toLowerCase();
    const filtered = cachedOrders.filter(
      (o) =>
        o.user_name.toLowerCase().includes(q) ||
        (o.status || "").toLowerCase().includes(q) ||
        (o.event_date || "").toLowerCase().includes(q)
    );
    renderOrdersTable(filtered);
  });
}

// PLANS

const planForm = document.getElementById("planForm");
const plansTableBody = document.querySelector("#plansTable tbody");

async function loadPlans() {
  const { data, error } = await supabaseClient.from("plans").select("*");
  if (error) {
    console.error(error);
    return;
  }
  plansTableBody.innerHTML = "";
  data.forEach((p) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${p.order_id}</td>
      <td>${p.notes}</td>
      <td>${p.created_at}</td>
    `;
    plansTableBody.appendChild(tr);
  });
}

if (planForm) {
  planForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const order_id = document.getElementById("plan_order_id").value;
    const notes = document.getElementById("plan_notes").value;
    await supabaseClient.from("plans").insert({ order_id, notes });
    await logAction("plan_add", `Plan for order #${order_id}`);
    planForm.reset();
    loadPlans();
  });
}

// BILLING

const billForm = document.getElementById("billForm");
const billsTableBody = document.querySelector("#billsTable tbody");

async function loadBills() {
  const { data, error } = await supabaseClient.from("bills").select("*");
  if (error) {
    console.error(error);
    return;
  }
  billsTableBody.innerHTML = "";
  data.forEach((b) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${b.order_id}</td>
      <td>₹${b.amount}</td>
      <td><span class="badge">${b.status}</span></td>
      <td>${b.updated_at}</td>
    `;
    billsTableBody.appendChild(tr);
  });
}

if (billForm) {
  billForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const order_id = document.getElementById("bill_order_id").value;
    const amount = parseInt(document.getElementById("bill_amount").value, 10);
    const status = document.getElementById("bill_status").value;
    const notes = document.getElementById("bill_notes").value;

    await supabaseClient.from("bills").upsert({ order_id, amount, status, notes });
    await logAction("bill_update", `Bill for order #${order_id}`);
    billForm.reset();
    loadBills();
  });
}

// NOTIFICATIONS

const notificationForm = document.getElementById("notificationForm");
const notificationsTableBody = document.querySelector("#notificationsTable tbody");

async function loadAdminNotifications() {
  const { data, error } = await supabaseClient
    .from("notifications")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    console.error(error);
    return;
  }
  notificationsTableBody.innerHTML = "";
  data.forEach((n) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${n.title}</td>
      <td>${n.message}</td>
      <td>${n.created_at}</td>
    `;
    notificationsTableBody.appendChild(tr);
  });
}

if (notificationForm) {
  notificationForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("notif_title").value;
    const message = document.getElementById("notif_message").value;
    await supabaseClient.from("notifications").insert({ title, message });
    await logAction("notification_send", title);
    notificationForm.reset();
    loadAdminNotifications();
  });
}

// REVIEWS

const reviewsAdminTableBody = document.querySelector("#reviewsAdminTable tbody");

async function loadAdminReviews() {
  const { data, error } = await supabaseClient.from("reviews").select("*");
  if (error) {
    console.error(error);
    return;
  }
  reviewsAdminTableBody.innerHTML = "";
  data.forEach((r) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${r.name}</td>
      <td>${r.rating}</td>
      <td>${r.message}</td>
      <td>${r.visible ? "Yes" : "No"}</td>
      <td>
        <button class="btn" data-toggle="${r.id}">Toggle Visibility</button>
      </td>
    `;
    reviewsAdminTableBody.appendChild(tr);
  });

  reviewsAdminTableBody.querySelectorAll("button[data-toggle]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.toggle;
      const review = data.find((r) => r.id == id);
      await supabaseClient
        .from("reviews")
        .update({ visible: !review.visible })
        .eq("id", id);
      await logAction("review_visibility", `Review #${id}`);
      loadAdminReviews();
    });
  });
}

// LOGS

const logsTableBody = document.querySelector("#logsTable tbody");

async function loadLogs() {
  const { data, error } = await supabaseClient
    .from("logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) {
    console.error(error);
    return;
  }
  logsTableBody.innerHTML = "";
  data.forEach((l) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${l.created_at}</td>
      <td>${l.user_id || "-"}</td>
      <td>${l.action}</td>
      <td>${l.details || ""}</td>
    `;
    logsTableBody.appendChild(tr);
  });
}


// INITIAL LOAD

loadAdminMenu();
loadServices();
loadSlotsAdmin();
loadOrders();
loadPlans();
loadBills();
loadAdminNotifications();
loadAdminReviews();
loadLogs();

// ===== DASHBOARD NAVIGATION & MOBILE TOGGLE =====

async function updateDashboardLinks() {
  const { data } = await supabaseClient.auth.getUser();
  if (!data.user) return;

  const { data: profile } = await supabaseClient
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  const userDashboardLink = document.getElementById("userDashboardLink");
  if (userDashboardLink) {
    userDashboardLink.style.display = "none";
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
