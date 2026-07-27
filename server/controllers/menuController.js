const Menu = require("../models/Menu");
const asyncHandler = require("../utils/asyncHandler");
const { AppError } = require("../middleware/errorMiddleware");

const getMenu = asyncHandler(async (req, res) => {
  const menu = await Menu.find({ available: true }).sort({ category: 1, name: 1 });
  res.json(menu);
});

const getAdminMenu = asyncHandler(async (req, res) => {
  const menu = await Menu.find().sort({ category: 1, name: 1 });
  res.json(menu);
});

const createMenuItem = asyncHandler(async (req, res) => {
  const item = await Menu.create(req.validated.body);
  res.status(201).json(item);
});

const updateMenuItem = asyncHandler(async (req, res) => {
  const item = await Menu.findByIdAndUpdate(
    req.validated.params.id,
    req.validated.body,
    { returnDocument: "after", runValidators: true },
  );
  if (!item) throw new AppError(404, "Menu item not found");
  res.json(item);
});

const deleteMenuItem = asyncHandler(async (req, res) => {
  const item = await Menu.findByIdAndDelete(req.validated.params.id);
  if (!item) throw new AppError(404, "Menu item not found");
  res.status(204).end();
});

module.exports = { createMenuItem, deleteMenuItem, getAdminMenu, getMenu, updateMenuItem };