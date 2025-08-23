import { Link } from "react-router-dom"
import { useEffect, useState } from "react"
import { jwtDecode } from "jwt-decode"

export default function Navbar() {
  const [role, setRole] = useState("user")

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setRole(decoded.role || "user")
      } catch (error) {
        console.error("Invalid token", error);
        setRole("user");
      }
    }
  }, [])

  return (
    <div className="m-8 flex justify-between items-center">
      <div className="flex items-center">
        <h1 className="text-2xl font-bold">Subscription</h1>
      </div>

      <div className="rounded-4xl bg-slate-100 px-4 h-[50px] flex items-center gap-4">
        <Link to="/" className="rounded-4xl px-3 py-2 hover:bg-slate-200 font-semibold">
          Home
        </Link>

        {role === "user" && (
          <>
            <Link to="/plans" className="rounded-4xl px-3 py-2 hover:bg-slate-200 font-semibold">
              Plans
            </Link>
            <Link to="/subscription" className="rounded-4xl px-3 py-2 hover:bg-slate-200 font-semibold">
              My Subscription
            </Link>
            <Link to="/dashboard" className="rounded-4xl px-3 py-2 hover:bg-slate-200 font-semibold">
              Dashboard
            </Link>
          </>
        )}

        {role === "admin" && (
          <>
            <Link to="/admin/dashboard" className="rounded-4xl px-3 py-2 hover:bg-slate-200 font-semibold">
              Dashboard
            </Link>
            <Link to="/admin/plans" className="rounded-4xl px-3 py-2 hover:bg-slate-200 font-semibold">
              Manage Plans
            </Link>
          </>
        )}
      </div>

      <div
        className="rounded-4xl bg-black h-[40px] w-[120px] flex justify-center items-center hover:opacity-90 cursor-pointer"
        onClick={() => {
          localStorage.removeItem("token")
          window.location.href = "/login"
        }}
      >
        <h1 className="text-white">Logout</h1>
      </div>
    </div>
  );
}
