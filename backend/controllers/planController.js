const Plan = require("../models/Plan")

const getPlans = async (req, res) => {
  try {
    const plans = await Plan.find({ active: true }).sort({ amount: 1 })
    res.json(plans);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching plans" })
  }
}

module.exports = { getPlans }
