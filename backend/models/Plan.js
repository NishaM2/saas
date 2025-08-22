const mongoose = require("mongoose")

const planSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    stripePriceId: { type: String, required: true, unique: true },
    amount: { type: Number, required: true },    
    interval: { type: String, enum: ["month", "year"], required: true },
    intervalCount: { type: Number, default: 1 },
    currency: { type: String, default: "inr" },    
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Plan", planSchema)
