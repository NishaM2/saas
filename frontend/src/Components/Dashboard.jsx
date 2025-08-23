import React, { useEffect, useState } from "react"
import axios from "axios"
import { BACKEND_URL } from "../config"

export default function Dashboard() {
  const [subscriptions, setSubscriptions] = useState([])
  const [loading, setLoading] = useState(true)
  const [downloadingId, setDownloadingId] = useState(null)

  useEffect(() => {
    const fetchSubscriptions = async () => {
      try {
        const res = await axios.get(`${BACKEND_URL}/api/billing/my-subscription`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        })

        setSubscriptions(res.data.subscriptions || [])
        setLoading(false)

      } catch (err) {
        console.error("Error fetching subscriptions:", err)
        setLoading(false)
      }
    }
    fetchSubscriptions()
  }, [])

  const downloadInvoice = async (subId) => {

    try {
      setDownloadingId(subId)

      const res = await axios.get(`${BACKEND_URL}/api/billing/invoice/${subId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })

      const invoices = res.data.invoices
      if (invoices.length > 0) {
        window.open(invoices[0].hosted_invoice_url, "_blank")
      } else {
        alert("No invoice found for this subscription")
      }

    } catch (err) {
      console.error("Error fetching invoice:", err)
      alert("Failed to fetch invoice")

    } finally {
      setDownloadingId(null)
    }
  }

  if (loading) return <p>Loading subscriptions...</p>

  if (!subscriptions.length) return <p>No subscriptions found.</p>

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">My Subscriptions</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subscriptions.map((sub) => (
          <div key={sub._id} className="rounded p-4 shadow-md border-1 border-gray-200 flex flex-col gap-5">
            <h2 className="font-semibold text-lg">{sub.plan.name}</h2>
            <p>Status: {sub.status}</p>
            <p>
              Period: {new Date(sub.currentPeriodStart).toLocaleDateString()} -{" "}
              {new Date(sub.currentPeriodEnd).toLocaleDateString()}
            </p>
            <p>
              Amount: {(sub.plan.amount / 100).toFixed(2)} {sub.plan.currency.toUpperCase()}
            </p>
            <button onClick={() => downloadInvoice(sub.stripeSubscriptionId)} disabled={downloadingId === sub.stripeSubscriptionId} className={`mt-4 w-full bg-black hover:bg-gray-700 text-white font-medium py-2 rounded ${ downloadingId === sub.stripeSubscriptionId ? "opacity-50 cursor-not-allowed" : "" }`}>
              {downloadingId === sub.stripeSubscriptionId ? "Downloading..." : "Download Invoice"}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
