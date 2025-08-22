const mongoose = require("mongoose")

const subscriptionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: "Plan", required: true },
    stripeSubscriptionId: { type: String, required: true },
    status: { 
      type: String, 
      enum: ["active", "past_due", "canceled", "incomplete", "incomplete_expired", "trialing", "unpaid"], 
      default: "incomplete" 
    },
    currentPeriodStart: { type: Date },
    currentPeriodEnd: { type: Date },
    cancelAtPeriodEnd: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Subscription", subscriptionSchema)
