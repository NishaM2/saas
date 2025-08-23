import useSubscriptions from "../hooks/useSubscriptions"
import { format } from "date-fns"

export default function MySubscriptions() {
  const { loading, subscriptions } = useSubscriptions()

  if (loading) return <div>Loading subscriptions...</div>

  const getDuration = (start, end ) => {
    const startDate = new Date(start)
    const endDate = new Date(end)

    const days = Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))

    if (days >= 365) return `${Math.round(days / 365)} year(s)`
    if (days >= 30) return `${Math.round(days / 30)} month(s)`
    return `${days} day(s)`
  }

  return (
    <div className="flex flex-col gap-10">
      <h1 className="text-2xl font-semibold ml-10">My Subscription</h1>
      <div className="p-2 flex justify-center items-center gap-5 ">
        {subscriptions.map((sub) => (
          <div
            key={sub._id}
            className="flex flex-col p-5 m-2 shadow-md border border-gray-200 rounded-lg max-w-100 w-full gap-4"
          >
            <p>
              <span className="font-semibold">Status:</span> {sub.status}
            </p>
            <p>
              <span className="font-semibold">Plan:</span> {sub.plan?.name}
            </p>
            <p>
              <span className="font-semibold">Amount:</span>{" "}
              {(sub.plan?.amount / 100).toFixed(2)} {sub.plan?.currency.toUpperCase()}
            </p>
            <p>
              <span className="font-semibold">Start:</span>{" "}
              {format(new Date(sub.currentPeriodStart), "dd MMM yyyy")}
            </p>
            <p>
              <span className="font-semibold">End:</span>{" "}
              {format(new Date(sub.currentPeriodEnd), "dd MMM yyyy")}
            </p>
            <p>
              <span className="font-semibold">Duration:</span>{" "}
              {getDuration(sub.currentPeriodStart, sub.currentPeriodEnd)}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
