# Lab 10 — TechNest PostgreSQL API

This Lab 9 progression uses PostgreSQL and TypeORM repositories for products, reviews, a shared cart, orders, and order items. Tables are created with TypeORM synchronization for this learning project; the catalog is seeded only when the products table is empty. Checkout uses a PostgreSQL transaction and locks stock rows before decrementing inventory.

## Setup

1. Create a PostgreSQL database and copy `.env.example` to `.env`.
2. Set `DATABASE_URL` to that database's connection string.
3. Run:

```powershell
npm install
npm start
npm test
```

Default API: `http://localhost:3000/api`. Hosted PostgreSQL connections use SSL; localhost connections do not. `DB_SYNCHRONIZE=true` is for this assignment/demo only; production deployments should use migrations.

Product create/update/delete and order-status updates require `x-role: admin`. Other routes include product search/filters, reviews, cart totals, checkout, order listing, and pending-order cancellation with inventory restoration.

The unit tests run without a database. For the optional integration test, set `TEST_DATABASE_URL` to a throw-away PostgreSQL database; the test does not wipe it.
