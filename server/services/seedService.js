const User = require("../models/User");
const Menu = require("../models/Menu");
const Order = require("../models/Order");
const Inventory = require("../models/Inventory");
const Waste = require("../models/Waste");
const menuSeed = require("../data/menuSeed");

const models = [User, Menu, Order, Inventory, Waste];

const seedContent = async () => {
  try {
    await Promise.all(models.map((model) => model.createCollection()));
    await Promise.all(models.map((model) => model.syncIndexes()));

    const adminEmail = process.env.ADMIN_EMAIL?.trim();
    const adminPassword = process.env.ADMIN_PASSWORD;
    const existingAdmin = adminEmail ? await User.findOne({ email: adminEmail }) : null;
    if (adminEmail && adminPassword && !existingAdmin) {
      await User.create({
        email: adminEmail,
        password: adminPassword,
        name: "Cafe Chaliye Admin",
        role: "admin",
      });
      console.log("Created configured admin user");
    }

    await Menu.deleteMany({ slug: { $exists: false } });
    const operations = menuSeed.map((item) => ({
      updateOne: {
        filter: { slug: item.slug },
        update: { $set: item },
        upsert: true,
      },
    }));
    if (operations.length) await Menu.bulkWrite(operations);
    console.log(`Canonical menu ready (${menuSeed.length} seeded definitions)`);
  } catch (error) {
    console.error(`Seed initialization failed: ${error.message}`);
  }
};

module.exports = seedContent;
