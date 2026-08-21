import { Routes, Route, Navigate } from "react-router-dom";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import ProtectedRoute from "./ProtectedRoute";
import SignUp from "../pages/SignUp";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Settings from "../pages/Settings";
import Repositories from "../pages/Repositories";
import RepositoryDetails from "../pages/RepositoryDetails";
import Security from "../pages/Security";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/repositories" element={<Repositories />} />
          <Route path="/security" element={<Security />} />
          <Route
            path="/repositories/:owner/:repo"
            element={<RepositoryDetails />}
          />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;
