const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const path = require("path"); //
const { Server } = require("socket.io");

/* -------- MODELS -------- */
const User = require("./models/User");
const Request = require("./models/Request");
const Rating = require("./models/rating");
const GuideVerification = require("./models/GuideVerification");

/* -------- APP SETUP -------- */
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

app.use(cors());
app.use(express.json());

/* ✅ ADDED: SERVE FRONTEND FILES */
app.use(express.static(path.join(__dirname, "frontend")));

/* -------- DATABASE -------- */
mongoose
  .connect("mongodb://127.0.0.1:27017/guideme")
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.log(err));

/* =====================================================
   AUTH
   ===================================================== */

/* REGISTER */
app.post("/register", async (req, res) => {
  await User.create(req.body);
  res.json({ message: "Registered successfully" });
});

/* LOGIN */
app.post("/login", async (req, res) => {
  const user = await User.findOne({
    email: req.body.email,
    password: req.body.password
  });

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  res.json({
    id: user._id,
    name: user.name,
    role: user.role
  });
});

/* =====================================================
   TOURIST → GUIDE REQUESTS
   ===================================================== */

/* CREATE REQUEST */
app.post("/request", async (req, res) => {
  const request = await Request.create({
    ...req.body,
    status: "pending"
  });

  io.emit("newRequest", request);
  res.json({ message: "Guide request sent" });
});

/* GET PENDING REQUESTS (GUIDE) */
app.get("/requests", async (req, res) => {
  const data = await Request.find({ status: "pending" });
  res.json(data);
});

/* ACCEPT / REJECT REQUEST */
app.put("/request/:id", async (req, res) => {
  const updated = await Request.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );

  io.emit("requestUpdated", updated);
  res.json(updated);
});

/* =====================================================
   RATINGS
   ===================================================== */

app.post("/rating", async (req, res) => {
  await Rating.create(req.body);
  res.json({ message: "Rating saved" });
});

app.get("/ratings/:guideId", async (req, res) => {
  const ratings = await Rating.find({ guideId: req.params.guideId });
  res.json(ratings);
});

/* =====================================================
   GUIDE STATS
   ===================================================== */

app.get("/guide-stats/:guideId", async (req, res) => {
  const trips = await Request.countDocuments({
    guideId: req.params.guideId,
    status: "accepted"
  });

  const ratings = await Rating.find({ guideId: req.params.guideId });
  const avg =
    ratings.reduce((a, b) => a + b.stars, 0) / (ratings.length || 1);

  res.json({
    trips,
    avg: avg.toFixed(1)
  });
});

/* =====================================================
   GUIDE VERIFICATION
   ===================================================== */

app.post("/verify-guide", async (req, res) => {
  await GuideVerification.create({
    ...req.body,
    status: "pending"
  });

  res.json({
    message: "Verification submitted. Waiting for admin approval."
  });
});

app.get("/admin/guides", async (req, res) => {
  const guides = await GuideVerification.find({ status: "pending" });
  res.json(guides);
});

app.put("/admin/guide/:id", async (req, res) => {
  await GuideVerification.findByIdAndUpdate(req.params.id, req.body);
  res.json({ message: "Status updated" });
});

/* =====================================================
   SOCKET.IO – LIVE CHAT
   ===================================================== */

io.on("connection", socket => {
  console.log("🔌 User connected:", socket.id);

  socket.on("joinRoom", roomId => {
    socket.join(roomId);
    console.log("📥 Joined room:", roomId);
  });

  socket.on("chatMessage", ({ roomId, message, role }) => {
    io.to(roomId).emit("chatMessage", {
      message,
      role
    });
  });

  socket.on("disconnect", () => {
    console.log("❌ User disconnected");
  });
});

/* =====================================================
   SERVER START
   ===================================================== */

/* ✅ ADDED: 0.0.0.0 FOR MOBILE ACCESS */
server.listen(5000, "0.0.0.0", () => {
  console.log("🚀 Server running on http://0.0.0.0:5000");
});
