import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import HomePage from "../pages/HomePage";
import LoginPage from "../pages/LoginPage";
import SignupPage from "../pages/SignupPage";
import DashboardPage from "../pages/DashboardPage";
import ProtectedRoute from "./ProtectedRoute";
import UnauthorizedPage from "../pages/UnauthorizedPage";
import MedicalRecordsPage from "../pages/patient/MedicalRecordsPage";
import PatientRecordsPage from "../pages/doctor/PatientRecordsPage";
import ProfilePage from "../pages/ProfilePage";
import Layout from "../components/Layout";

import AdminDashboard from "../pages/admin/AdminDashboard";
import ReportsPage from "../pages/ReportsPage";

const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      children: [
        {
          path: "/",
          element: <HomePage />,
        },
        {
          path: "/login",
          element: <LoginPage />,
        },
        {
          path: "/signup",
          element: <SignupPage />,
        },
        {
          path: "/profile",
          element: (
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          ),
        },
        {
          path: "/dashboard",
          element: (
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          ),
        },
        {
          path: "/admin",
          element: (
            <ProtectedRoute roles={["Doctor"]}>
              <AdminDashboard />
            </ProtectedRoute>
          ),
        },
        {
          path: "/reports",
          element: (
            <ProtectedRoute roles={["Doctor", "Patient", "Admin"]}>
              <ReportsPage />
            </ProtectedRoute>
          ),
        },
        {
          path: "/medical-records",
          element: (
            <ProtectedRoute roles={["Patient"]}>
              <MedicalRecordsPage />
            </ProtectedRoute>
          ),
        },
        {
          path: "/patient-records",
          element: (
            <ProtectedRoute roles={["Doctor"]}>
              <PatientRecordsPage />
            </ProtectedRoute>
          ),
        },
        {
          path: "/unauthorized",
          element: <UnauthorizedPage />,
        },
      ],
    },
  ],
  {
    future: {
      v7_startTransition: true,
    } as any,
  }
);

const AppRouter: React.FC = () => {
  return <RouterProvider router={router} />;
};

export default AppRouter;
