const mongoose = require("mongoose");

const mailSchema = new mongoose.Schema({
  subject: String,
  body: String,
  recipients: [String],
  status: String,
  sentAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Mail", mailSchema, "mails");