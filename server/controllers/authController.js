const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });

const userPayload = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validated.body;
  const user = await User.findOne({ email });

  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  return res.json({ user: userPayload(user), token: generateToken(user._id) });
});

const register = asyncHandler(async (req, res) => {
  const { email, password, name } = req.validated.body;
  if (await User.exists({ email })) {
    return res.status(409).json({ message: "User already exists" });
  }

  const user = await User.create({ email, password, name });
  return res.status(201).json({
    user: userPayload(user),
    token: generateToken(user._id),
  });
});

module.exports = { login, register };