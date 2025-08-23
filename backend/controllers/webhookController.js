const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY)
const Subscription = require("../models/Subscription")
const User = require("../models/User")
const Plan = require("../models/Plan")

const handleWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"]
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
    console.log("Received event:", event.type)
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message)
    return res.status(400).send(`Webhook Error: ${err.message}`)
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object
        console.log(" Processing checkout.session.completed:", session.id)
        console.log(" Session mode:", session.mode);
        console.log(" Session metadata:", JSON.stringify(session.metadata, null, 2))

        if (session.mode !== "subscription") {
          console.log(" Not a subscription session, skipping.")
          break;
        }

        if (!session.subscription) {
          console.error(" No subscription ID in completed session")
          break;
        }

        try {
          const stripeSub = await stripe.subscriptions.retrieve(session.subscription)
          console.log(" Retrieved Stripe subscription:", stripeSub.id)
          console.log("Stripe subscription status:", stripeSub.status)
          console.log(" Raw period values:", {
            current_period_start: stripeSub.current_period_start,
            current_period_end: stripeSub.current_period_end,
            cancel_at_period_end: stripeSub.cancel_at_period_end
          });

          const userId = session.metadata?.userId || stripeSub.metadata?.userId;
          const planId = session.metadata?.planId || stripeSub.metadata?.planId;

          console.log(" Extracted userId:", userId);
          console.log(" Extracted planId:", planId);

          if (!userId || !planId) {
            console.error("Missing userId or planId in metadata")
            console.error("Session metadata:", session.metadata)
            console.error("Subscription metadata:", stripeSub.metadata)
            break;
          }

      
          const user = await User.findById(userId);
          if (!user) {
            console.error("User not found in database:", userId);
            break;
          }
          console.log("User found:", user.email);

          const plan = await Plan.findById(planId);
          if (!plan) {
            console.error("Plan not found in database:", planId);
            break;
          }
          console.log(" Plan found:", plan.name);


          const existingSubscription = await Subscription.findOne({
            stripeSubscriptionId: stripeSub.id
          });

          if (existingSubscription) {
            console.log(" Subscription already exists in database:", existingSubscription._id);
            break;
          }

          console.log(" Creating new subscription in database...");

          const subscriptionData = {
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
            cancelAtPeriodEnd: stripeSub.cancel_at_period_end || false,
          };

          console.log("Subscription data to save:", JSON.stringify({
            ...subscriptionData,
            currentPeriodStart: subscriptionData.currentPeriodStart.toISOString(),
            currentPeriodEnd: subscriptionData.currentPeriodEnd.toISOString()
          }, null, 2));

          const subscription = new Subscription(subscriptionData);
          const savedSubscription = await subscription.save();

          console.log(" SUCCESS! Subscription saved to database:");
          console.log("   - Database ID:", savedSubscription._id);
        } catch (subError) {
          console.error(" Error processing subscription:", subError);
          console.error("Full error:", subError.message);
          console.error("Stack:", subError.stack);
        }
        break;
      }

      case "invoice.payment_succeeded": {
        const invoice = event.data.object;
        console.log("💰 Processing successful payment for subscription:", invoice.subscription);

        try {
          if (invoice.subscription) {
            const subscription = await Subscription.findOneAndUpdate(
              { stripeSubscriptionId: invoice.subscription },
              { 
                status: 'active',
                currentPeriodStart: invoice.lines.data[0]?.period?.start 
                  ? new Date(invoice.lines.data[0].period.start * 1000) 
                  : undefined,
                currentPeriodEnd: invoice.lines.data[0]?.period?.end 
                  ? new Date(invoice.lines.data[0].period.end * 1000) 
                  : undefined,
              },
              { new: true }
            )

            if (subscription) {
              console.log(" Subscription updated after payment:", subscription._id)
            } else {
              console.log(" Subscription not found for invoice:", invoice.subscription)
            }
          }
        } catch (error) {
          console.error(" Error processing successful payment:", error)
        }
        break;
      }

      case "customer.subscription.updated": {
        const stripeSub = event.data.object
        console.log(" Updating subscription:", stripeSub.id)

        try {
          const subscription = await Subscription.findOneAndUpdate(
            { stripeSubscriptionId: stripeSub.id },
            {
              status: stripeSub.status,
              currentPeriodStart: new Date(stripeSub.current_period_start * 1000),
              currentPeriodEnd: new Date(stripeSub.current_period_end * 1000),
              cancelAtPeriodEnd: stripeSub.cancel_at_period_end || false,
            },
            { new: true }
          );

          if (subscription) {
            console.log(" Subscription updated:", subscription._id)
          } else {
            console.log(" Subscription not found for update:", stripeSub.id)
          }
        } catch (error) {
          console.error(" Error updating subscription:", error);
        }
        break;
      }

      case "customer.subscription.deleted": {
        const stripeSub = event.data.object;
        console.log(" Canceling subscription:", stripeSub.id)

        try {
          const subscription = await Subscription.findOneAndUpdate(
            { stripeSubscriptionId: stripeSub.id },
            { 
              status: 'canceled',
              cancelAtPeriodEnd: false
            },
            { new: true }
          )

          if (subscription) {
            console.log("Subscription canceled:", subscription._id)
          } else {
            console.log(" Subscription not found for deletion:", stripeSub.id)
          }
        } catch (error) {
          console.error(" Error processing subscription deletion:", error)
        }
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }
  } catch (err) {
    console.error(" Webhook handling error:", err)
    console.error("Full error message:", err.message)
  }

  res.status(200).json({ received: true })
};

module.exports = { handleWebhook }