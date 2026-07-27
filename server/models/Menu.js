const mongoose = require("mongoose");

const menuSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    image: { type: String },
    imageCell: { type: Number, min: 0 },
    imageGrid: [{ type: Number, min: 1 }],
    popular: { type: Boolean, default: false },
    available: { type: Boolean, default: true },
  },
  { timestamps: true },
);

menuSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret.slug;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("Menu", menuSchema);
