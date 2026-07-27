const mongoose = require("mongoose");

const MAX_RETRIES = 3;
const RETRY_DELAY = 3000;

const mapState = () => {
  const state = mongoose.connection.readyState;
  if (state === 0) return "disconnected";
  if (state === 1) return "connected";
  if (state === 2) return "connecting";
  return "error";
};

const connectDB = async () => {
  const mongoOptions = {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    ssl: true,
    replicaSet: "atlas-2y7bqx-shard-0",
  };

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      await mongoose.connect(process.env.MONGO_URI, mongoOptions);
      console.log(`MongoDB connected: ${mongoose.connection.host}`);
      return;
    } catch (error) {
      console.error(`MongoDB connection attempt ${attempt} failed: ${error.message}`);
      if (error.message.includes("ECONNREFUSED") || error.message.includes("querySrv")) {
        console.error("Hint: Check MongoDB Atlas Network Access (allow your IP) and cluster hostname.");
      }
      if (attempt === MAX_RETRIES) {
        console.error("MongoDB connection failed after retries");
        process.exit(1);
      }
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY));
    }
  }
};

const getDbStatus = () => mapState();

module.exports = { connectDB, getDbStatus };
