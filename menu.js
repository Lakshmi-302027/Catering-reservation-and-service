// menu.js

const filtersContainer = document.getElementById("menuFilters");
const menuItemsGrid = document.getElementById("menuItemsGrid");
const menuSummaryItems = document.getElementById("menuSummaryItems");
const menuSummaryTotal = document.getElementById("menuSummaryTotal");
const menuAuthLink = document.getElementById("menuAuthLink");

const modalBackdrop = document.getElementById("itemModalBackdrop");
const modalItemName = document.getElementById("modalItemName");
const modalItemDesc = document.getElementById("modalItemDesc");
const modalItemCategory = document.getElementById("modalItemCategory");
const modalItemType = document.getElementById("modalItemType");
const modalItemPrice = document.getElementById("modalItemPrice");
const modalQty = document.getElementById("modalQty");
const modalAddToCartBtn = document.getElementById("modalAddToCartBtn");

let allMenuItems = [];
// Static demo items used when there is no data in Supabase
// Static demo items used when there is no data in Supabase
// Static demo items with image URLs for menu page
const demoMenuItems = [
  // === MAIN DEMO (from homepage) ===
  {
    id: 101,
    name: "South Indian Breakfast Combo",
    description: "Idli, vada, masala dosa, chutney and sambar.",
    category: "breakfast",
    type: "main",
    price_per_plate: 150,
    is_veg: true,
    image_url: "images/South Indian Breakfast Combo.jpg"
  },
  {
    id: 102,
    name: "North Indian Premium Thali",
    description: "Paneer curry, dal, seasonal sabzi, roti, rice, salad and dessert.",
    category: "lunch",
    type: "main",
    price_per_plate: 250,
    is_veg: true,
    image_url: "images/North Indian Premium Thali.jpg"
  },
  {
    id: 103,
    name: "Hyderabadi Dum Biryani",
    description: "Authentic basmati biryani with raita and mirchi ka salan.",
    category: "dinner",
    type: "main",
    price_per_plate: 280,
    is_veg: false,
    image_url: "images/Hyderabadi Dum Biryani.jpg"
  },
  {
    id: 104,
    name: "Live Chaat Counter",
    description: "Pani puri, dahi puri, sev puri and bhel.",
    category: "snacks",
    type: "starter",
    price_per_plate: 180,
    is_veg: true,
    image_url: "images/Live Chart Counter.jpg"
  },
  {
    id: 105,
    name: "Tandoori Platter",
    description: "Paneer tikka, malai tikka and veg seekh kebab.",
    category: "snacks",
    type: "starter",
    price_per_plate: 260,
    is_veg: true,
    image_url: "images/Tandoori Platter.jpg"
  },
  {
    id: 106,
    name: "Indian Dessert Bar",
    description: "Gulab jamun, rasmalai, payasam, kulfi and ice creams.",
    category: "dessert",
    type: "dessert",
    price_per_plate: 160,
    is_veg: true,
    image_url: "images/Indian Desert Bar.jpg"
  },

  // === EXTRA BREAKFAST DEMO ITEMS ===
  {
    id: 201,
    name: "North Indian Breakfast Platter",
    description: "Aloo paratha, curd, pickle and masala chai.",
    category: "breakfast",
    type: "main",
    price_per_plate: 140,
    is_veg: true,
    image_url: "images/North Indian Breakfast Platter.jpg"
  },
  {
    id: 202,
    name: "Poha & Upma Combo",
    description: "Light breakfast combo with poha, vegetable upma and filter coffee.",
    category: "breakfast",
    type: "main",
    price_per_plate: 120,
    is_veg: true,
    image_url: "images/Poha and Upma Combo.jpg"
  },
  {
    id: 203,
    name: "Mini Idli & Pongal Counter",
    description: "Ghee pongal, mini idlis with sambar and chutneys.",
    category: "breakfast",
    type: "main",
    price_per_plate: 160,
    is_veg: true,
    image_url: "https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg"
  },

  // === EXTRA LUNCH / DINNER MAINS ===
  {
    id: 301,
    name: "South Indian Wedding Meals",
    description: "Banana leaf meals with sambar, rasam, kootu, poriyal and sweets.",
    category: "lunch",
    type: "main",
    price_per_plate: 280,
    is_veg: true,
    image_url: "images/South Indian Breakfast Combo.jpg"
  },
  {
    id: 302,
    name: "Punjabi Dhaba Thali",
    description: "Dal makhani, paneer butter masala, jeera rice, naan and salad.",
    category: "dinner",
    type: "main",
    price_per_plate: 290,
    is_veg: true,
    image_url: "images/Punjabi daba thali.jpg"
  },
  {
    id: 303,
    name: "Veg Biryani & Raita",
    description: "Layered vegetable biryani served with boondi raita.",
    category: "lunch",
    type: "main",
    price_per_plate: 220,
    is_veg: true,
    image_url: "images/Hyderabadi Dum Biryani.jpg"
  },
  {
    id: 304,
    name: "Andhra Spicy Non-Veg Thali",
    description: "Spicy chicken curry, mutton fry, rice, rasam and curd.",
    category: "dinner",
    type: "main",
    price_per_plate: 320,
    is_veg: false,
    image_url: "images/Andhra spicy non-veg thali.jpg"
  },

  // === STARTERS / SNACKS ===
  {
    id: 401,
    name: "Veg Starter Platter",
    description: "Paneer tikka, hara bhara kabab, veg cutlet and gobi 65.",
    category: "snacks",
    type: "starter",
    price_per_plate: 230,
    is_veg: true,
    image_url: "https://images.pexels.com/photos/1092730/pexels-photo-1092730.jpeg"
  },
  {
    id: 402,
    name: "Chaat & Street Food Counter",
    description: "Samosa, pav bhaji, dahi puri and bhel puri live counter.",
    category: "snacks",
    type: "starter",
    price_per_plate: 210,
    is_veg: true,
    image_url: "images/Chart and street food counter.jpg"
  },
  {
    id: 403,
    name: "Non-Veg Starter Platter",
    description: "Chicken tikka, tandoori chicken and seekh kebab.",
    category: "snacks",
    type: "starter",
    price_per_plate: 280,
    is_veg: false,
    image_url: "images/Tandoori Platter.jpg"
  },

  // === DRINKS ===
  {
    id: 501,
    name: "Welcome Drinks Station",
    description: "Fresh lime soda, jaljeera, kokum sharbat and buttermilk.",
    category: "drinks",
    type: "drink",
    price_per_plate: 80,
    is_veg: true,
    image_url: "images/Lassie and shakes counter.jpg"
  },
  {
    id: 502,
    name: "Lassi & Shakes Counter",
    description: "Sweet lassi, salted lassi, mango shake and badam milk.",
    category: "drinks",
    type: "drink",
    price_per_plate: 110,
    is_veg: true,
    image_url: "images/Lassie and shakes counter.jpg"
  },

  // === DESSERTS ===
  {
    id: 601,
    name: "Traditional Mithai Counter",
    description: "Gajar ka halwa, besan ladoo, jalebi and rabri.",
    category: "dessert",
    type: "dessert",
    price_per_plate: 170,
    is_veg: true,
    image_url: "images/Traditional Mithai Counter.jpg"
  },
  {
    id: 602,
    name: "South Indian Sweet Platter",
    description: "Kesari, payasam, mysore pak and coconut burfi.",
    category: "dessert",
    type: "dessert",
    price_per_plate: 160,
    is_veg: true,
    image_url: "images/Desert sand sweet counters.jpg"
  }
];



let activeFilter = "all";
let currentModalItem = null;

function syncMenuSummaryToStorage(summary) {
  localStorage.setItem("menuSummary", JSON.stringify(summary));
  window.dispatchEvent(new Event("storage"));
}

function getCurrentSummary() {
  return JSON.parse(localStorage.getItem("menuSummary") || "[]");
}

function renderSummary() {
  const summary = getCurrentSummary();
  menuSummaryItems.innerHTML = "";
  let total = 0;

  summary.forEach((i) => {
    total += i.price_per_plate * i.qty;
    const p = document.createElement("p");
    p.textContent = `${i.name} × ${i.qty} (₹${i.price_per_plate})`;
    menuSummaryItems.appendChild(p);
  });

  menuSummaryTotal.textContent = "₹" + total;
}

async function loadMenuItems() {
  try {
    const { data, error } = await supabaseClient
      .from("menu_items")
      .select("*")
      .order("category");

    if (error) {
      console.warn("Supabase error, using demo items instead:", error.message);
      allMenuItems = demoMenuItems;          // fallback to static demo menu
    } else if (!data || data.length === 0) {
      console.info("No menu_items found, using demo items.");
      allMenuItems = demoMenuItems;          // fallback when table is empty
    } else {
      allMenuItems = data;                   // normal case: use DB data
    }
  } catch (e) {
    console.error("loadMenuItems failed, using demo items:", e);
    allMenuItems = demoMenuItems;            // fallback on any unexpected error
  }

  renderMenuItems();                         // render based on allMenuItems
}


function renderMenuItems() {
  if (!menuItemsGrid) return;
  menuItemsGrid.innerHTML = "";
  const items = allMenuItems.filter(
    (i) => activeFilter === "all" || i.category === activeFilter
  );
  items.forEach((item) => {
    const div = document.createElement("div");
    div.className = "card menu-card";
    div.innerHTML = `
      <img src="${item.image_url || 'https://via.placeholder.com/300x200?text=No+Image'}" 
           alt="${item.name}" />
      <h3 class="card-title">${item.name}</h3>
      <p>${item.description || ""}</p>
      <p class="card-meta">${item.category} • ${item.type} • ${
      item.is_veg ? "Veg" : "Non-veg"
    }</p>
      <div class="menu-price">₹${item.price_per_plate} / plate</div>
      <button class="btn btn-primary" data-id="${item.id}">View Details</button>
    `;
    menuItemsGrid.appendChild(div);
  });

  menuItemsGrid.querySelectorAll("button[data-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      openItemModal(id);
    });
  });
}



function openItemModal(id) {
  const item = allMenuItems.find((i) => i.id == id);
  if (!item) return;
  currentModalItem = item;
  
  // Create modal HTML with image
  const modalContent = `
    <img src="${item.image_url || 'https://via.placeholder.com/300x200?text=No+Image'}" 
         alt="${item.name}" 
         style="width:100%; height:250px; object-fit:cover; border-radius:0.75rem; margin-bottom:0.75rem;" />
    <h3 id="modalItemName">${item.name}</h3>
    <p id="modalItemDesc" style="margin:0.25rem 0 0.5rem;">${item.description || ""}</p>
    <p><span id="modalItemCategory">${item.category}</span> • <span id="modalItemType">${item.type}</span></p>
    <p style="margin-top:0.5rem;"><strong>Price:</strong> <span id="modalItemPrice">₹${item.price_per_plate}</span></p>

    <div class="menu-actions" style="margin-top:0.75rem;">
      <label>Quantity:</label>
      <input type="number" id="modalQty" class="qty-input" min="1" value="10" />
      <button class="btn btn-primary" id="modalAddToCartBtn">Add to Summary</button>
    </div>

    <button class="btn" style="margin-top:0.75rem;" onclick="closeItemModal()">Close</button>
  `;
  
  const modal = document.querySelector(".modal");
  modal.innerHTML = modalContent;
  
  // Reattach event listener to the new button
  document.getElementById("modalAddToCartBtn").addEventListener("click", () => {
    if (!currentModalItem) return;
    const qty = parseInt(document.getElementById("modalQty").value, 10) || 1;
    const summary = getCurrentSummary();
    const idx = summary.findIndex((i) => i.id === currentModalItem.id);
    if (idx > -1) {
      summary[idx].qty += qty;
    } else {
      summary.push({
        id: currentModalItem.id,
        name: currentModalItem.name,
        price_per_plate: currentModalItem.price_per_plate,
        qty
      });
    }
    syncMenuSummaryToStorage(summary);
    renderSummary();
    closeItemModal();
  });

  modalBackdrop.style.display = "flex";
}


function closeItemModal() {
  modalBackdrop.style.display = "none";
  currentModalItem = null;
}
window.closeItemModal = closeItemModal;

if (modalAddToCartBtn) {
  modalAddToCartBtn.addEventListener("click", () => {
    if (!currentModalItem) return;
    const qty = parseInt(modalQty.value, 10) || 1;
    const summary = getCurrentSummary();
    const idx = summary.findIndex((i) => i.id === currentModalItem.id);
    if (idx > -1) {
      summary[idx].qty += qty;
    } else {
      summary.push({
        id: currentModalItem.id,
        name: currentModalItem.name,
        price_per_plate: currentModalItem.price_per_plate,
        qty
      });
    }
    syncMenuSummaryToStorage(summary);
    renderSummary();
    closeItemModal();
  });
}

if (filtersContainer) {
  filtersContainer.addEventListener("click", (e) => {
    if (!e.target.classList.contains("chip")) return;
    filtersContainer
      .querySelectorAll(".chip")
      .forEach((c) => c.classList.remove("active"));
    e.target.classList.add("active");
    activeFilter = e.target.dataset.filter;
    renderMenuItems();
  });
}

if (menuAuthLink) {
  (async () => {
    const { data } = await supabaseClient.auth.getUser();
    if (data.user) {
      menuAuthLink.textContent = "Logout";
      menuAuthLink.onclick = async (e) => {
        e.preventDefault();
        await supabaseClient.auth.signOut();
        window.location.reload();
      };
    } else {
      menuAuthLink.textContent = "Login";
      menuAuthLink.onclick = () => (window.location.href = "login.html");
    }
  })();
}

// Dashboard link functionality on menu page
const menuDashboardLink = document.getElementById("menuDashboardLink");

if (menuDashboardLink) {
  (async () => {
    const { data } = await supabaseClient.auth.getUser();
    if (data.user) {
      // User is logged in - show dashboard link
      menuDashboardLink.style.display = "inline-block";
      menuDashboardLink.onclick = async (e) => {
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
    } else {
      // User not logged in - hide dashboard link
      menuDashboardLink.style.display = "none";
    }
  })();
}


loadMenuItems();
renderSummary();
