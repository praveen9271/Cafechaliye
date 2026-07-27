const mongoose = require("mongoose");

const inventorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    unit: { type: String, required: true, trim: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    threshold: { type: Number, required: true, min: 0, default: 5 },
    linkedMenuItem: { type: mongoose.Schema.Types.ObjectId, ref: "Menu", default: null },
  },
  { timestamps: true },
);

inventorySchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret) => {
    ret.lowStock = ret.stock <= ret.threshold;
    ret.id = ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("Inventory", inventorySchema);