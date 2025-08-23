import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import axios from "axios"
import { BACKEND_URL } from "../config"

 const Auth = ({ type }) => {
  const navigate = useNavigate();
  const [postInputs, setPostInputs] = useState({
    email: "",
    password: "",
    name: "",
    isAdmin: false
  })

  async function sendRequest() {
  try {
    const response = await axios.post(
      `${BACKEND_URL}/api/auth/${type === "signup" ? "signup" : "login"}`,
      postInputs
    )
    console.log("Response from backend:", response.data)
    const token = response.data.token
    const user = response.data.user

    localStorage.setItem("token", token)
    localStorage.setItem("user", JSON.stringify(user))
    localStorage.setItem("role", user.role)
    
    if (user.role === "admin") {
      navigate("/admin/dashboard")
    } else {
      navigate("/plans")
    }

  } catch (e) {
    console.error(e)
    alert("Something went wrong!")
  }
}


  return (
    <div className="h-screen flex justify-center flex-col">
      <div className="flex justify-center">
        <div>
          <div className="px-10">
            <div className="text-3xl font-extrabold">
              {type === "signup" ? "Create an account" : "Welcome back"}
            </div>
            <div className="text-slate-500">
              {type === "login"
                ? "Don't have an account?"
                : "Already have an account?"}
              <Link className="pl-2 underline" to={type === "login" ? "/signup" : "/login"}>
                {type === "login" ? "Sign up" : "Login"}
              </Link>
            </div>
          </div>

          <div>
            {type === "signup" && (
              <LabelledInput
                label="Name"
                placeholder="Nisha"
                onChange={(e) =>
                  setPostInputs({ ...postInputs, name: e.target.value })
                }
              />
            )}

            <LabelledInput
              label="Email"
              placeholder="nisha@gmail.com"
              onChange={(e) =>
                setPostInputs({ ...postInputs, email: e.target.value })
              }
            />

            <LabelledInput
              label="Password"
              type="password"
              placeholder="123456"
              onChange={(e) =>
                setPostInputs({ ...postInputs, password: e.target.value })
              }
            />

            <div className="flex items-center pt-4">
              <input
                id="adminCheck"
                type="checkbox"
                checked={postInputs.isAdmin}
                onChange={(e) =>
                  setPostInputs({ ...postInputs, isAdmin: e.target.checked })
                }
                className="h-4 w-4 text-blue-600 border-gray-300 rounded"
              />
              <label htmlFor="adminCheck" className="ml-2 text-sm text-gray-700">
                Login as Admin
              </label>
            </div>

            <button onClick={sendRequest} type="button" className="mt-8 w-full text-white bg-gray-800 hover:bg-gray-900 focus:outline-none focus:ring-4 focus:ring-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 mb-2">
              {type === "signup" ? "Sign up" : "Login"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function LabelledInput({ label, placeholder, onChange, type }) {
  return (
    <div>
      <label className="block mb-2 text-sm text-black font-semibold pt-4">
        {label}
      </label>
      <input
        onChange={onChange}
        type={type || "text"}
        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
        placeholder={placeholder}
        required
      />
    </div>
  )
}

export default Auth