require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const Mail = require("./models/mail");

const app = express();

app.use(express.json());
app.use(cors());


mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected "))
  .catch(err => console.log("MongoDB connection error:", err));

// TEST ROUTE
app.get("/", (req, res) => {
  res.send("Backend working");
});

// SEND EMAIL ROUTE
app.post("/send", async (req, res) => {
  const { subject, body, recipients } = req.body;

  if (!subject || !body || !recipients) {
    return res.json({ message: "All fields are required" });
  }

  try {
    const saved = await Mail.create({ subject, body, recipients });
    res.json({ message: "Mail stored successfully", saved });
  } catch (err) {
    console.log("Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));