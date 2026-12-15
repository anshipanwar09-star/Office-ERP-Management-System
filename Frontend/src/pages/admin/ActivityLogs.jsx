import React, { useEffect, useState } from "react";
import config from "../../config";
import { Search, Filter, Calendar, User, Activity, Download, Trash2 } from "lucide-react";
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
import Alert from "../../components/Alert";

const MODULE_OPTIONS = [
  "All",
  "Employees",
  "Trainees",
  "Departments",
  "Teams",
  "Clients",
  "Projects",
  "Tasks",
  "Leaves",
  "Recruitment",
  "Applicants",
  "Reports",
  "Notifications",
  "Users",
  "Roles",
  "Activity Logs",
  "Auth",
];

const ACTION_OPTIONS = [
  "All",
  "Login",
  "Logout",
  "Create",
  "Edit",
  "Delete",
  "View",
  "Approve",
  "Reject",
  "Apply",
  "Withdraw",
  "Update",
];

const ROLE_OPTIONS = ["All", "admin", "hr", "employee", "manager", "ceo"];

export default function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({});
  const [selectedLogs, setSelectedLogs] = useState([]);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [moduleFilter, setModuleFilter] = useState("All");
  const [actionFilter, setActionFilter] = useState("All");
  const [roleFilter, setRoleFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalLogs, setTotalLogs] = useState(0);

  const fetchLogs = async (page = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
      });

      if (searchTerm) params.append("search", searchTerm);
      if (moduleFilter !== "All") params.append("module", moduleFilter);
      if (actionFilter !== "All") params.append("action", actionFilter);
      if (roleFilter !== "All") params.append("role", roleFilter);
      if (startDate) params.append("startDate", startDate);
      if (endDate) params.append("endDate", endDate);

      const res = await fetch(`${config.BACKEND_URL}/api/activity-logs?${params}`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      setLogs(data.data || []);
      setTotalPages(data.pagination?.pages || 1);
      setTotalLogs(data.pagination?.total || 0);
      setCurrentPage(data.pagination?.page || 1);
    } catch (err) {
      console.error("Error fetching activity logs:", err);
      setAlert({ type: "error", message: "Failed to fetch activity logs" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(1);
  }, [searchTerm, moduleFilter, actionFilter, roleFilter, startDate, endDate]);

  const handleExport = () => {
    // CSV Export
    const headers = ["Date & Time", "User", "Role", "Department", "Module", "Action", "Description"];
    const rows = logs.map((log) => [
      new Date(log.createdAt).toLocaleString(),
      log.userName,
      log.role,
      log.department,
      log.module,
      log.action,
      log.description,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `activity-logs-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleDeleteSelected = async () => {
    if (selectedLogs.length === 0) {
      setAlert({ type: "error", message: "No logs selected" });
      return;
    }

    if (!window.confirm(`Delete ${selectedLogs.length} selected logs?`)) {
      return;
    }

    try {
      const res = await fetch(`${config.BACKEND_URL}/api/activity-logs`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: JSON.stringify({ ids: selectedLogs }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete logs");

      setAlert({ type: "success", message: data.message });
      setSelectedLogs([]);
      fetchLogs(currentPage);
    } catch (err) {
      setAlert({ type: "error", message: err.message });
    }
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setModuleFilter("All");
    setActionFilter("All");
    setRoleFilter("All");
    setStartDate("");
    setEndDate("");
  };

  const handleLogSelection = (logId) => {
    setSelectedLogs((prev) =>
      prev.includes(logId) ? prev.filter((id) => id !== logId) : [...prev, logId]
    );
  };

  const handleSelectAll = () => {
    if (selectedLogs.length === logs.length) {
      setSelectedLogs([]);
    } else {
      setSelectedLogs(logs.map((log) => log._id));
    }
  };

  const getActionColor = (action) => {
    const colors = {
      Login: "text-green-600 bg-green-50",
      Logout: "text-orange-600 bg-orange-50",
      Create: "text-blue-600 bg-blue-50",
      Edit: "text-yellow-600 bg-yellow-50",
      Delete: "text-red-600 bg-red-50",
      View: "text-gray-600 bg-gray-50",
      Approve: "text-green-600 bg-green-50",
      Reject: "text-red-600 bg-red-50",
      Apply: "text-purple-600 bg-purple-50",
      Withdraw: "text-orange-600 bg-orange-50",
      Update: "text-blue-600 bg-blue-50",
    };
    return colors[action] || "text-gray-600 bg-gray-50";
  };

  return (
    <div className="page-container">
      {alert.message && <Alert alert={alert} setAlert={setAlert} />}

      <PageHeader
        title="Activity Logs"
        subtitle="Track all user activities and system events"
      >
        {selectedLogs.length > 0 && (
          <PrimaryButton onClick={handleDeleteSelected} icon={Trash2} className="bg-red-600 hover:bg-red-700">
            Delete Selected ({selectedLogs.length})
          </PrimaryButton>
        )}
        <SecondaryButton onClick={handleExport} icon={Download}>
          Export CSV
        </SecondaryButton>
      </PageHeader>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 mb-8">
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Total Logs</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{totalLogs}</p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Filtered Results</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{logs.length}</p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Page</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {currentPage} / {totalPages}
          </p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Selected</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{selectedLogs.length}</p>
        </div>
      </div>

      {/* Filters */}
      <SectionCard className="mb-6">
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by user or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-base pl-10"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value)}
                className="input-base min-w-[140px]"
              >
                {MODULE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt === "All" ? "All Modules" : opt}
                  </option>
                ))}
              </select>
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                className="input-base min-w-[140px]"
              >
                {ACTION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt === "All" ? "All Actions" : opt}
                  </option>
                ))}
              </select>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="input-base min-w-[140px]"
              >
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt === "All" ? "All Roles" : opt.charAt(0).toUpperCase() + opt.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="input-base"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="input-base"
              />
            </div>
            <SecondaryButton onClick={handleClearFilters} icon={Filter}>
              Clear Filters
            </SecondaryButton>
          </div>
        </div>
      </SectionCard>

      {/* Desktop Table */}
      <div className="hidden md:block">
        <TableContainer
          title="Activity Logs"
          subtitle={`${logs.length} logs found`}
        >
          <TableHead>
            <tr>
              <TableHeaderCell className="w-12">
                <input
                  type="checkbox"
                  checked={selectedLogs.length === logs.length && logs.length > 0}
                  onChange={handleSelectAll}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
              </TableHeaderCell>
              <TableHeaderCell>Date & Time</TableHeaderCell>
              <TableHeaderCell>User</TableHeaderCell>
              <TableHeaderCell>Role</TableHeaderCell>
              <TableHeaderCell>Module</TableHeaderCell>
              <TableHeaderCell>Action</TableHeaderCell>
              <TableHeaderCell>Description</TableHeaderCell>
            </tr>
          </TableHead>
          <TableBody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <EmptyState
                    title="No activity logs found"
                    description="Try adjusting your filters or check back later."
                  />
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <TableRow key={log._id}>
                  <TableCell>
                    <input
                      type="checkbox"
                      checked={selectedLogs.includes(log._id)}
                      onChange={() => handleLogSelection(log._id)}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="text-sm text-gray-900">
                        {new Date(log.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(log.createdAt).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600 font-semibold text-sm">
                        {log.userName?.charAt(0)?.toUpperCase() || "U"}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 capitalize">
                          {log.userName || "Unknown"}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded capitalize">
                      {log.role || "N/A"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                      {log.module}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded capitalize ${getActionColor(log.action)}`}
                    >
                      {log.action}
                    </span>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-gray-600 max-w-xs truncate">{log.description}</p>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </TableContainer>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-500">
              Showing {logs.length} of {totalLogs} logs
            </div>
            <div className="flex gap-2">
              <SecondaryButton
                onClick={() => fetchLogs(currentPage - 1)}
                disabled={currentPage === 1}
                size="sm"
              >
                Previous
              </SecondaryButton>
              <span className="text-sm text-gray-600 py-2 px-4">
                Page {currentPage} of {totalPages}
              </span>
              <SecondaryButton
                onClick={() => fetchLogs(currentPage + 1)}
                disabled={currentPage === totalPages}
                size="sm"
              >
                Next
              </SecondaryButton>
            </div>
          </div>
        )}
      </div>

      {/* Mobile View */}
      <div className="md:hidden grid grid-cols-1 gap-4">
        {logs.length === 0 ? (
          <EmptyState
            title="No activity logs found"
            description="Try adjusting your filters or check back later."
          />
        ) : (
          logs.map((log) => (
            <div key={log._id} className="card-base p-4">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={selectedLogs.includes(log._id)}
                    onChange={() => handleLogSelection(log._id)}
                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600 font-semibold">
                    {log.userName?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 capitalize">{log.userName || "Unknown"}</p>
                    <p className="text-xs text-gray-500 capitalize">{log.role || "N/A"}</p>
                  </div>
                </div>
                <span
                  className={`text-xs font-medium px-2 py-1 rounded capitalize ${getActionColor(log.action)}`}
                >
                  {log.action}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-3">
                <div>
                  <p className="text-xs text-gray-400">Module</p>
                  <p className="text-sm font-medium text-gray-900">{log.module}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Date</p>
                  <p className="text-sm text-gray-900">
                    {new Date(log.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <p className="text-sm text-gray-600">{log.description}</p>
            </div>
          ))
        )}

        {/* Mobile Pagination */}
        {totalPages > 1 && (
          <div className="flex gap-2">
            <SecondaryButton
              onClick={() => fetchLogs(currentPage - 1)}
              disabled={currentPage === 1}
              className="flex-1"
            >
              Previous
            </SecondaryButton>
            <SecondaryButton
              onClick={() => fetchLogs(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="flex-1"
            >
              Next
            </SecondaryButton>
          </div>
        )}
      </div>
    </div>
  );
}
