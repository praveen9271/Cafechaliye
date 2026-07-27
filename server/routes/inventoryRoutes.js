const express = require("express");
const {
  createInventoryItem,
  deleteInventoryItem,
  getInventory,
  updateInventoryItem,
} = require("../controllers/inventoryController");
const { adminOnly, protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validate");
const schemas = require("../validation/schemas");

const router = express.Router();
router.use(protect, adminOnly);
router.get("/", getInventory);
router.post("/", validate(schemas.inventoryCreate), createInventoryItem);
router.patch("/:id", validate(schemas.inventoryUpdate), updateInventoryItem);
router.delete("/:id", validate(schemas.id), deleteInventoryItem);

module.exports = router;
