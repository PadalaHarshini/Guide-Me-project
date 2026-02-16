const mongoose = require("mongoose");

const ratingSchema = new mongoose.Schema({
  guideId: String,
  touristName: String,
  stars: Number,
  feedback: String
});

module.exports = mongoose.model("Rating", ratingSchema);
