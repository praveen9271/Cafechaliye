const express = require("express");
const {
  createOrder,
  getOrders,
  getOrderSummary,
  updateOrderStatus,
} = require("../controllers/orderController");
const { adminOnly, protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validate");
const schemas = require("../validation/schemas");

const router = express.Router();

router.post("/", validate(schemas.orderCreate), createOrder);
router.get("/", protect, adminOnly, getOrders);
router.get("/summary", protect, adminOnly, getOrderSummary);
router.patch("/:id/status", protect, adminOnly, validate(schemas.orderStatus), updateOrderStatus);

module.exports = router;
