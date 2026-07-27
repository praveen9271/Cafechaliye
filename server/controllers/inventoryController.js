const Inventory = require("../models/Inventory");
const asyncHandler = require("../utils/asyncHandler");
const { AppError } = require("../middleware/errorMiddleware");

const getInventory = asyncHandler(async (req, res) => {
  const items = await Inventory.find().populate("linkedMenuItem", "name slug").sort({ name: 1 });
  res.json(items);
});

const createInventoryItem = asyncHandler(async (req, res) => {
  const item = await Inventory.create(req.validated.body);
  res.status(201).json(item);
});

const updateInventoryItem = asyncHandler(async (req, res) => {
  const item = await Inventory.findByIdAndUpdate(
    req.validated.params.id,
    req.validated.body,
    { returnDocument: "after", runValidators: true },
  );
  if (!item) throw new AppError(404, "Inventory item not found");
  res.json(item);
});

const deleteInventoryItem = asyncHandler(async (req, res) => {
  const item = await Inventory.findByIdAndDelete(req.validated.params.id);
  if (!item) throw new AppError(404, "Inventory item not found");
  res.status(204).end();
});

module.exports = { createInventoryItem, deleteInventoryItem, getInventory, updateInventoryItem };