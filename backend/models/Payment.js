const mongoose = require("mongoose")

const paymentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    subscription: { type: mongoose.Schema.Types.ObjectId, ref: "Subscription", required: true },
    stripePaymentIntentId: { type: String, required: true },
    amount: { type: Number, required: true }, 
    currency: { type: String, default: "inr" },
    status: { 
      type: String, 
      enum: ["succeeded", "pending", "failed", "canceled"], 
      required: true 
    },
    paymentMethod: { type: String }, 
    description: { type: String }, 
  },
  { timestamps: true }
)

module.exports = mongoose.model("Payment", paymentSchema)
