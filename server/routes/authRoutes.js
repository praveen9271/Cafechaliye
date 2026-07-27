const express = require("express");
const { login, register } = require("../controllers/authController");
const validate = require("../middleware/validate");
const schemas = require("../validation/schemas");

const router = express.Router();

router.post("/login", validate(schemas.login), login);
router.post("/register", validate(schemas.register), register);

module.exports = router;