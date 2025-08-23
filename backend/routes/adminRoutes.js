const express = require("express")
const router = express.Router()
const { authMiddleware, admin } = require("../middleware/authMiddleware")
const { createPlan, updatePlan, deletePlan, getAllPlans } = require("../controllers/adminPlan")
const { getAdminAnalytics } = require("../controllers/admiAnalytics")

router.use(authMiddleware, admin)
router.post("/plans", createPlan)
router.put("/plans/:id", updatePlan)
router.delete("/plans/:id", deletePlan)
router.get("/plans", getAllPlans)
router.get("/analytics", getAdminAnalytics)
module.exports = router
