const express = require("express")
const cors = require("cors")
require("dotenv").config()
const connectDB = require("./config/db")

const authRoutes = require("./routes/authRoutes")
const billingRoutes = require("./routes/billingRoutes")
const planRoutes = require("./routes/planRoutes")
const webhookRoutes = require("./routes/webhookRoutes")
const adminRoutes = require("./routes/adminRoutes")

const app = express()

connectDB()

app.use(cors())

app.use("/webhook", webhookRoutes)

app.use(express.json())
app.use(express.urlencoded({ extended: false }))

app.use("/api/auth", authRoutes)
app.use("/api/billing", billingRoutes)
app.use("/api/plans", planRoutes)
app.use('/api/admin',adminRoutes)

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
