const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY)
const Subscription = require("../models/Subscription")
const User = require("../models/User")
const Plan = require("../models/Plan")

const handleWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"]
  let event

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
    console.log("Received event:", event.type)

  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object

        if (session.mode !== "subscription") {
          console.log("Not a subscription session")
          break
        }

        if (!session.subscription) {
          console.error("No subscription")
          break
        }

        try {
          const stripeSub = await stripe.subscriptions.retrieve(session.subscription)
          let userId, planId;
          if (session.metadata?.userId && session.metadata?.planId) {
            userId = session.metadata.userId;
            planId = session.metadata.planId;
          } else if (stripeSub.metadata?.userId && stripeSub.metadata?.planId) {
            userId = stripeSub.metadata.userId;
            planId = stripeSub.metadata.planId;
          } else {
            console.error("No metadata found in session");
            break
          }

          console.log("Extracted userId:", userId)
          console.log("Extracted planId:", planId)

          if (!userId || !planId) {
            console.error("Missing userId or planId in metadata");
            break;
          }

          const user = await User.findById(userId);
          const plan = await Plan.findById(planId);

          if (!user || !plan) {
            console.error("User or Plan not found in DB");
            break;
          }
          
          const subscription = await Subscription.findOneAndUpdate(
            { stripeSubscriptionId: stripeSub.id },
            {
              user: user._id,
              plan: plan._id,  
              stripeSubscriptionId: stripeSub.id,
              status: stripeSub.status,
              currentPeriodStart: stripeSub.current_period_start 
                ? new Date(stripeSub.current_period_start * 1000) 
                : new Date(),
              currentPeriodEnd: stripeSub.current_period_end 
                ? new Date(stripeSub.current_period_end * 1000) 
                : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
              cancelAtPeriodEnd: stripeSub.cancel_at_period_end,
            },
            { upsert: true, new: true }
          )

          console.log("Subscription saved to DB:", {
            id: subscription._id,
            user: subscription.user,     
            plan: subscription.plan,     
            status: subscription.status,
            stripeSubscriptionId: subscription.stripeSubscriptionId
          })

        } catch (subError) {
          console.error("error in subscription processing:", subError);
        }

        break;
      }

      case "invoice.payment_succeeded": {
        const invoice = event.data.object;

        try {
          if (invoice.subscription) {
            const subscription = await Subscription.findOneAndUpdate(
              { stripeSubscriptionId: invoice.subscription },
              { 
                status: 'active',
                currentPeriodStart: invoice.period_start 
                  ? new Date(invoice.period_start * 1000) 
                  : undefined,
                currentPeriodEnd: invoice.period_end 
                  ? new Date(invoice.period_end * 1000) 
                  : undefined
              },
              { new: true }
            );

            if (subscription) {
              console.log("Subscription updated after successful payment:", subscription._id)
            } else {
              console.log("Subscription not found for invoice:", invoice.subscription)
            }
          }
        } catch (error) {
          console.error("Error processing successful payment:", error)
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object;
        console.log("Invoice payment failed:", invoice.id)
        console.log("Invoice subscription:", invoice.subscription)
        console.log("Attempt count:", invoice.attempt_count)

        try {
          if (invoice.subscription) {
            const subscription = await Subscription.findOneAndUpdate(
              { stripeSubscriptionId: invoice.subscription },
              { status: 'past_due' },
              { new: true }
            );

            if (subscription) {
              console.log("⚠️ Subscription marked as past_due:", subscription._id)
            } else {
              console.log("⚠️ Subscription not found for failed invoice:", invoice.subscription);
            }
          }
        } catch (error) {
          console.error("Error processing failed payment:", error)
        }
        break;
      }

      case "customer.subscription.updated": {
        const stripeSub = event.data.object;

        try {
          const subscription = await Subscription.findOneAndUpdate(
            { stripeSubscriptionId: stripeSub.id },
            {
              status: stripeSub.status,
              currentPeriodStart: stripeSub.current_period_start 
                ? new Date(stripeSub.current_period_start * 1000) 
                : undefined,
              currentPeriodEnd: stripeSub.current_period_end 
                ? new Date(stripeSub.current_period_end * 1000) 
                : undefined,
              cancelAtPeriodEnd: stripeSub.cancel_at_period_end || false,
            },
            { new: true }
          );

          if (subscription) {
            console.log("Subscription updated in DB:", subscription._id);
          } else {
            console.log("Subscription not found for update:", stripeSub.id);
          }
        } catch (error) {
          console.error("Error updating subscription:", error);
        }
        break;
      }

      case "customer.subscription.deleted": {
        const stripeSub = event.data.object;
        console.log("Subscription deleted:", stripeSub.id);
        console.log("Final status:", stripeSub.status);

        try {
          const subscription = await Subscription.findOneAndUpdate(
            { stripeSubscriptionId: stripeSub.id },
            { 
              status: 'canceled',
              cancelAtPeriodEnd: false
            },
            { new: true }
          );

          if (subscription) {
            console.log("Subscription marked as canceled", subscription._id)
          } else {
            console.log("Subscription not found for deletion", stripeSub.id)
          }
        } catch (error) {
          console.error("Error processing subscription deletion:", error)
        }
        break;
      }
    }
  } catch (err) {
    console.error("Webhook handling error:", err)
  }

  res.status(200).json({ received: true })
};

module.exports = { handleWebhook }