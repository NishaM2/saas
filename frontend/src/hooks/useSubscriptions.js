import { useEffect, useState } from "react";
import axios from "axios"
import { BACKEND_URL } from "../config"

const useSubscriptions = () => {
  const [subscriptions, setSubscriptions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSubscriptions = async () => {

      try {
        const res = await axios.get(`${BACKEND_URL}/api/billing/my-subscription`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        })
        setSubscriptions(res.data.subscriptions || [])

      } catch (err) {
        console.error("Error fetching subscriptions:", err)
        
      } finally {
        setLoading(false)
      }
    }

    fetchSubscriptions()
  }, [])

  return { subscriptions, loading }
}

export default useSubscriptions