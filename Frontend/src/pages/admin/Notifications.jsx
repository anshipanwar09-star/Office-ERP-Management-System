import React, { useState, useEffect } from "react";
import {
  Bell,
  Search,
  Filter,
  Check,
  X,
  Trash2,
  Eye,
  AlertCircle,
  Info,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import config from "../../config";
import Loader from "../../components/Loader";
import Alert from "../../components/Alert";
import PageHeader from "../../components/ui/PageHeader";
import SectionCard from "../../components/ui/SectionCard";
import {
  PrimaryButton,
  SecondaryButton,
  IconButton,
} from "../../components/ui/PrimaryButton";
import StatusBadge from "../../components/ui/StatusBadge";
import {
  TableContainer,
  TableHead,
  TableHeaderCell,
  TableBody,
  TableRow,
  TableCell,
} from "../../components/ui/TableContainer";
import EmptyState from "../../components/ui/EmptyState";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loader, setLoader] = useState(false);
  const [alert, setAlert] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/notifications`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not load notifications");
      setNotifications(data.notifications || []);
    } catch (err) {
      console.error("Error fetching notifications", err);
      setAlert({ type: "error", message: err.message });
    } finally {
      setLoader(false);
    }
  };

  const filteredNotifications = notifications.filter((notif) => {
    const matchesSearch =
      notif.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notif.message?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "All" || notif.type === typeFilter;
    const matchesStatus = statusFilter === "All" || (notif.read ? "Read" : "Unread") === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const totalNotifications = notifications.length;
  const unreadNotifications = notifications.filter((n) => !n.read).length;
  const urgentNotifications = notifications.filter((n) => ["high", "urgent"].includes(n.priority)).length;

  const markAllRead = async () => {
    const res = await fetch(`${config.BACKEND_URL}/api/notifications/read-all`, {
      method: "PUT",
      headers: { Authorization: "Bearer " + localStorage.getItem("token") },
    });
    if (res.ok) fetchNotifications();
  };

  const markRead = async (id) => {
    const res = await fetch(`${config.BACKEND_URL}/api/notifications/${id}/read`, {
      method: "PUT",
      headers: { Authorization: "Bearer " + localStorage.getItem("token") },
    });
    if (res.ok) fetchNotifications();
  };

  const deleteNotification = async (id) => {
    const res = await fetch(`${config.BACKEND_URL}/api/notifications/${id}`, {
      method: "DELETE",
      headers: { Authorization: "Bearer " + localStorage.getItem("token") },
    });
    if (res.ok) fetchNotifications();
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "success":
        return <CheckCircle2 size={18} className="text-emerald-600" />;
      case "warning":
        return <AlertTriangle size={18} className="text-amber-600" />;
      case "error":
        return <AlertCircle size={18} className="text-red-600" />;
      default:
        return <Info size={18} className="text-blue-600" />;
    }
  };

  const getNotificationBg = (type) => {
    switch (type) {
      case "success":
        return "bg-emerald-50 border-emerald-200";
      case "warning":
        return "bg-amber-50 border-amber-200";
      case "error":
        return "bg-red-50 border-red-200";
      default:
        return "bg-blue-50 border-blue-200";
    }
  };

  return (
    <div className="page-container">
      {loader && <Loader />}
      <Alert alert={alert} setAlert={setAlert} />

      <PageHeader
        title="Notifications"
        subtitle="Important task updates and announcements sent to you"
      >
        <SecondaryButton icon={Check} onClick={markAllRead}>Mark All Read</SecondaryButton>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Total Notifications</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{totalNotifications}</p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Unread</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{unreadNotifications}</p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Urgent</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{urgentNotifications}</p>
        </div>
      </div>

      {/* Search & Filter */}
      <SectionCard className="mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search notifications..."
              className="input-base pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
            <select
              className="input-base min-w-[140px]"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All Types</option>
              <option value="task_assigned">Task Assigned</option>
              <option value="task_accepted">Task Accepted</option>
              <option value="task_progress">Task Progress</option>
              <option value="task_submitted">Task Submitted</option>
              <option value="task_approved">Task Approved</option>
              <option value="task_rejected">Task Rejected</option>
              <option value="task_completed">Task Completed</option>
              <option value="employee_created">Employee Created</option>
              <option value="team_created">Team Created</option>
              <option value="applicant_submitted">New Applicant</option>
              <option value="announcement">Announcement</option>
            </select>
            <select
              className="input-base min-w-[140px]"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option>Unread</option>
              <option>Read</option>
            </select>
          </div>
        </div>
      </SectionCard>

      {/* Notifications List */}
      <div className="space-y-3">
        {filteredNotifications.length === 0 ? (
          <SectionCard>
            <EmptyState
              title="No notifications found"
              description="You're all caught up!"
              icon={Bell}
            />
          </SectionCard>
        ) : (
          filteredNotifications.map((notif) => (
            <div
              key={notif._id}
              className={`card-base p-5 border-l-4 ${getNotificationBg(notif.type)} ${
                !notif.read ? "border-l-4" : "border-l-4 border-l-gray-300"
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="mt-0.5">{getNotificationIcon(notif.type)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">{notif.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{notif.message}</p>
                      <p className="text-xs text-gray-400 mt-2">
                        {notif.createdAt ? new Date(notif.createdAt).toLocaleString() : "N/A"}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {!notif.read && <IconButton title="Mark as read" onClick={() => markRead(notif._id)}>
                        <Check size={16} className="text-gray-500" />
                      </IconButton>}
                      <IconButton title="Delete" onClick={() => deleteNotification(notif._id)}>
                        <Trash2 size={16} className="text-red-500" />
                      </IconButton>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;
