// script.js

// BASIC NAV & HERO SLIDER

let currentUserRole = null;
let currentUserId = null;

async function initializeUserSession() {
  const { data } = await supabaseClient.auth.getUser();
  if (data.user) {
    currentUserId = data.user.id;
    const { data: profile } = await supabaseClient
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();
    if (profile) currentUserRole = profile.role;
  }
  if (typeof refreshNavAuth === 'function') refreshNavAuth();
}
initializeUserSession();


const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });
}

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth" });
}

const heroSlider = document.getElementById("heroSlider");
let heroIndex = 0;

function rotateHero() {
  if (!heroSlider) return;
  const slides = heroSlider.children.length;
  heroIndex = (heroIndex + 1) % slides;
  heroSlider.style.transform = `translateX(-${heroIndex * 100}%)`;
}
setInterval(rotateHero, 5000);

// AUTH STATE FOR NAV LOGIN/LOGOUT

const navAuth = document.getElementById("navAuth");

async function refreshNavAuth() {
  if (!navAuth || !window.supabaseClient) return;
  const { data } = await supabaseClient.auth.getUser();
  const dashboardLink = document.getElementById("dashboardLink");
  
  if (data.user) {
    // User is logged in
    navAuth.textContent = "Logout";
    navAuth.onclick = async (e) => {
      e.preventDefault();
      await supabaseClient.auth.signOut();
      window.location.reload();
    };
    
    // Show dashboard link and determine which dashboard to show
    if (dashboardLink) {
      dashboardLink.style.display = "inline-block";
      dashboardLink.onclick = async (e) => {
        e.preventDefault();
        
        // Get user role and redirect to correct dashboard
        const { data: profileData } = await supabaseClient
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .single();
        
        if (profileData && profileData.role === "admin") {
          window.location.href = "admin.html";
        } else {
          window.location.href = "user.html";
        }
      };
    }
  } else {
    // User is not logged in
    navAuth.textContent = "Login";
    navAuth.onclick = () => (window.location.href = "login.html");
    
    // Hide dashboard link
    if (dashboardLink) {
      dashboardLink.style.display = "none";
    }
  }
}
if (navAuth) {
  refreshNavAuth();
}


// LOGGING UTILITY

async function logAction(action, details) {
  try {
    const user = await getCurrentUser();
    await supabaseClient.from("logs").insert({
      action,
      details,
      user_id: user ? user.id : null
    });
  } catch (err) {
    console.error("Log error", err);
  }
}

// LOGIN / REGISTER PAGE LOGIC

const tabLoginBtn = document.getElementById("tabLoginBtn");
const tabRegisterBtn = document.getElementById("tabRegisterBtn");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

if (tabLoginBtn && tabRegisterBtn) {
  tabLoginBtn.addEventListener("click", () => {
    tabLoginBtn.classList.add("active");
    tabRegisterBtn.classList.remove("active");
    loginForm.style.display = "block";
    registerForm.style.display = "none";
  });

  tabRegisterBtn.addEventListener("click", () => {
    tabRegisterBtn.classList.add("active");
    tabLoginBtn.classList.remove("active");
    loginForm.style.display = "none";
    registerForm.style.display = "block";
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("login_email").value;
    const password = document.getElementById("login_password").value;

    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      alert("Login failed: " + error.message);
      return;
    }

    await logAction("login", `User logged in: ${email}`);

    const { data: profileData } = await supabaseClient
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();

    if (profileData && profileData.role === "admin") {
      window.location.href = "admin.html";
    } else {
      window.location.href = "user.html";
    }
  });
}

if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const full_name = document.getElementById("reg_full_name").value;
    const phone = document.getElementById("reg_phone").value;
    const email = document.getElementById("reg_email").value;
    const password = document.getElementById("reg_password").value;
    const role = document.getElementById("reg_role").value;

    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password
    });

    if (error) {
      alert("Registration failed: " + error.message);
      return;
    }

    await supabaseClient.from("profiles").upsert({
      id: data.user.id,
      full_name,
      phone,
      role
    });

    await logAction("register", `New ${role} registered: ${email}`);
    alert("Registration successful. Please login.");
    window.location.href = "login.html";
  });
}

// RESERVATION SLOTS + FORM

const slotSelect = document.getElementById("res_slot");
const reservationForm = document.getElementById("reservationForm");

async function loadSlots() {
  if (!slotSelect) return;
  const { data, error } = await supabaseClient
    .from("reservation_slots")
    .select("*")
    .order("start_time");
  if (error) {
    console.error(error);
    return;
  }

  slotSelect.innerHTML = "";
  data.forEach((s) => {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = `${s.name} (${s.start_time} - ${s.end_time})`;
    slotSelect.appendChild(opt);
  });
}
if (slotSelect) loadSlots();

if (reservationForm) {
  reservationForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("res_name").value;
    const phone = document.getElementById("res_phone").value;
    const email = document.getElementById("res_email").value;
    const date = document.getElementById("res_date").value;
    const slot_id = document.getElementById("res_slot").value;
    const guests = parseInt(document.getElementById("res_guests").value, 10);
    const type = document.getElementById("res_type").value;
    const message = document.getElementById("res_message").value;

    const { data: reservation, error } = await supabaseClient
      .from("reservations")
      .insert({
        name,
        phone,
        email,
        event_date: date,
        slot_id,
        guests,
        event_type: type,
        notes: message
      })
      .select()
      .single();

    if (error) {
      alert("Reservation failed: " + error.message);
      return;
    }

    await logAction("reservation_create", `Reservation #${reservation.id} created`);

    alert("Reservation submitted successfully. Admin will contact you.");
    reservationForm.reset();
  });
}

// REVIEWS DISPLAY & SUBMISSION

const reviewsList = document.getElementById("reviewsList");
const reviewForm = document.getElementById("reviewForm");

async function loadReviews() {
  if (!reviewsList) return;
  const { data, error } = await supabaseClient
    .from("reviews")
    .select("*")
    .eq("visible", true)
    .order("created_at", { ascending: false })
    .limit(6);
  if (error) {
    console.error(error);
    return;
  }

  reviewsList.innerHTML = "";
  data.forEach((r) => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <h3 class="card-title">${r.name}</h3>
      <p class="card-meta">Rating: ${"★".repeat(r.rating)}${"☆".repeat(
      5 - r.rating
    )}</p>
      <p style="margin-top:0.5rem;">${r.message}</p>
    `;
    reviewsList.appendChild(div);
  });
}
if (reviewsList) loadReviews();

if (reviewForm) {
  reviewForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("review_name").value;
    const rating = parseInt(document.getElementById("review_rating").value, 10);
    const message = document.getElementById("review_message").value;

    const { error } = await supabaseClient.from("reviews").insert({
      name,
      rating,
      message,
      visible: true
    });

    if (error) {
      alert("Review failed: " + error.message);
      return;
    }

    await logAction("review_add", `Review by ${name}`);
    reviewForm.reset();
    loadReviews();
  });
}

// RESERVATION SUMMARY PANEL (SYNCED FROM MENU)

const summaryItemsContainer = document.getElementById("summaryItems");
const summaryTotalEl = document.getElementById("summaryTotal");

function loadSummaryFromStorage() {
  if (!summaryItemsContainer || !summaryTotalEl) return;
  const summary = JSON.parse(localStorage.getItem("menuSummary") || "[]");
  let total = 0;
  summaryItemsContainer.innerHTML = "";
  summary.forEach((item) => {
    total += item.price_per_plate * item.qty;
    const p = document.createElement("p");
    p.textContent = `${item.name} × ${item.qty} (₹${item.price_per_plate})`;
    summaryItemsContainer.appendChild(p);
  });
  summaryTotalEl.textContent = "₹" + total;
}
loadSummaryFromStorage();
window.addEventListener("storage", loadSummaryFromStorage);
