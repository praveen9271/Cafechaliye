require("dotenv").config();
const mongoose = require("mongoose");
const { connectDB } = require("../config/db");
const seedContent = require("../services/seedService");
const { validateEnvironment } = require("../config/env");

const run = async () => {
  validateEnvironment();
  await connectDB();
  try {
    await seedContent();
  } finally {
    await mongoose.disconnect();
  }
};

run().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
