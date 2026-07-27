const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret-that-is-long-enough-for-tests";
process.env.ALLOWED_ORIGINS = "http://localhost:5173";

const { createApp } = require("../server");
const User = require("../models/User");
const Menu = require("../models/Menu");
const Order = require("../models/Order");
const Inventory = require("../models/Inventory");
const app = createApp();

const { validateEnvironment } = require("../config/env");
let mongo;
let adminToken;
let customerToken;

test.before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

test.beforeEach(async () => {
  await mongoose.connection.db.dropDatabase();
  const admin = await User.create({ name: "Admin User", email: "admin@test.com", password: "password123", role: "admin" });
  const customer = await User.create({ name: "Customer User", email: "customer@test.com", password: "password123" });
  const [adminLogin, customerLogin] = await Promise.all([
    request(app).post("/api/auth/login").send({ email: admin.email, password: "password123" }),
    request(app).post("/api/auth/login").send({ email: customer.email, password: "password123" }),
  ]);
  adminToken = adminLogin.body.token;
  customerToken = customerLogin.body.token;
});

test.after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

test("registers and logs in a customer", async () => {
  const registered = await request(app).post("/api/auth/register").send({ name: "New User", email: "new@test.com", password: "password123" });
  assert.equal(registered.status, 201);
  assert.equal(registered.body.user.role, "customer");
  const response = await request(app).post("/api/auth/login").send({ email: "new@test.com", password: "password123" });
  assert.equal(response.status, 200);
  assert.ok(response.body.token);
});

test("rejects customer tokens on every admin area", async () => {
  const id = new mongoose.Types.ObjectId().toString();
  const checks = [
    ["get", "/api/menu/admin"],
    ["post", "/api/menu", { slug: "blocked", name: "Blocked", description: "Blocked item", category: "Test", price: 1 }],
    ["patch", `/api/menu/${id}`, { price: 2 }],
    ["delete", `/api/menu/${id}`],
    ["get", "/api/orders"],
    ["get", "/api/orders/summary"],
    ["patch", `/api/orders/${id}/status`, { status: "Completed" }],
    ["get", "/api/waste"],
    ["get", "/api/waste/summary"],
    ["post", "/api/waste", { itemName: "Blocked", quantity: 1, reason: "Blocked" }],
    ["get", "/api/inventory"],
    ["post", "/api/inventory", { name: "Blocked", stock: 1, threshold: 1, unit: "units" }],
    ["patch", `/api/inventory/${id}`, { stock: 2 }],
    ["delete", `/api/inventory/${id}`],
  ];
  for (const [method, endpoint, body] of checks) {
    let call = request(app)[method](endpoint).set("Authorization", `Bearer ${customerToken}`);
    if (body) call = call.send(body);
    const response = await call;
    assert.equal(response.status, 403, `${method.toUpperCase()} ${endpoint}`);
  }
});

test("supports admin menu CRUD and blocks customer creation", async () => {
  const payload = { slug: "test-coffee", name: "Test Coffee", description: "Fresh test coffee", category: "Coffee", price: 100 };
  assert.equal((await request(app).post("/api/menu").set("Authorization", `Bearer ${customerToken}`).send(payload)).status, 403);
  const created = await request(app).post("/api/menu").set("Authorization", `Bearer ${adminToken}`).send(payload);
  assert.equal(created.status, 201);
  const updated = await request(app).patch(`/api/menu/${created.body._id}`).set("Authorization", `Bearer ${adminToken}`).send({ price: 120, available: false });
  assert.equal(updated.body.price, 120);
  assert.equal((await request(app).get("/api/menu")).body.some((item) => item.slug === payload.slug), false);
  const republished = await request(app).patch(`/api/menu/${created.body._id}`).set("Authorization", `Bearer ${adminToken}`).send({ available: true });
  assert.equal(republished.body.available, true);
  assert.equal((await request(app).get("/api/menu")).body.some((item) => item.slug === payload.slug), true);
  assert.equal((await request(app).delete(`/api/menu/${created.body._id}`).set("Authorization", `Bearer ${adminToken}`)).status, 204);
  assert.equal((await request(app).get("/api/menu")).body.some((item) => item.slug === payload.slug), false);
});

test("creates an order using database prices", async () => {
  await Menu.create({ slug: "veg-burger", name: "Veg Burger", description: "Fresh burger", category: "Burger", price: 50, available: true });
  const response = await request(app).post("/api/orders").send({
    customerName: "Guest User", phone: "9876543210", orderType: "pickup",
    items: [{ id: "veg-burger", quantity: 2 }],
  });
  assert.equal(response.status, 201);
  assert.equal(response.body.subtotal, 100);
  assert.equal(response.body.total, 100);
  assert.equal(response.body.items[0].priceAtOrder, 50);
  const savedOrder = await Order.findById(response.body._id).lean();
  assert.equal(savedOrder.total, 100);
  assert.equal(savedOrder.items[0].priceAtOrder, 50);
  assert.equal((await request(app).post("/api/orders").send({ customerName: "Guest User", phone: "9876543210", orderType: "pickup", items: [] })).status, 400);
  assert.equal((await request(app).post("/api/orders").send({ customerName: "Guest User", phone: "9876543210", orderType: "pickup", items: [{ id: "missing", quantity: 1 }] })).status, 400);
  await Menu.updateOne({ slug: "veg-burger" }, { available: false });
  assert.equal((await request(app).post("/api/orders").send({ customerName: "Guest User", phone: "9876543210", orderType: "pickup", items: [{ id: "veg-burger", quantity: 1 }] })).status, 400);
});

test("validates waste quantities", async () => {
  const invalid = await request(app).post("/api/waste").set("Authorization", `Bearer ${adminToken}`).send({ itemName: "Milk", quantity: -2, reason: "Expired" });
  assert.equal(invalid.status, 400);
  const valid = await request(app).post("/api/waste").set("Authorization", `Bearer ${adminToken}`).send({ itemName: "Milk", quantity: 2, reason: "Expired" });
  assert.equal(valid.status, 201);
});

test("production startup validation rejects missing and example secrets", () => {
  const snapshot = {
    NODE_ENV: process.env.NODE_ENV,
    MONGO_URI: process.env.MONGO_URI,
    JWT_SECRET: process.env.JWT_SECRET,
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS,
  };
  process.env.NODE_ENV = "production";
  delete process.env.JWT_SECRET;
  assert.throws(validateEnvironment, /JWT_SECRET/);
  Object.assign(process.env, {
    JWT_SECRET: "a-secure-jwt-secret-that-is-over-32-characters",
    MONGO_URI: "mongodb://localhost:27017/cafechaliye",
    ADMIN_EMAIL: "admin@example.com",
    ADMIN_PASSWORD: "a-secure-admin-password",
    ALLOWED_ORIGINS: "https://example.com",
  });
  assert.throws(validateEnvironment, /MONGO_URI/);
  Object.entries(snapshot).forEach(([key, value]) => {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  });
});

test("rejects malformed, oversized, and disallowed-origin requests with 4xx", async () => {
  const malformed = await request(app).post("/api/orders").set("Content-Type", "application/json").send('{"items":');
  assert.equal(malformed.status, 400);
  const oversized = await request(app).post("/api/orders").send({ payload: "x".repeat(110 * 1024) });
  assert.equal(oversized.status, 413);
  const oversizedWaste = await request(app).post("/api/waste").set("Authorization", `Bearer ${adminToken}`).send({ itemName: "Waste", quantity: 1, reason: "x".repeat(110 * 1024) });
  assert.equal(oversizedWaste.status, 413);
  const cors = await request(app).get("/api/menu").set("Origin", "https://evil.example");
  assert.equal(cors.status, 403);
});


test("serves health, inventory data, and real report aggregations", async () => {
  assert.equal((await request(app).get("/health")).status, 200);
  const inventory = await request(app).post("/api/inventory").set("Authorization", `Bearer ${adminToken}`).send({ name: "Coffee Beans", stock: 2, threshold: 5, unit: "kg" });
  assert.equal(inventory.status, 201);
  assert.equal(inventory.body.lowStock, true);
  assert.equal((await Inventory.countDocuments({ name: "Coffee Beans" })), 1);

  await Menu.create({ slug: "report-coffee", name: "Report Coffee", description: "Reporting coffee", category: "Coffee", price: 80 });
  await request(app).post("/api/orders").send({ customerName: "Report User", phone: "9876543210", orderType: "pickup", items: [{ id: "report-coffee", quantity: 2 }] });
  await request(app).post("/api/waste").set("Authorization", `Bearer ${adminToken}`).send({ itemName: "Coffee", quantity: 1.5, reason: "QA report" });
  const orderSummary = await request(app).get("/api/orders/summary?days=7").set("Authorization", `Bearer ${adminToken}`);
  const wasteSummary = await request(app).get("/api/waste/summary?days=7").set("Authorization", `Bearer ${adminToken}`);
  assert.equal(orderSummary.status, 200);
  assert.equal(orderSummary.body.daily.length > 0, true);
  assert.equal(orderSummary.body.topItems[0]._id, "Report Coffee");
  assert.equal(wasteSummary.status, 200);
  assert.equal(wasteSummary.body.daily.length > 0, true);
});