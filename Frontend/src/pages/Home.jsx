import React, { useState, useEffect } from "react";
import {
  Users,
  Briefcase,
  Building2,
  CalendarClock,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import StatsCard from "../components/ui/StatsCard";
import config from "../config";

// Static class map — Tailwind (v4 especially) scans source files for literal
// class name strings. Template literals like `bg-${color}-50` can't be
// resolved at build time, so every color option needs to be spelled out here.
const colorClasses = {
  blue: "bg-blue-50 text-blue-600 group-hover:bg-blue-100",
  purple: "bg-purple-50 text-purple-600 group-hover:bg-purple-100",
  green: "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100",
  amber: "bg-amber-50 text-amber-600 group-hover:bg-amber-100",
};

const Home = ({ user }) => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalEmployees: 0,
    activeProjects: 0,
    totalDepartments: 0,
    pendingLeaves: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(`${config.BACKEND_URL}/api/dashboard/stats`, {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  const quickStats = [
    { label: "Total Employees", value: loading ? "..." : stats.totalEmployees.toString(), icon: Users, color: "blue", link: "/manage-employees" },
    { label: "Active Projects", value: loading ? "..." : stats.activeProjects.toString(), icon: Briefcase, color: "purple", link: "/manage-tasks" },
    { label: "Departments", value: loading ? "..." : stats.totalDepartments.toString(), icon: Building2, color: "green", link: "/manage-departments" },
    { label: "Pending Leaves", value: loading ? "..." : stats.pendingLeaves.toString(), icon: CalendarClock, color: "amber", link: "/manage-leaves" },
  ];

  const quickActions = [
    { label: "Manage Employees", icon: Users, link: "/manage-employees", color: "blue" },
    { label: "View Reports", icon: TrendingUp, link: "/reports", color: "purple" },
    { label: "Leave Requests", icon: CalendarClock, link: "/manage-leaves", color: "amber" },
    { label: "Team Management", icon: Briefcase, link: "/manage-teams", color: "green" },
  ];

  return (
    <div className="page-container">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.name?.split(" ")[0] || "Admin"}!
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Here's what's happening in your organization today.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {quickStats.map((stat, idx) => (
          <div
            key={idx}
            onClick={() => navigate(stat.link)}
            className="card-base p-6 cursor-pointer hover:shadow-md transition-all"
          >
            <StatsCard {...stat} />
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="card-base p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, idx) => (
            <button
              key={idx}
              onClick={() => navigate(action.link)}
              className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl hover:border-primary-300 hover:bg-primary-50/50 transition-all group"
            >
              <div
                className={`p-2.5 rounded-lg transition-colors ${
                  colorClasses[action.color] || colorClasses.blue
                }`}
              >
                <action.icon size={20} />
              </div>
              <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                {action.label}
              </span>
              <ArrowRight size={16} className="ml-auto text-gray-400 group-hover:text-gray-600" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;
