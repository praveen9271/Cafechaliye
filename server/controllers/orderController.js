const Menu = require("../models/Menu");
const Order = require("../models/Order");
const Inventory = require("../models/Inventory");
const asyncHandler = require("../utils/asyncHandler");
const { AppError } = require("../middleware/errorMiddleware");

const DELIVERY_FEE = 30;

const createOrder = asyncHandler(async (req, res) => {
  const { customerName, phone, address, note, orderType, items } = req.validated.body;
  const slugs = [...new Set(items.map((item) => item.id))];
  const menuItems = await Menu.find({ slug: { $in: slugs }, available: true });
  const bySlug = new Map(menuItems.map((item) => [item.slug, item]));

  if (menuItems.length !== slugs.length) {
    throw new AppError(400, "One or more menu items are missing or unavailable");
  }

  const verifiedItems = items.map(({ id, quantity }) => {
    const menuItem = bySlug.get(id);
    return {
      itemId: menuItem._id,
      title: menuItem.name,
      quantity,
      priceAtOrder: menuItem.price,
    };
  });
  const subtotal = verifiedItems.reduce(
    (sum, item) => sum + item.priceAtOrder * item.quantity,
    0,
  );
  const deliveryFee = orderType === "delivery" ? DELIVERY_FEE : 0;
  const order = await Order.create({
    customerName,
    phone,
    address: orderType === "delivery" ? address : "",
    note,
    orderType,
    items: verifiedItems,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
  });

  res.status(201).json(order);
});

const getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 }).limit(500);
  res.json(orders);
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.validated.params.id);
  if (!order) throw new AppError(404, "Order not found");

  const previousStatus = order.status;
  order.status = req.validated.body.status;
  await order.save();

  if (
    process.env.INVENTORY_AUTO_DECREMENT === "true" &&
    previousStatus !== "Completed" &&
    order.status === "Completed"
  ) {
    await Promise.all(order.items.map((item) =>
      Inventory.updateOne(
        { linkedMenuItem: item.itemId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
      ),
    ));
  }

  res.json(order);
});

const getOrderSummary = asyncHandler(async (req, res) => {
  const days = Math.min(Math.max(Number(req.query.days) || 30, 7), 90);
  const from = new Date();
  from.setUTCHours(0, 0, 0, 0);
  from.setUTCDate(from.getUTCDate() - (days - 1));

  const [daily, topItems, totals] = await Promise.all([
    Order.aggregate([
      { $match: { createdAt: { $gte: from }, status: { $ne: "Cancelled" } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, revenue: { $sum: "$total" }, orders: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: { status: { $ne: "Cancelled" } } },
      { $unwind: "$items" },
      { $group: { _id: "$items.title", quantity: { $sum: "$items.quantity" }, revenue: { $sum: { $multiply: ["$items.priceAtOrder", "$items.quantity"] } } } },
      { $sort: { quantity: -1 } },
      { $limit: 10 },
    ]),
    Order.aggregate([
      { $match: { status: { $ne: "Cancelled" } } },
      { $group: { _id: null, revenue: { $sum: "$total" }, orders: { $sum: 1 } } },
    ]),
  ]);

  res.json({ days, daily, topItems, totals: totals[0] || { revenue: 0, orders: 0 } });
});

module.exports = { createOrder, getOrders, getOrderSummary, updateOrderStatus };