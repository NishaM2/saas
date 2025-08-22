const mongoose = require("mongoose")

const invoiceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    subscription: { type: mongoose.Schema.Types.ObjectId, ref: "Subscription" },
    payment: { type: mongoose.Schema.Types.ObjectId, ref: "Payment" },
    stripeInvoiceId: { type: String },
    amount: { type: Number, required: true }, 
    currency: { type: String, default: "inr" },
    status: { 
      type: String, 
      enum: ["paid", "open", "void", "uncollectible"], 
      default: "open" 
    },
    pdfUrl: { type: String }, 
    description: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Invoice", invoiceSchema)
