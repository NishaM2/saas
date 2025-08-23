

import { Outlet } from "react-router-dom";
import Navbar from "../Components/Navbar";

export default function Hero() {
  return (
    <div>
      <Navbar />
      <main className="p-4">
        <Outlet />  
      </main>
    </div>
  )
}
