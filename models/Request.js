

const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema({
  touristName: String,
  location: String,
  date: String,
  status: {
    type: String,
    default: "pending"
  },
  guideId: String
});

module.exports = mongoose.model("Request", requestSchema);

