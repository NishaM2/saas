import { useEffect, useState } from "react"
import axios from "axios"
import { BACKEND_URL } from "../config"

function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  

  useEffect(() => {
    const fetchAnalytics = async () => {

      try {
        const token = localStorage.getItem("token")

        const res = await axios.get(`${BACKEND_URL}/api/admin/analytics`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        setAnalytics(res.data)

      } catch (err) {
        console.error("Error fetching analytics:", err)

      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [])

  

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-6 flex gap-2 flex-col">
      <h2 className="text-2xl font-bold mb-6">Admin Dashboard</h2>
      <div className="grid grid-cols-3 gap-6 mb-6">
        <div className="bg-white p-4 rounded shadow gap-2 flex flex-col">
          <h3 className="font-semibold text-xl">Total Revenue</h3>
          <p className="text-xl">₹{analytics.totalRevenue}</p>
        </div>
        <div className="bg-white p-4 rounded shadow gap-2 flex flex-col">
          <h3 className="font-semibold text-xl">Total Subscriptions</h3>
          <p className="text-xl">{analytics.totalSubscriptions}</p>
        </div>
        <div className="bg-white p-4 rounded shadow gap-2 flex flex-col">
          <h3 className="font-semibold text-xl">Active / Canceled</h3>
          <p className="text-lg">
            Active: {analytics.subscriptionStatus.find((s) => s._id === "active")?.count || 0} / 
            Canceled: {analytics.subscriptionStatus.find((s) => s._id === "canceled")?.count || 0}
          </p>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-xl font-bold mb-2 ">Revenue by Plan</h3>
        <div className="bg-white p-4 rounded shadow">
          <table className="w-full table-auto">
            <thead>
              <tr>
                <th className="border-1 border-gray-400 px-4 py-2">Plan Name</th>
                <th className="border-1 border-gray-400 px-4 py-2">Revenue</th>
                <th className="border-1 border-gray-400 px-4 py-2">Subscribers</th>
              </tr>
            </thead>
            <tbody>
              {analytics.revenueByPlan.map((plan) => (
                <tr key={plan._id}>
                  <td className=" px-4 py-2">{plan.planName}</td>
                  <td className=" px-4 py-2">₹{plan.revenue}</td>
                  <td className=" px-4 py-2">{plan.subscribers}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
