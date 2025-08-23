import { useEffect, useState } from "react"
import axios from "axios"
import { BACKEND_URL } from "../config"

const AdminPlanPage = () => {
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({
    name: "",
    amount: "",
    interval: "month",
    stripePriceId: "",
  })
  const [editingPlanId, setEditingPlanId] = useState(null)

  const token = localStorage.getItem("token")

  const fetchPlans = async () => {
    try {
      const res = await axios.get(`${BACKEND_URL}/api/admin/plans`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPlans(Array.isArray(res.data) ? res.data : res.data.plans || [])
    } catch (err) {
      console.error("Error fetching plans:", err)
      setPlans([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPlans();
  }, [token])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const payload = { 
        ...form, 
        amount: Number(form.amount), 
        currency: "inr" 
      }

      if (editingPlanId) {
        await axios.put(
          `${BACKEND_URL}/api/admin/plans/${editingPlanId}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        )

      } else {
        await axios.post(`${BACKEND_URL}/api/admin/plans`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        })
      }

      setForm({ name: "", amount: "", interval: "month", stripePriceId: "" })
      setEditingPlanId(null)
      fetchPlans()

    } catch (err) {
      console.error("Error saving plan:", err.response?.data || err.message)
      alert("Something went wrong while saving the plan!")
    }
  }

  const handleEdit = (plan) => {
    setForm({
      name: plan.name,
      amount: plan.amount,
      interval: plan.interval,
      stripePriceId: plan.stripePriceId,
    })
    setEditingPlanId(plan._id)
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this plan?")) return;
    try {
      await axios.delete(`${BACKEND_URL}/api/admin/plans/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchPlans();
    } catch (err) {
      console.error("Error deleting plan:", err.response?.data || err.message);
      alert("Something went wrong while deleting the plan!");
    }
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Manage Subscription Plans</h2>

      <form onSubmit={handleSubmit} className="mb-8 space-y-4 bg-gray-50 p-4 rounded-lg">

        <input
          type="text"
          name="name"
          placeholder="Plan Name"
          value={form.name}
          onChange={handleChange}
          required
          className="w-full p-2 border rounded"
        />

        <input
          type="number"
          name="amount"
          placeholder="Amount (e.g. 999)"
          value={form.amount}
          onChange={handleChange}
          required
          className="w-full p-2 border rounded"
        />

        <select
          name="interval"
          value={form.interval}
          onChange={handleChange}
          className="w-full p-2 border rounded"
        >
          <option value="month">Monthly</option>
          <option value="month">3 months</option>
          <option value="month">6 months</option>
          <option value="year">Yearly</option>
        </select>

        <input
          type="text"
          name="stripePriceId"
          placeholder="Stripe Price ID"
          value={form.stripePriceId}
          onChange={handleChange}
          required
          className="w-full p-2 border rounded"
        />

        <button
          type="submit"
          className="px-4 py-2 bg-black text-white rounded hover:bg-gray-700"
        >
          {editingPlanId ? "Update Plan" : "Create Plan"}
        </button>
      </form>

      <h3 className="text-xl font-semibold mb-4">Available Plans</h3>
      {loading ? (<p>Loading plans...</p>) : plans.length === 0 ? (<p>No plans available</p>) : (
        <ul className="space-y-4">
          {plans.map((plan) => (
            <li key={plan._id} className="p-4 border rounded flex justify-between items-center">
              <div>
                <p className="font-semibold">{plan.name}</p>
                <p>₹{(plan.amount / 100).toFixed(2)} /{" "}
                  {plan.intervalCount > 1
                    ? `${plan.intervalCount} ${plan.interval}${plan.intervalCount > 1 ? "s" : ""}`
                    : plan.interval}
                </p> 
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(plan)} className="px-3 py-1 bg-black text-white rounded hover:bg-gray-700">
                  Edit
                </button>
                <button onClick={() => handleDelete(plan._id)} className="px-3 py-1 bg-black text-white rounded hover:bg-gray-700">
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default AdminPlanPage
