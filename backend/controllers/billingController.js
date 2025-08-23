const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY)
const Plan = require("../models/Plan")
const Subscription = require("../models/Subscription")
const User = require("../models/User")

require("dotenv").config()

const createCheckoutSession = async (req, res) => {
  try {
    const { planId } = req.body

    const plan = await Plan.findById(planId)

    if (!plan) {
      return res.status(404).json({ message: "Plan not found" })
    }

    const user = await User.findById(req.user.id)

    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    const stripePrice = await stripe.prices.retrieve(plan.stripePriceId)

    if (stripePrice.type !== 'recurring') {
      console.error("Price is not recurring:", stripePrice.type)
      return res.status(400).json({ message: "Price is not for subscription" })
    }

    const sessionData = {
      payment_method_types: ["card"],
      mode: "subscription",
      metadata: {
        planId: plan._id.toString(),
        userId: req.user.id.toString(),
      },
      subscription_data: {
        metadata: {
          planId: plan._id.toString(),
          userId: req.user.id.toString(), 
        },
      },
      line_items: [{ price: plan.stripePriceId, quantity: 1 }],
      customer_email: user.email,  
      success_url: `${process.env.FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/cancel`,
    }

    console.log("Session data being sent to Stripe:", {
      mode: sessionData.mode,
      metadata: sessionData.metadata,
      subscription_data: sessionData.subscription_data,
      line_items: sessionData.line_items,
      customer_email: sessionData.customer_email
    })

    const session = await stripe.checkout.sessions.create(sessionData)
    
    console.log("Stripe session created:", {
      id: session.id,
      mode: session.mode,
      subscription: session.subscription,
      url: session.url
    })

    return res.json({ url: session.url })

  } catch (error) {
    return res.status(500).json({ message: "Error creating checkout session", error: error.message })
  }
}

const getMySubscriptions = async (req, res) => {
  try {
    const userId = req.user.id

    const user = await User.findById(userId)
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const subscriptions = await Subscription.find({ user: userId })
      .populate("plan")
      .sort({ createdAt: -1 })

    if (!subscriptions.length) {
      return res.status(200).json({ message: "No subscriptions found", subscriptions: [] })
    }

    res.status(200).json({ subscriptions })

  } catch (err) {
    console.error("Error fetching subscriptions:", err)
    res.status(500).json({ message: "Server error" })
  }
};


const getInvoices = async (req, res) => {
  try {
    const { subscriptionId } = req.params
    const invoices = await stripe.invoices.list({
      subscription: subscriptionId,
      limit: 10,
    })

    res.status(200).json({ invoices: invoices.data })

  } catch (err) {
    console.error("Error fetching invoices:", err)
    res.status(500).json({ message: "Server error" })
  }
}


module.exports = { createCheckoutSession, getMySubscriptions, getInvoices }
