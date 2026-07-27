const EXAMPLE_VALUES = new Set([
  "your_jwt_secret_here",
  "replace_with_a_long_random_secret",
  "Admin@123",
  "replace_with_a_strong_password",
  "mongodb://localhost:27017/cafechaliye",
  "set_an_admin_email",
]);

const isProduction = () => process.env.NODE_ENV === "production";

const validateEnvironment = () => {
  const required = ["MONGO_URI", "JWT_SECRET"];
  const missing = required.filter((key) => !process.env[key]?.trim());

  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }

  if (isProduction()) {
    const productionRequired = ["ADMIN_EMAIL", "ADMIN_PASSWORD", "ALLOWED_ORIGINS"];
    const productionMissing = productionRequired.filter(
      (key) => !process.env[key]?.trim(),
    );
    if (productionMissing.length) {
      throw new Error(
        `Missing production environment variables: ${productionMissing.join(", ")}`,
      );
    }

    if (process.env.JWT_SECRET.length < 32 || EXAMPLE_VALUES.has(process.env.JWT_SECRET)) {
      throw new Error("JWT_SECRET must be a non-example value of at least 32 characters");
    }
    if (
      process.env.ADMIN_PASSWORD.length < 12 ||
      EXAMPLE_VALUES.has(process.env.ADMIN_PASSWORD)
    ) {
      throw new Error("ADMIN_PASSWORD must be a non-example value of at least 12 characters");
    }
    if (EXAMPLE_VALUES.has(process.env.MONGO_URI)) {
      throw new Error("MONGO_URI must not use the example database value in production");
    }
    if (
      EXAMPLE_VALUES.has(process.env.ADMIN_EMAIL) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(process.env.ADMIN_EMAIL)
    ) {
      throw new Error("ADMIN_EMAIL must be a valid non-example email address");
    }
  }
};

const allowedOrigins = () =>
  (process.env.ALLOWED_ORIGINS || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

module.exports = { allowedOrigins, isProduction, validateEnvironment };
