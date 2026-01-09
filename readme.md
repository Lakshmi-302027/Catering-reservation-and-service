# Catering – Indian Catering Reservation & Ordering System

A fully scrollable, mobile-responsive web application for managing Indian catering services with Supabase backend.

## File Structure

```
Catering Reservation and service/
├── index.html          # Homepage
├── login.html          # Login/Register page
├── admin.html          # Admin Dashboard
├── user.html           # user Dashboard
├── menu.html           # menu Dashboard
├── styles.css          # All CSS styles
├── script.js           # Main JavaScript (logging, slider, navigation)
├── admin.js            # Admin dashboard functionality
├── user.js             # user dashboard functionality
├── menu.js             # menu dashboard functionality
├── config.js           # Supabase configuration
├── init.js             # Default data initialization
└── README.md           # This file
```

### Features 

### Public Website
- Hero image slider with Indian catering theme.
- Sections: Home, About, Menu, Services, Gallery, Chefs, Reviews, Reservation, Login.
- Catering reservation form with time slot and guest count.
- Live review/feedback and rating displayed on homepage.

### Authentication
- Login / Register with Supabase.
- Role-based access: **admin** (catering owner) and **user** (customer).
- Demo credentials seeded via `init.js`:
  - Admin: `admin@catering.in` / `Admin@123`
  - User: `user@catering.in` / `User@123`

### Menu Dashboard
- Filters: All, Breakfast, Lunch, Dinner, Snacks, Drinks, Desserts.
- Items in card format with name, description, price per plate and quantity.
- Item popup with details and quantity selector.
- Live summary panel synced to `localStorage`, attached to reservation form.

### Admin Dashboard
- Menu management (Add, Edit, Delete).
- Service management.
- Reservation timings (slot) management.
- Order requests view with approve / reject and search filter.
- Catering plan management.
- Billing & receipts: assign amounts and statuses.
- Notifications: send messages to all reservations / users.
- Reviews moderation for homepage.
- Comprehensive logging: all actions inserted into `logs` table.

### User Dashboard
- Profile with assigned catering orders and timing.
- Cart view from menu summary; place orders.
- Order history.
- Transactions list.
- Receipts view and download (demo).
- Notifications.
- Payments (multiple methods, demo).

## Tech Stack

- HTML, CSS, vanilla JavaScript.
- Supabase Auth + Postgres (Supabase JS v2).

## Usage

- Admin uses `admin.html` to manage menu, services, slots, orders, plans, bills, notifications, and reviews.
- User browses `index.html`, chooses menu items via `menu.html`, then reserves and tracks everything via `user.html`.

## live demo
- live at : https://silly-fairy-9a5bf7.netlify.app/


