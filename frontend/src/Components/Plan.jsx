import React from "react";
import  usePlans  from "../hooks/usePlan";

function PlansPage() {
  const { loading, plans, subscribeToPlan, activePlanId } = usePlans();

  if (loading) return <p>Loading plans...</p>

  return (
    <div className="justify-center items-center flex flex-col gap-10">
      {plans.map((plan) => (
        <div key={plan._id} className=" p-4 rounded-lg flex gap-6 shadow-md border-1 border-gray-200 max-w-110 w-full justify-center items-center">
          <h3>{plan.name}</h3>
          <p>₹{(plan.amount / 100).toFixed(2)} /{" "}
              {plan.intervalCount > 1
                ? `${plan.intervalCount} ${plan.interval}${plan.intervalCount > 1 ? "s" : ""}`
                : plan.interval}
          </p>
          <button onClick={() => subscribeToPlan(plan._id)} className="bg-black text-white px-4 py-2 rounded">
            {activePlanId === plan._id ? "Redirecting..." : "Subscribe"}
          </button>
        </div>
      ))}
    </div>
  )
}

export default PlansPage