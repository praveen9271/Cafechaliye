const express = require("express");
const {
  addWasteEntry,
  getWasteEntries,
  getWasteSummary,
} = require("../controllers/wasteController");
const { adminOnly, protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validate");
const schemas = require("../validation/schemas");

const router = express.Router();

router.use(protect, adminOnly);
router.get("/", getWasteEntries);
router.get("/summary", getWasteSummary);
router.post("/", validate(schemas.wasteCreate), addWasteEntry);

module.exports = router;
