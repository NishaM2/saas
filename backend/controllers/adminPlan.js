const Plan = require("../models/Plan")
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY)

const createPlan = async (req, res) => {
  try {
    const { name, amount, currency, interval, intervalCount } = req.body
    const stripePrice = await stripe.prices.create({
      unit_amount: amount,
      currency,
      recurring: { interval, interval_count: intervalCount },
      product_data: { name },
    })

    const newPlan = await Plan.create({
      name,
      amount,
      currency,
      interval,
      intervalCount,
      stripePriceId: stripePrice.id,
      active: true,
    })

    res.status(201).json({ message: "Plan created successfully", plan: newPlan })

  } catch (error) {
    console.error("Error creating plan:", error);
    res.status(500).json({ message: "Server error", error: error.message })
  }
}


const updatePlan = async (req, res) => {
  try {
    const { id } = req.params
    const updates = req.body

    const plan = await Plan.findByIdAndUpdate(id, updates, { new: true })

    if (!plan) {
      return res.status(404).json({ message: "Plan not found" })
    }

    res.json({ message: "Plan updated successfully", plan })

  } catch (error) {
    console.error("Error updating plan:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


const deletePlan = async (req, res) => {
  try {
    const { id } = req.params;
    const plan = await Plan.findByIdAndDelete(id)

    if (!plan) {
      return res.status(404).json({ message: "Plan not found" })
    }

    res.json({ message: "Plan deleted successfully" })

  } catch (error) {
    console.error("Error deleting plan:", error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}

const getAllPlans = async (req, res) => {
  try {
    const plans = await Plan.find().sort({ createdAt: -1 })
    res.json({ plans })

  } catch (error) {
    console.error("Error fetching plans:", error);
    res.status(500).json({ message: "Server error", error: error.message })
  }
}

module.exports = { createPlan, updatePlan, deletePlan, getAllPlans };
