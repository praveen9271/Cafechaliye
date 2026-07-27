# Cafe Chaliye — Production Handoff Guide

Last verified: 4 July 2026

This is the main handoff document for Cafe Chaliye. The application now uses one MongoDB-backed menu, creates server-verified orders, provides working admin operations, and includes security controls and automated tests.

> Never share or commit `server/.env`. Share `server/.env.example` and transmit real secrets securely.

## 1. Product overview

Cafe Chaliye is a full-stack vegetarian cafe website and operations dashboard.

- Customers browse the live MongoDB menu, maintain a local cart, and create real orders.
- Prices and totals are recalculated by the server; client totals are never trusted.
- WhatsApp and phone confirmation remain optional after an order is saved.
- Admins manage menu availability/content, orders, inventory, waste, and reports.
- Reports and the dashboard use live order/waste aggregation data.

## 2. Stack

### Client

- React 18, Vite 8, React Router 6
- Tailwind CSS and custom CSS
- Axios, Framer Motion, Recharts, React Icons
- Vitest, Testing Library, and jsdom

### Server

- Node.js, Express 5, MongoDB, Mongoose
- JWT authentication and bcrypt password hashing
- Zod request validation
- Helmet, restricted CORS, JSON/body limits, and auth rate limiting
- Node test runner, Supertest, and MongoDB Memory Server

## 3. Structure

```text
Cafechaliye/
├── PROJECT_HANDOFF.md
├── client/
│   ├── public/
│   │   ├── menu/                   # Menu sprite sheets
│   │   └── _redirects             # SPA rewrite for compatible hosts
│   ├── src/
│   │   ├── components/
│   │   ├── config/cafe.js          # Brand/contact/delivery configuration
│   │   ├── context/                # Auth, menu, and cart state
│   │   ├── pages/                  # Public and admin pages
│   │   ├── services/api.js
│   │   └── test/                   # Frontend smoke tests
│   ├── vercel.json                 # Vercel SPA rewrite
│   └── package.json
└── server/
    ├── config/                     # Database and environment validation
    ├── controllers/
    ├── data/menuSeed.js            # Canonical 66-item seed definition
    ├── middleware/                 # Auth, validation, errors
    ├── models/
    ├── routes/
    ├── scripts/seedMenu.js
    ├── services/seedService.js
    ├── test/api.test.js
    ├── validation/schemas.js
    └── server.js
```

`node_modules/`, `client/dist/`, and log files are generated artifacts, not source.

## 4. Local setup

Prerequisites: current Node.js LTS, npm, and either local MongoDB or MongoDB Atlas.

### Backend

```powershell
cd server
npm install
Copy-Item .env.example .env
# Set real development values in .env
npm run dev
```

### Frontend

```powershell
cd client
npm install
npm run dev
```

The client defaults to `http://localhost:5000/api`. Override it with `client/.env.local` when needed:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

## 5. Environment variables

Backend template:

```dotenv
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/cafechaliye
JWT_SECRET=generate_a_random_secret_of_at_least_32_characters
ADMIN_EMAIL=set_an_admin_email
ADMIN_PASSWORD=set_a_strong_password_of_at_least_12_characters
ALLOWED_ORIGINS=http://localhost:5173
JWT_EXPIRES_IN=1d
INVENTORY_AUTO_DECREMENT=false
```

| Variable | Required | Purpose |
|---|---:|---|
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | JWT signing secret |
| `ADMIN_EMAIL` | Production | Admin seeded when that email does not exist |
| `ADMIN_PASSWORD` | Production | Password for first-time admin seed |
| `ALLOWED_ORIGINS` | Production | Comma-separated exact CORS origins |
| `JWT_EXPIRES_IN` | No | Token lifetime; defaults to `1d` |
| `INVENTORY_AUTO_DECREMENT` | No | Decrement linked stock when an order first becomes Completed |
| `PORT` | No | Defaults to `5000` |
| `NODE_ENV` | No | Use `production` on the deployed API |

Production startup refuses missing required values, missing admin/CORS configuration, weak/example JWT or admin credentials, the example Mongo URI, or an invalid/example admin email.

## 6. Startup and menu migration

`server.js` validates configuration, awaits MongoDB, completes seed/migration work, and only then opens the HTTP listener.

The seed service:

1. Creates the configured admin only when that email does not exist.
2. Removes legacy menu records without a stable `slug`.
3. Upserts all 66 canonical menu definitions by slug without overwriting later admin edits.

Run the migration explicitly if required:

```powershell
cd server
npm run seed
```

Normal server startup also performs this idempotent seed. Changing `ADMIN_PASSWORD` does not modify an existing user's password.

## 7. Client routes

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Landing page and live menu |
| `/menu` | Public | Redirect to homepage menu section |
| `/login` | Public | Login and customer registration |
| `/cart` | Public | Delivery/pickup checkout and order creation |
| `/dashboard` | Admin | Live waste/order dashboard |
| `/dashboard/waste` | Admin | Record and review waste |
| `/dashboard/orders` | Admin | Orders and status updates |
| `/dashboard/inventory` | Admin | Stock list/create/update/delete |
| `/dashboard/reports` | Admin | Revenue, top items, and waste trends |
| `/dashboard/menu` | Admin | Menu create/edit/delete/publish controls |

Frontend protection improves navigation but is not trusted for security. Every admin API independently enforces `protect` plus `adminOnly`.

## 8. Data flow

### Menu and cart

- `MenuContext.jsx` loads `GET /api/menu`.
- `CartContext.jsx` resolves saved cart slug keys against that menu.
- Missing/renamed/unavailable items disappear safely from old carts.
- Menu sprite metadata is stored on MongoDB Menu documents and rendered by `MenuItemImage.jsx`.
- Cart quantities remain in `localStorage` under `cafe-chaliye-cart`.

### Checkout

- `Cart.jsx` sends only item slugs and quantities plus customer/order details.
- The server loads available Menu records and supplies authoritative line prices.
- The server calculates subtotal, INR 30 delivery fee where applicable, and total.
- Successful checkout stores an Order, clears the cart, displays a reference, and offers optional WhatsApp/call follow-up.
- There is no online payment gateway.

### Inventory

- Inventory items have stock, threshold, unit, and an optional Menu link.
- Low stock means `stock <= threshold`.
- With `INVENTORY_AUTO_DECREMENT=true`, linked stock is decremented once when a non-completed order transitions to Completed.
- Insufficient stock is not allowed to become negative; the order status update still succeeds. This behavior should be reviewed if strict stock reservation is later required.

## 9. API reference

Local API base: `http://localhost:5000/api`

Protected requests use `Authorization: Bearer <jwt>`.

### Public

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Create customer and return token |
| POST | `/auth/login` | Authenticate and return token |
| GET | `/menu` | Available canonical menu |
| POST | `/orders` | Create validated, server-priced order |
| GET | `/health` | Uptime response; this route is at server root, not `/api` |

Order request:

```json
{
  "customerName": "Customer Name",
  "phone": "9876543210",
  "address": "Required for delivery",
  "note": "Optional",
  "orderType": "delivery",
  "items": [{ "id": "veg-burger", "quantity": 2 }]
}
```

Extra client-supplied price or total fields are discarded and never used.

### Admin-only

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/menu/admin` | All menu items, including hidden |
| POST | `/menu` | Create menu item |
| PATCH | `/menu/:id` | Edit or toggle item |
| DELETE | `/menu/:id` | Delete item |
| GET | `/orders` | Recent orders |
| GET | `/orders/summary?days=30` | Revenue/order/top-item aggregation |
| PATCH | `/orders/:id/status` | Set Pending/Preparing/Completed/Cancelled |
| GET | `/waste` | Recent waste records |
| POST | `/waste` | Add positive validated waste quantity |
| GET | `/waste/summary?days=30` | Totals and daily trend |
| GET | `/inventory` | Inventory list |
| POST | `/inventory` | Add inventory item |
| PATCH | `/inventory/:id` | Edit stock/item fields |
| DELETE | `/inventory/:id` | Delete inventory item |

## 10. Security controls

- Passwords are hashed by the User model using bcrypt.
- JWTs are short-lived and configured by `JWT_EXPIRES_IN`.
- All admin routes require a valid token and `role === "admin"`.
- Zod validates and normalizes every mutating request body.
- Order prices/totals come only from MongoDB Menu records.
- Numeric menu, waste, inventory, and quantity fields have server-side ranges.
- Helmet sets security headers.
- Request bodies are limited to 100 KB.
- All API traffic has a basic rate limit; login and registration have a stricter additional limit.
- CORS accepts only configured origins (origin-less server requests remain allowed).
- Central errors hide stack traces/internal errors from clients.
- Server logs never print tokens, passwords, connection strings, or `.env` values.
- Production dependency audits reported 0 vulnerabilities after fixes on 4 July 2026.

## 11. Testing and quality commands

```powershell
# Server
cd server
npm run lint
npm test
npm audit --omit=dev

# Client
cd client
npm run lint
npm test
npm run build
npm audit --omit=dev
```

Latest verification:

- Server ESLint: passed
- Server integration tests: 6 passed
- Client ESLint: passed
- Client smoke tests: 2 passed
- Vite production build: passed
- Server and client audits: 0 vulnerabilities after `npm audit fix`

Server tests cover registration/login, customer-versus-admin authorization, menu CRUD, server-side order pricing, invalid orders, waste validation, and production configuration refusal. Client tests cover real cart submission/clearing and protected-route redirect.

## 12. Deployment

### Frontend

- Set `VITE_API_URL` at build time.
- Run `npm run build`; deploy `client/dist/`.
- `_redirects` supports Netlify-style SPA rewrites.
- `vercel.json` supports Vercel SPA rewrites.
- For another host, rewrite unknown paths to `/index.html`.

### Backend

- Set all production environment variables in the hosting platform.
- Restrict `ALLOWED_ORIGINS` to the HTTPS frontend origin(s).
- Put the service behind HTTPS/reverse proxy and use `/health` for uptime checks.
- For Atlas, allow only the backend's outbound IP where the hosting platform permits stable allowlisting. Avoid permanent `0.0.0.0/0` access.
- Configure MongoDB backups and rotate JWT/admin credentials periodically.

### External images policy

Menu sprite sheets are local and should remain the production menu assets. The homepage still uses external Unsplash ambience/gallery images. Before commercial launch, confirm licensing and availability requirements; preferred long-term policy is to replace them with optimized, owned local images and retain attribution/licence records.

## 13. Important files

- `client/src/App.jsx`: routes and providers
- `client/src/context/MenuContext.jsx`: canonical menu loading
- `client/src/context/CartContext.jsx`: persistent cart resolution
- `client/src/pages/Cart.jsx`: order creation
- `client/src/pages/MenuAdmin.jsx`: admin menu management
- `client/src/config/cafe.js`: cafe/contact/delivery constants
- `server/server.js`: secure app and startup sequence
- `server/validation/schemas.js`: request contracts
- `server/controllers/orderController.js`: trusted pricing and analytics
- `server/data/menuSeed.js`: canonical seed definitions
- `server/test/api.test.js`: backend acceptance tests

## 14. Remaining business decisions

- Decide whether WhatsApp confirmation is operationally required or merely optional; it is currently optional.
- Decide whether inventory should become recipe/ingredient based. Current optional auto-decrement links one inventory record to one menu item and decrements by ordered quantity.
- Decide whether online payments, refunds, delivery zones, taxes, discounts, and customer order history are required.
- Replace external ambience images with owned assets if the production media policy requires it.

## 15. Handoff checklist

- [ ] Provide source repository and this document.
- [ ] Provide secrets through a secure channel.
- [ ] Confirm the production MongoDB database and backup policy.
- [ ] Run `npm run seed` or start the backend once against the intended database.
- [ ] Verify all 66 menu items and current prices with the cafe owner.
- [ ] Rotate the initial admin password after first access.
- [ ] Set exact HTTPS frontend origin(s) in `ALLOWED_ORIGINS`.
- [ ] Run both lint/test suites and the frontend build in CI.
- [ ] Smoke-test one real pickup and delivery order before launch.
