// init.js
// Run once from console or attach to a hidden button for initial demo data seeding.

async function seedDefaultData() {
  // demo roles: admin / user
  const demoUsers = [
    {
      email: "admin@catering.in",
      password: "Admin@123",
      role: "admin",
      full_name: "Master Chef Admin",
      phone: "9999999999"
    },
    {
      email: "user@catering.in",
      password: "User@123",
      role: "user",
      full_name: "Demo User",
      phone: "8888888888"
    }
  ];

  // create demo auth users + profiles
  for (const u of demoUsers) {
    const { data: signUpData, error: signUpError } = await supabaseClient.auth.signUp({
      email: u.email,
      password: u.password
    });
    if (signUpError) {
      console.log("SignUp error (maybe already exists):", u.email, signUpError.message);
      continue;
    }
    const userId = signUpData.user.id;
    await supabaseClient.from("profiles").upsert({
      id: userId,
      full_name: u.full_name,
      phone: u.phone,
      role: u.role
    });
  }

  // demo menu items (Indian catering, per plate pricing)
  const demoMenu = [
    {
      name: "South Indian Breakfast Combo",
      description: "Idli, vada, masala dosa, chutney, sambar.",
      category: "breakfast",
      type: "main",
      price_per_plate: 150,
      is_veg: true
    },
    {
      name: "North Indian Thali",
      description: "Paneer curry, dal, seasonal sabzi, roti, rice, salad, sweet.",
      category: "lunch",
      type: "main",
      price_per_plate: 250,
      is_veg: true
    },
    {
      name: "Hyderabadi Chicken Biryani",
      description: "Authentic dum biryani with raita and salan.",
      category: "dinner",
      type: "main",
      price_per_plate: 280,
      is_veg: false
    },
    {
      name: "Chaat Counter",
      description: "Pani puri, dahi puri, bhel, sev puri live counter.",
      category: "snacks",
      type: "starter",
      price_per_plate: 180,
      is_veg: true
    },
    {
      name: "Tandoori Platter",
      description: "Paneer tikka, veg seekh kebab, malai tikka.",
      category: "snacks",
      type: "starter",
      price_per_plate: 260,
      is_veg: true
    },
    {
      name: "Dessert Counter",
      description: "Gulab jamun, rasmalai, kheer, ice cream.",
      category: "dessert",
      type: "dessert",
      price_per_plate: 160,
      is_veg: true
    }
  ];

  await supabaseClient.from("menu_items").insert(demoMenu);

  // demo reservation slots
  const demoSlots = [
    { name: "Morning Slot", start_time: "08:00", end_time: "12:00" },
    { name: "Afternoon Slot", start_time: "12:00", end_time: "16:00" },
    { name: "Evening Slot", start_time: "18:00", end_time: "22:00" }
  ];
  await supabaseClient.from("reservation_slots").insert(demoSlots);

  console.log("Demo data seeded.");
}
