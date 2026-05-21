"use strict";

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function validateRegistrationPassword(password) {
  if (typeof password !== "string") return "Password is required.";
  if (password.length < 10) {
    return "Password must be at least 10 characters.";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters (bcrypt limit).";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must include at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must include at least one lowercase letter.";
  }
  if (!/[0-9]/.test(password)) {
    return "Password must include at least one number.";
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return "Password must include at least one special character.";
  }
  return null;
}

module.exports = {
  normalizeEmail,
  validateRegistrationPassword,
};
