const mongoose = require("mongoose");

const guideVerificationSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  aadhar: String,
  pan: String,
  status: {
    type: String,
    default: "pending" // pending | approved | rejected
  }
});

module.exports = mongoose.model("GuideVerification", guideVerificationSchema);
