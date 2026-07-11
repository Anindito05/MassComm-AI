import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PendingApproval from "./pages/PendingApproval";
import WorkspaceGateway from "./pages/WorkspaceGateway";
import AdminDashboard from "./pages/AdminDashboard";
import ManagerDashboard from "./pages/ManagerDashboard";
import AudienceDashboard from "./pages/AudienceDashboard";
// Dashboard Placeholders
// const AudienceDashboard = () => (
//   <div className="p-8 text-2xl">Audience Dashboard - My Alerts</div>
// );
// const ManagerDashboard = () => (
//   <div className="p-8 text-2xl">Manager Dashboard - Campaign HQ</div>
// );
// const AdminDashboard = () => (
//   <div className="p-8 text-2xl">Admin Dashboard - System Overview</div>
// );
const Unauthorized = () => (
  <div className="p-8 text-2xl text-red-600">Access Denied</div>
);

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  const { currentUser, userRole, isActive } = useAuth();

  const getHomeRoute = () => {
    if (!currentUser) return "/";
    if (!isActive) return "/pending";

    if (userRole === "admin") return "/admin";
    if (userRole === "campaign_manager") return "/workspace/dashboard";
    return "/dashboard";
  };

  return (
    <Router>
      <Routes>
        {/* --- HIDDEN WORKSPACE INTERFACE --- */}
        <Route
          path="/reganam-nimda"
          element={
            currentUser ? (
              <Navigate to={getHomeRoute()} replace />
            ) : (
              <WorkspaceGateway />
            )
          }
        />

        {/* Update Workspace Dashboards inside Protected Blocks */}
        <Route element={<ProtectedRoute allowedRoles={["campaign_manager"]} />}>
          <Route path="/workspace/dashboard" element={<ManagerDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
        {/* The Landing Page is now the default root */}
        <Route
          path="/"
          element={
            currentUser ? <Navigate to={getHomeRoute()} replace /> : <Landing />
          }
        />

        {/* Audience Login/Register */}
        <Route
          path="/login"
          element={
            currentUser ? <Navigate to={getHomeRoute()} replace /> : <Login />
          }
        />
        <Route
          path="/register"
          element={
            currentUser ? (
              <Navigate to={getHomeRoute()} replace />
            ) : (
              <Register />
            )
          }
        />

        <Route
          path="/pending"
          element={
            currentUser && isActive ? (
              <Navigate to={getHomeRoute()} replace />
            ) : (
              <PendingApproval />
            )
          }
        />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/*  AUDIENCE PROTECTED ROUTES  */}
        <Route
          element={
            <ProtectedRoute
              allowedRoles={["audience", "campaign_manager", "admin"]}
            />
          }
        >
          <Route path="/dashboard" element={<AudienceDashboard />} />
        </Route>

        {/*  WORKSPACE PROTECTED ROUTES (Managers & Admins)  */}
        <Route
          element={
            <ProtectedRoute allowedRoles={["campaign_manager", "admin"]} />
          }
        >
          <Route path="/workspace/dashboard" element={<ManagerDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>

        {/* Fallback Route */}
        <Route path="*" element={<Navigate to={getHomeRoute()} replace />} />
      </Routes>
    </Router>
  );
}

export default App;
