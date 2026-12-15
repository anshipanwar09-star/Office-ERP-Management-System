import React, { useEffect, useState } from "react";
import {
  Home,
  Users,
  FileText,
  Settings,
  Bell,
  LogOut,
  ArrowRightLeft,
  CalendarCheck,
  DollarSign,
  Calendar,
  UserCog,
  UserPlus,
  ListTodo,
  Briefcase,
  X,
  Menu,
  Calculator,
  ChevronDown,
  ChevronRight,
  Building,
  UserCheck,
  ClipboardList,
  Shield,
  User,
  Activity,
} from "lucide-react";
import { useNavigate, NavLink } from "react-router-dom";
import useIsMobile from "../hooks/useIsMobile";

const Sidebar = ({ user, setUser, expanded, setExpanded }) => {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const [expandedSections, setExpandedSections] = useState({
    employees: false,
    tasks: false,
    clients: false,
    admin: false,
  });
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, visible: false, label: '' });

  const handleMouseEnter = (e, label) => {
    if (!expanded) {
      const rect = e.currentTarget.getBoundingClientRect();
      setTooltipPosition({
        top: rect.top + rect.height / 2,
        visible: true,
        label
      });
    }
  };

  const handleMouseLeave = () => {
    setTooltipPosition(prev => ({ ...prev, visible: false }));
  };

  const toggleSidebar = () => {
    setExpanded((prev) => !prev);
  };

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const logout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      localStorage.removeItem("token");
      setUser(null);
      navigate("/login");
    }
  };

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMobile && expanded && !event.target.closest(".sidebar-container")) {
        setExpanded(false);
      }
    };

    if (isMobile && expanded) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isMobile, expanded, setExpanded]);

  // Prevent body scroll when mobile sidebar is open
  useEffect(() => {
    if (isMobile && expanded) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobile, expanded]);

  const sidebarStructure = {
    admin: [
      { icon: <Home size={20} />, label: "Home", to: "/" },
      // { icon: <User size={20} />, label: "Profile", to: "/admin-profile" },
      {
        icon: <Users size={20} />,
        label: "Employees Management",
        key: "employees",
        isSection: true,
        children: [
          {
            icon: <UserCog size={18} />,
            label: "Manage Employees",
            to: "/manage-employees",
          },
          {
            icon: <UserPlus size={18} />,
            label: "Manage Trainees",
            to: "/manage-trainees",
          },
        ],
      },
      {
        icon: <ListTodo size={20} />,
        label: "Task & Leaves",
        key: "tasks",
        isSection: true,
        children: [
          {
            icon: <ListTodo size={18} />,
            label: "Manage Tasks",
            to: "/manage-tasks",
          },
          {
            icon: <CalendarCheck size={18} />,
            label: "Manage Leaves",
            to: "/manage-leaves",
          },
        ],
      },
      {
        icon: <Briefcase size={20} />,
        label: "Clients & Projects",
        key: "clients",
        isSection: true,
        children: [
          { icon: <Briefcase size={18} />, label: "Clients", to: "/clients" },
          {
            icon: <Users size={18} />,
            label: "Manage Teams",
            to: "/manage-teams",
          },
          {
            icon: <Building size={18} />,
            label: "Manage Departments",
            to: "/manage-departments",
          },
        ],
      },
      {
        icon: <Shield size={20} />,
        label: "Admin Panel",
        key: "admin",
        isSection: true,
        children: [
          {
            icon: <Users size={18} />,
            label: "Manage Users",
            to: "/manage-users",
          },
          { icon: <FileText size={18} />, label: "Reports", to: "/reports" },
          {
            icon: <Bell size={18} />,
            label: "Notifications",
            to: "/notifications",
          },
          {
            icon: <Briefcase size={18} />,
            label: "Recruitment",
            to: "/admin-recruitments",
          },
          {
            icon: <Users size={18} />,
            label: "Manage Applicants",
            to: "/manage-applicants",
          },
          {
            icon: <Shield size={18} />,
            label: "Roles & Permissions",
            to: "/manage-roles",
          },
          {
            icon: <Activity size={18} />,
            label: "Activity Logs",
            to: "/activity-logs",
          },
        ],
      },
    ],
    hr: [
      { icon: <Home size={20} />, label: "Home", to: "/" },
      { icon: <User size={20} />, label: "HR Profile", to: "/hr-profile" },
      {
        icon: <Users size={20} />,
        label: "Employees Management",
        key: "employees",
        isSection: true,
        children: [
          {
            icon: <UserCog size={18} />,
            label: "Manage Employees",
            to: "/manage-employees",
          },
          {
            icon: <UserPlus size={18} />,
            label: "Manage Trainees",
            to: "/manage-trainees",
          },
        ],
      },

      {
        icon: <ListTodo size={20} />,
        label: "Task & Leaves",
        key: "tasks",
        isSection: true,
        children: [
          {
            icon: <ListTodo size={18} />,
            label: "Manage Tasks",
            to: "/manage-tasks",
          },
          {
            icon: <CalendarCheck size={18} />,
            label: "Manage Leaves",
            to: "/manage-leaves",
          },
        ],
      },
      {
        icon: <Briefcase size={20} />,
        label: "Teams & Departments",
        key: "teams",
        isSection: true,
        children: [
          {
            icon: <Users size={18} />,
            label: "Manage Teams",
            to: "/manage-teams",
          },
          {
            icon: <Building size={18} />,
            label: "Manage Departments",
            to: "/manage-departments",
          },
        ],
      },
      {
        icon: <Bell size={20} />,
        label: "Notifications & Reports",
        key: "hrreports",
        isSection: true,
        children: [
          {
            icon: <FileText size={18} />,
            label: "Reports",
            to: "/hr-reports",
          },
          {
            icon: <Bell size={18} />,
            label: "Notifications & Announcements",
            to: "/notifications",
          },
          {
            icon: <UserPlus size={18} />,
            label: "Recruitments",
            to: "/hr-recruitments",
          },
          {
            icon: <Users size={18} />,
            label: "Manage Applicants",
            to: "/manage-applicants",
          },
        ],
      },
    ],
    employee: [
      { icon: <User size={20} />, label: "Profile", to: "/profile" },
      {
        icon: <CalendarCheck size={20} />,
        label: "Leave Requests",
        to: "/leave-requests",
      },
      {
        icon: <DollarSign size={20} />,
        label: "Salary Slips",
        to: "/salary-slips",
      },
      {
        icon: <Calendar size={20} />,
        label: "My Attendance",
        to: "/my-attendance",
      },
      { icon: <FileText size={20} />, label: "Tasks / Projects", to: "/tasks" },

      {
        icon: <Bell size={20} />,
        label: "Employee Notifications",
        to: "/employee-notifications",
      },
      {
        icon: <Bell size={20} />,
        label: "Announcements",
        to: "/announcements",
      },
    ],
  };

  const renderMenuItem = (item, index) => {
    if (item.isSection) {
      return (
        <div key={index} className="mb-2">
          {/* Section Header */}
          <button
            onClick={() => toggleSection(item.key)}
            onMouseEnter={(e) => handleMouseEnter(e, item.label)}
            onMouseLeave={handleMouseLeave}
            className={`w-full flex items-center gap-3 p-3.5 rounded-2xl transition-all duration-200 font-semibold group
              ${!expanded ? "justify-center" : ""}
              ${
                expandedSections[item.key]
                  ? "bg-slate-50 text-blue-600"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
          >
            <div className="flex-shrink-0 relative">
              {item.icon}
            </div>
            {expanded && (
              <>
                <span className="flex-1 text-left text-sm tracking-tight">
                  {item.label}
                </span>
                <div className="flex-shrink-0">
                  {expandedSections[item.key] ? (
                    <ChevronDown size={14} strokeWidth={3} />
                  ) : (
                    <ChevronRight size={14} strokeWidth={3} />
                  )}
                </div>
              </>
            )}
          </button>

          {/* Sub-items */}
          {expanded && expandedSections[item.key] && (
            <div className="ml-4 mt-1 space-y-1 border-l-2 border-slate-100 pl-2">
              {item.children.map((child, childIndex) => (
                <NavLink
                  key={childIndex}
                  to={child.to}
                  onClick={() => isMobile && setExpanded(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group relative
                    ${
                      isActive
                        ? "bg-blue-50 text-blue-700 font-bold"
                        : "text-slate-500 hover:text-slate-900 hover:bg-slate-50/50"
                    }`
                  }
                >
                  <div className="flex-shrink-0 relative transition-transform duration-200 group-hover:scale-110">
                    {React.cloneElement(child.icon, { size: 18 })}
                  </div>
                  <span className="text-sm font-medium">{child.label}</span>
                </NavLink>
              ))}
            </div>
          )}
        </div>
      );
    } else {
      // Regular menu item
      return (
        <NavLink
          key={index}
          to={item.to}
          onClick={() => isMobile && setExpanded(false)}
          onMouseEnter={(e) => handleMouseEnter(e, item.label)}
          onMouseLeave={handleMouseLeave}
          className={({ isActive }) =>
            `flex items-center gap-3 p-3.5 rounded-2xl transition-all duration-200 group relative mb-1
            ${
              isActive
                ? "bg-blue-600 text-white shadow-lg shadow-blue-200 font-bold"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            }
            ${!expanded ? "justify-center" : ""}`
          }
        >
          <div className="flex-shrink-0 relative">
            {item.icon}
          </div>
          {expanded && (
            <span className="text-sm whitespace-nowrap font-semibold tracking-tight">
              {item.label}
            </span>
          )}
        </NavLink>
      );
    }
  };

  return (
    <>
      {/* Fixed Tooltip */}
      {!expanded && tooltipPosition.visible && (
        <div
          className="fixed left-20 px-3 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl shadow-xl pointer-events-none whitespace-nowrap z-[9999] transition-opacity duration-200"
          style={{
            top: `${tooltipPosition.top}px`,
            transform: 'translateY(-50%)',
            opacity: tooltipPosition.visible ? 1 : 0
          }}
        >
          {tooltipPosition.label}
        </div>
      )}

      {/* Mobile Overlay */}
      {isMobile && expanded && (
        <button
          type="button"
          onClick={() => setExpanded(false)}
          className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden"
          aria-label="Close sidebar overlay"
        />
      )}

      {/* Mobile Toggle Button */}
      {isMobile && !expanded && (
        <button
          onClick={() => setExpanded(true)}
          className="fixed top-4 left-4 z-50 p-2 bg-white rounded-md shadow-lg border lg:hidden"
        >
          <Menu size={20} className="text-gray-600" />
        </button>
      )}

      {/* Sidebar */}
      <div
        className={`sidebar-container fixed top-0 bottom-0 left-0 z-[999] h-screen
          bg-white border-r border-slate-200/60 
          flex flex-col justify-between 
          transition-all duration-300 ease-in-out
          ${
            isMobile
              ? expanded
                ? "w-72 translate-x-0"
                : "w-72 -translate-x-full"
              : expanded
                ? "w-72"
                : "w-20"
          }
          ${isMobile ? "shadow-2xl" : "shadow-sm"}`}
      >
        {/* Header */}
        <div className="p-6 flex items-center justify-between flex-shrink-0">
          <div
            className={`transition-all duration-300 ${!expanded && !isMobile ? "opacity-0 scale-95" : "opacity-100 scale-100"}`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
                <span className="text-white font-black text-xl italic tracking-tighter">
                  T
                </span>
              </div>
              <div>
                <span className="text-xl font-black text-slate-900 tracking-tight">
                  TAC<span className="text-blue-600">.</span>
                </span>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest -mt-1">
                  ERP Systems
                </p>
              </div>
            </div>
          </div>
          {isMobile && expanded && (
            <button
              onClick={() => setExpanded(false)}
              className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
            >
              <X size={20} className="text-slate-600" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <div
          className={`flex-1 px-4 py-2 overflow-y-auto scrollbar-hide
            ${!expanded && !isMobile ? "px-3" : ""}`}
        >
          {sidebarStructure[user?.role]?.map((item, index) =>
            renderMenuItem(item, index),
          )}
        </div>

        {/* Bottom Actions */}
        <div
          className={`px-4 pb-6 space-y-2 flex-shrink-0 pt-4
          ${!expanded && !isMobile ? "px-3" : ""}`}
        >
          {/* Toggle Button */}
          {!isMobile && (
            <button onClick={toggleSidebar} className="w-full text-left">
              <div
                onMouseEnter={(e) => handleMouseEnter(e, "Collapse Sidebar")}
                onMouseLeave={handleMouseLeave}
                className={`flex items-center gap-3 p-3.5 rounded-2xl hover:bg-slate-50 transition-all duration-200 group relative text-slate-500 hover:text-slate-900
                  ${!expanded ? "justify-center" : ""}`}
              >
                <div className="flex-shrink-0 relative">
                  <ArrowRightLeft size={20} />
                </div>
                {expanded && (
                  <span className="text-sm font-semibold tracking-tight">
                    Collapse Sidebar
                  </span>
                )}
              </div>
            </button>
          )}

          {/* Logout Button */}
          <button onClick={logout} className="w-full text-left">
            <div
              onMouseEnter={(e) => handleMouseEnter(e, "Logout")}
              onMouseLeave={handleMouseLeave}
              className={`flex items-center gap-3 p-3.5 rounded-2xl transition-all duration-200 group relative text-rose-500 hover:bg-rose-50
                ${!expanded ? "justify-center" : ""}`}
            >
              <div className="flex-shrink-0 relative">
                <LogOut size={20} />
              </div>
              {expanded && (
                <span className="text-sm font-bold tracking-tight">Logout</span>
              )}
            </div>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
