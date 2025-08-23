import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Auth  from "./Components/Auth";
import PlansPage from "./Components/Plan";
import MySubscriptions from "./Components/MySubscriptions";
import SuccessPage from "./Components/SuccessPage";
import Dashboard from "./Components/Dashboard";
import AdminDashboard from "./Components/AdminDashboard";
import AdminPlanPage from "./Components/AdminPlans";
import Hero from "./Components/Hero";
import HomePage from "./Components/Home";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage/>}/>
        <Route path="/signup" element={<Auth type="signup" />} />
        <Route path="/login" element={<Auth type="login" />} />
        <Route element={<Hero/>}>
          <Route path="/plans" element={<PlansPage />} />
          <Route path="/subscription" element={<MySubscriptions />} />
          <Route path="/success" element={<SuccessPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin/dashboard" element={<AdminDashboard/>} />
          <Route path="/admin/plans" element={<AdminPlanPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
