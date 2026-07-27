const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");
const { authLimiter, apiLimiter } = require("./middleware/rateLimit");
const { connectDB, getDbStatus } = require("./config/db");
const { allowedOrigins, validateEnvironment } = require("./config/env");
const seedContent = require("./services/seedService");
const authRoutes = require("./routes/authRoutes");
const menuRoutes = require("./routes/menuRoutes");
const orderRoutes = require("./routes/orderRoutes");
const wasteRoutes = require("./routes/wasteRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const { errorHandler, notFound } = require("./middleware/errorMiddleware");

dotenv.config();

const createApp = () => {
  const app = express();
  const origins = allowedOrigins();

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({
    origin(origin, callback) {
      if (!origin || origins.includes(origin)) return callback(null, true);
      return callback(Object.assign(new Error("Origin not allowed by CORS"), { status: 403 }));
    },
    credentials: true,
  }));
  app.use(express.json({ limit: "100kb" }));
  app.use(express.urlencoded({ extended: false, limit: "100kb" }));


  app.use("/api", apiLimiter);
  app.use("/api/auth", authLimiter, authRoutes);
  app.use("/api/menu", menuRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/waste", wasteRoutes);
  app.use("/api/inventory", inventoryRoutes);

  app.get("/", (req, res) => res.json({ message: "Cafe Chaliye API is running" }));
  app.get("/health", (req, res) => res.json({ status: "ok", db: getDbStatus(), uptime: process.uptime() }));

  app.use(notFound);
  app.use(errorHandler);
  return app;
};

const startServer = async () => {
  validateEnvironment();
  await connectDB();
  await seedContent();
  const port = Number(process.env.PORT) || 5000;
  return createApp().listen(port, () => console.log(`Server running on port ${port}`));
};

if (require.main === module) {
  startServer().catch((error) => {
    console.error(`Startup failed: ${error.message}`);
    process.exit(1);
  });
}

module.exports = { createApp, startServer, getDbStatus };
