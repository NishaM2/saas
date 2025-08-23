import { useEffect, useState } from "react"
import axios from "axios"
import { BACKEND_URL } from "../config"

const usePlans = () => {
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [activePlanId, setActivePlanId] = useState(null)

  useEffect(() => {
    axios
      .get(`${BACKEND_URL}/api/plans`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
      .then((response) => {
        setPlans(response.data); 
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching plans:", error);
        setLoading(false);
      });
  }, [])

  const subscribeToPlan = async (planId) => {
    try {
      setActivePlanId(planId)
      const response = await axios.post(
        `${BACKEND_URL}/api/billing/session`,
        {planId},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      )

      if(response.data?.url) {
        window.location.href = response.data.url 
      } else {
        console.error("No URL returned from backend: ", response.data)
      }

    } catch (err) {
      console.error("Error subscribing to plan: ", err)

    } finally {
      setActivePlanId(null)
    }
  }

  return { loading, plans, activePlanId, subscribeToPlan }
}

export default usePlans