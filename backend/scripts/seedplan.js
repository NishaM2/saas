require("dotenv").config()
const mongoose = require("mongoose")
const Plan = require("../models/Plan")

const PLANS = [
  {
    name: "Basic Monthly",
    stripePriceId: "price_1Ry5NNLtTzFcwkh8wQxGfNli",
    amount: 49900,          
    interval: "month",
    intervalCount: 1,
    currency: "inr",
  },
  {
    name: "Pro Quarterly",
    stripePriceId: "price_1Ry5PaLtTzFcwkh8Xp3jSvNH",
    amount: 129900,
    interval: "month",
    intervalCount: 6,
    currency: "inr",
  },
  {
    name: "Enterprise Annual",
    stripePriceId: "price_1Ry5QbLtTzFcwkh8qNuXrnaa",
    amount: 499900,
    interval: "year",
    intervalCount: 1,
    currency: "inr",
  },
]

async function run() {
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI missing ")
    process.exit(1)
  }

  await mongoose.connect(process.env.MONGODB_URI)
  console.log("Connected to MongoDB")

  for (const p of PLANS) {
    await Plan.updateOne(
      { stripePriceId: p.stripePriceId },
      { $set: p },
      { upsert: true }
    );
    console.log(` Upserted: ${p.name}`)
  }

  await mongoose.disconnect()
  console.log("Seed complete")
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
