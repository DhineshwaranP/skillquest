import React from "react";
import ReactDOM from "react-dom/client";
import { Navigate, RouterProvider, createBrowserRouter } from "react-router-dom";
import "./index.css";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { Admin } from "./pages/Admin";
import { Login, Register } from "./pages/Auth";
import { Dashboard } from "./pages/Dashboard";
import { Guidance } from "./pages/Guidance";
import { Jobs } from "./pages/Jobs";
import { Profile } from "./pages/Profile";
import { ResumeJobs } from "./pages/ResumeJobs";
import { Skills } from "./pages/Skills";

const router = createBrowserRouter([
  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <Layout />,
        children: [
          { index: true, element: <Dashboard /> },
          { path: "/skills", element: <Skills /> },
          { path: "/jobs", element: <Jobs /> },
          { path: "/resume-jobs", element: <ResumeJobs /> },
          { path: "/guidance", element: <Guidance /> },
          { path: "/profile", element: <Profile /> },
          {
            element: <ProtectedRoute adminOnly />,
            children: [{ path: "/admin", element: <Admin /> }]
          }
        ]
      }
    ]
  },
  { path: "*", element: <Navigate to="/" replace /> }
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </React.StrictMode>
);
