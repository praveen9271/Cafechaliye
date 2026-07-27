const Waste = require("../models/Waste");
const asyncHandler = require("../utils/asyncHandler");

const addWasteEntry = asyncHandler(async (req, res) => {
  const entry = await Waste.create({
    ...req.validated.body,
    recordedBy: req.user._id,
  });
  res.status(201).json(entry);
});

const getWasteEntries = asyncHandler(async (req, res) => {
  const entries = await Waste.find().populate("recordedBy", "name email").sort({ createdAt: -1 }).limit(500);
  res.json(entries);
});

const getWasteSummary = asyncHandler(async (req, res) => {
  const days = Math.min(Math.max(Number(req.query.days) || 30, 7), 90);
  const from = new Date();
  from.setUTCHours(0, 0, 0, 0);
  from.setUTCDate(from.getUTCDate() - (days - 1));

  const [entries, daily] = await Promise.all([
    Waste.find().populate("recordedBy", "name"),
    Waste.aggregate([
      { $match: { createdAt: { $gte: from } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, quantity: { $sum: "$quantity" }, entries: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
  ]);
  const totalWaste = entries.reduce((sum, entry) => sum + entry.quantity, 0);
  const itemTotals = entries.reduce((acc, entry) => {
    acc[entry.itemName] = (acc[entry.itemName] || 0) + entry.quantity;
    return acc;
  }, {});
  const mostWastedItem = Object.entries(itemTotals)
    .sort((a, b) => b[1] - a[1])[0]?.[0] || "None";

  res.json({ totalWaste, totalEntries: entries.length, mostWastedItem, itemTotals, days, daily });
});

module.exports = { addWasteEntry, getWasteEntries, getWasteSummary };