const Subscription = require("../models/Subscription");
const Plan = require("../models/Plan");

const getAdminAnalytics = async (req, res) => {
  try {
    const revenueByPlan = await Subscription.aggregate([
      {
        $lookup: {
          from: "plans",
          localField: "plan",
          foreignField: "_id",
          as: "planDetails",
        },
      },
      { $unwind: "$planDetails" },
      { $match: { status: "active" } }, 
      {
        $group: {
          _id: "$planDetails._id",
          planName: { $first: "$planDetails.name" },
          revenue: { $sum: "$planDetails.amount" }, 
          subscribers: { $sum: 1 },
        },
      },
    ])

    const totalRevenuePaise = revenueByPlan.reduce((acc, p) => acc + p.revenue, 0)
    const totalSubscriptions = await Subscription.countDocuments()
    const subscriptionStatus = await Subscription.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ])

    const monthlyRevenue = await Subscription.aggregate([
      {
        $lookup: {
          from: "plans",
          localField: "plan",
          foreignField: "_id",
          as: "planDetails",
        },
      },
      { $unwind: "$planDetails" },
      { $match: { status: "active" } },
      {
        $group: {
          _id: {
            year: { $year: { $ifNull: ["$currentPeriodStart", "$createdAt"] } },
            month: { $month: { $ifNull: ["$currentPeriodStart", "$createdAt"] } },
          },
          revenue: { $sum: "$planDetails.amount" }, 
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ])

    
    const activeCount = await Subscription.countDocuments({ status: "active" })
    const canceledCount = await Subscription.countDocuments({ status: "canceled" })
    const denom = activeCount + canceledCount;
    const churnRate = denom ? ((canceledCount / denom) * 100).toFixed(2) : "0.00"

    const toCurrency = (paise) => (paise / 100).toFixed(2)

    res.json({
      totalRevenue: toCurrency(totalRevenuePaise),
      totalSubscriptions,
      churnRate: `${churnRate}%`,
      revenueByPlan: revenueByPlan.map((p) => ({
        _id: p._id,
        planName: p.planName,
        revenue: toCurrency(p.revenue),
        subscribers: p.subscribers,
      })),
      
      subscriptionStatus,
      monthlyRevenue: monthlyRevenue.map((m) => ({
        year: m._id.year,
        month: m._id.month,
        revenue: toCurrency(m.revenue),
      }))
    })

  } catch (err) {
    console.error("Error fetching analytics:", err)
    res.status(500).json({ message: "Error fetching analytics" })
  }
}

module.exports = { getAdminAnalytics }
