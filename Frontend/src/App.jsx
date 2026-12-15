import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useState, useEffect } from "react";

import Sidebar from "./components/Sidebar";
import Loader from "./components/Loader";
import config from "./config";

import Login from "./pages/Login";
import Careers from "./pages/Careers";
import Home from "./pages/Home";
import AdminProfile from "./pages/admin/AdminProfile";
import ManageUsers from "./pages/admin/ManageUsers";
import Reports from "./pages/admin/Reports";
import Notifications from "./pages/admin/Notifications";
import ManageLeaves from "./pages/admin/ManageLeaves";
import SalaryDetails from "./pages/admin/SalaryDetails";

import Profile from "./pages/employee/Profile";
import LeaveRequests from "./pages/employee/LeaveRequests";
import SalarySlip from "./pages/employee/SalarySlip";
import Attendance from "./pages/employee/Attendance";
import Tasks from "./pages/employee/Tasks";
import Announcements from "./pages/employee/Announcements";
import EmployeeNotifications from "./pages/employee/EmployeeNotifications";

import HRReports from "./pages/hr/HRReports";
import HRNotices from "./pages/hr/HRNotices";
import Recruitments from "./pages/hr/Recruitments";
import ManageApplicants from "./pages/hr/ManageApplicants";
import HRProfile from "./pages/hr/HRProfile";
import ManageEmployees from "./pages/admin/ManageEmployees";
import ManageTrainees from "./pages/admin/ManageTrainees";
import ManageClients from "./pages/admin/ManageClients";
import ManageTasks from "./pages/admin/ManageTasks";
import ManageTeams from "./pages/admin/ManageTeams";
import ManageDepartments from "./pages/admin/ManageDepartments";
import Accounts from "./pages/admin/accounts/Accounts";
import ManageRoles from "./pages/admin/ManageRoles";
import ActivityLogs from "./pages/admin/ActivityLogs";

import useIsMobile from "./hooks/useIsMobile";

function App() {
  const isMobile = useIsMobile();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(!isMobile);

  useEffect(() => {
    if (isMobile) {
      setExpanded(false);
    }
  }, [isMobile]);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    const verify = async () => {
      try {
        const res = await fetch(`${config.BACKEND_URL}/api/auth/verify-token`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ token }),
        });

        if (res.ok) {
          const data = await res.json();

          if (data.user.roles.includes("admin")) {
            data.user.role = "admin";
          } else {
            data.user.role = data.user.roles[0];
          }

          setUser(data.user);
        } else {
          localStorage.removeItem("token");
        }
      } catch (err) {
        console.error("Token validation failed:", err);
        localStorage.removeItem("token");
      } finally {
        setLoading(false);
      }
    };

    verify();
  }, []);

  if (loading) return <Loader />;

  const ProtectedRoute = ({ children, role }) => {
    if (!user) return <Navigate to="/login" />;

    if (
      role &&
      ![...(Array.isArray(role) ? role : [role])].includes(user.role)
    ) {
      return <Navigate to="/" replace />;
    }

    return (
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar
          user={user}
          setUser={setUser}
          expanded={expanded}
          setExpanded={setExpanded}
        />
        <main className={`min-h-screen flex-1 transition-[margin] duration-300 ${
          isMobile ? "pt-16" : expanded ? "ml-72" : "ml-20"
        }`}>
          {children}
        </main>
      </div>
    );
  };

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            user === null ? (
              <Navigate to="/login" />
            ) : user.role === "employee" ? (
              <Navigate to="/profile" replace />
            ) : (
              <ProtectedRoute>
                <Home user={user} setUser={setUser} />
              </ProtectedRoute>
            )
          }
        />

        <Route
          path="/login"
          element={
            user !== null ? <Navigate to="/" /> : <Login setUser={setUser} />
          }
        />

        <Route path="/careers" element={<Careers />} />

        {/* Admin Routes */}
        <Route
          path="/admin-profile"
          element={
            <ProtectedRoute role="admin">
              <AdminProfile user={user} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manage-users"
          element={
            <ProtectedRoute role={["admin"]}>
              <ManageUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute role="admin">
              <Reports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute role={["admin", "hr"]}>
              <Notifications />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin-recruitments"
          element={
            <ProtectedRoute role="admin">
              <Recruitments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manage-leaves"
          element={
            <ProtectedRoute role={["admin", "hr"]}>
              <ManageLeaves />
            </ProtectedRoute>
          }
        />
        <Route
          path="/salary-details"
          element={
            <ProtectedRoute role="admin">
              <SalaryDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/manage-employees"
          element={
            <ProtectedRoute role={["admin", "hr"]}>
              <ManageEmployees />
            </ProtectedRoute>
          }
        />

        <Route
          path="/manage-trainees"
          element={
            <ProtectedRoute role={["admin", "hr"]}>
              <ManageTrainees />
            </ProtectedRoute>
          }
        />

        <Route
          path="/manage-tasks"
          element={
            <ProtectedRoute role={["admin", "hr"]}>
              <ManageTasks />
            </ProtectedRoute>
          }
        />

        <Route
          path="/clients"
          element={
            <ProtectedRoute role={["admin"]}>
              <ManageClients />
            </ProtectedRoute>
          }
        />

        <Route
          path="/manage-teams"
          element={
            <ProtectedRoute role={["admin", "hr"]}>
              <ManageTeams />
            </ProtectedRoute>
          }
        />

        <Route
          path="/manage-departments"
          element={
            <ProtectedRoute role={["admin", "hr"]}>
              <ManageDepartments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/accounts"
          element={
            <ProtectedRoute role="admin">
              <Accounts />
            </ProtectedRoute>
          }
        />

        <Route
          path="/manage-roles"
          element={
            <ProtectedRoute role="admin">
              <ManageRoles />
            </ProtectedRoute>
          }
        />

        <Route
          path="/activity-logs"
          element={
            <ProtectedRoute role="admin">
              <ActivityLogs />
            </ProtectedRoute>
          }
        />

        {/* Employee Routes */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute role="employee">
              <Profile user={user} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/leave-requests"
          element={
            <ProtectedRoute role="employee">
              <LeaveRequests user={user} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/salary-slips"
          element={
            <ProtectedRoute role="employee">
              <SalarySlip user={user} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-attendance"
          element={
            <ProtectedRoute role="employee">
              <Attendance user={user} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tasks"
          element={
            <ProtectedRoute role="employee">
              <Tasks user={user} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/announcements"
          element={
            <ProtectedRoute role="employee">
              <Announcements />
            </ProtectedRoute>
          }
        />
        {/* HR Routes */}
        <Route
          path="/hr-profile"
          element={
            <ProtectedRoute role="hr">
              <HRProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/hr-leave-approvals"
          element={
            <ProtectedRoute role="hr">
              <ManageLeaves />{" "}
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr-manage-employees"
          element={
            <ProtectedRoute role="hr">
              <ManageEmployees />
            </ProtectedRoute>
          }
        />

        <Route
          path="/hr-reports"
          element={
            <ProtectedRoute role="hr">
              <HRReports />{" "}
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr-notices"
          element={
            <ProtectedRoute role="hr">
              <HRNotices />{" "}
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr-recruitments"
          element={
            <ProtectedRoute role="hr">
              <Recruitments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manage-applicants"
          element={
            <ProtectedRoute role={["admin", "hr"]}>
              <ManageApplicants />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employee-notifications"
          element={
            <ProtectedRoute role="employee">
              <EmployeeNotifications />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
