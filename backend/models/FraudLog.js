const mongoose = require("mongoose")

const fraudLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    subscription: { type: mongoose.Schema.Types.ObjectId, ref: "Subscription" },
    payment: { type: mongoose.Schema.Types.ObjectId, ref: "Payment" },
    reason: { type: String, required: true }, 
    severity: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    resolved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("FraudLog", fraudLogSchema)
