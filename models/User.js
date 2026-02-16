const mongoose = require("mongoose");

// Structure of User data


const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String, // tourist | guides
  phone: String,
  idType: String,
  idNumber: String,
  verified: { type: Boolean, default: false }
});

module.exports = mongoose.model("User", userSchema);


