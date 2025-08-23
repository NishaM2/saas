import React from "react"
import { CheckCircle } from "lucide-react"
import { useNavigate } from "react-router-dom"

function SuccessPage() {
  const navigate = useNavigate()

  return (
    <div className="flex h-screen items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white shadow-xl rounded-2xl p-8 text-center">
        <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
        <h1 className="mt-4 text-2xl font-bold text-gray-800">
          Subscription Successful 
        </h1>
        <p className="mt-2 text-gray-600">
          Thank you for subscribing! Your plan is now active.
        </p>
        <div className="mt-6 flex gap-4 justify-center">
          <button  onClick={() => navigate("/dashboard")} className="px-4 py-2 rounded-xl bg-green-500 text-white hover:bg-green-600">
            Go to Dashboard
          </button>
          <button onClick={() => navigate("/invoice")} className="px-4 py-2 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100">
            View Invoice
          </button>
        </div>
      </div>
    </div>
  )
}

export default SuccessPage