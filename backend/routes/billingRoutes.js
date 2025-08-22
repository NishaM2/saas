const express = require("express")
const { authMiddleware } = require("../middleware/authMiddleware")
const { createCheckoutSession, getMySubscriptions, getInvoices  } = require("../controllers/billingController")
const router = express.Router()

router.post("/session", authMiddleware, createCheckoutSession)
router.get("/my-subscription", authMiddleware, getMySubscriptions)
router.get("/invoice/:subscriptionId", authMiddleware, getInvoices)

module.exports = router