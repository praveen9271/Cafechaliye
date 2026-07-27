const express = require("express");
const {
  createMenuItem,
  deleteMenuItem,
  getAdminMenu,
  getMenu,
  updateMenuItem,
} = require("../controllers/menuController");
const { adminOnly, protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validate");
const schemas = require("../validation/schemas");

const router = express.Router();

router.get("/", getMenu);
router.get("/admin", protect, adminOnly, getAdminMenu);
router.post("/", protect, adminOnly, validate(schemas.menuCreate), createMenuItem);
router.patch("/:id", protect, adminOnly, validate(schemas.menuUpdate), updateMenuItem);
router.delete("/:id", protect, adminOnly, validate(schemas.id), deleteMenuItem);

module.exports = router;
