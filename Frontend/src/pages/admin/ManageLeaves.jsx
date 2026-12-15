import React, { useEffect, useState } from "react";
import {
  Search,
  Download,
  Eye,
  Check,
  X,
  Calendar,
  Building,
  User,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";
import Loader from "../../components/Loader";
import Alert from "../../components/Alert";
import config from "../../config";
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
import Modal from "../../components/ui/Modal";

const LeaveManagementSystem = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All Departments");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [loader, setLoader] = useState(false);
  const [alert, setAlert] = useState({});
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [showViewModal, setShowViewModal] = useState(false);

  const fetchLeaves = async () => {
    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/leaves`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      setLeaveRequests(data.leaves || []);
    } catch (err) {
      console.error("Error fetching leaves", err);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const filteredLeaves = leaveRequests.filter((leave) => {
    const employeeName = leave.employee?.user?.name || "";
    const employeeEmail = leave.employee?.user?.email || "";
    const departmentName = leave.employee?.department?.name || "";
    
    const matchesSearch =
      employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employeeEmail.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept =
      departmentFilter === "All Departments" ||
      departmentName === departmentFilter;
    const matchesStatus =
      statusFilter === "All Status" ||
      leave.status?.toLowerCase() === statusFilter.toLowerCase();
    const matchesType =
      typeFilter === "All Types" || leave.type === typeFilter;
    return matchesSearch && matchesDept && matchesStatus && matchesType;
  });

  const totalLeaves = leaveRequests.length;
  const pendingLeaves = leaveRequests.filter((l) => l.status === "Pending").length;
  const approvedLeaves = leaveRequests.filter((l) => l.status === "Approved").length;
  const rejectedLeaves = leaveRequests.filter((l) => l.status === "Rejected").length;

  const handleViewLeave = (leave) => {
    setSelectedLeave(leave);
    setShowViewModal(true);
  };

  const handleApproveLeave = async (leaveId) => {
    try {
      const res = await fetch(`${config.BACKEND_URL}/api/leaves/approve/${leaveId}`, {
        method: "PUT",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ hrRemarks: "Approved by admin" }),
      });
      const data = await res.json();
      if (res.ok) {
        setAlert({ type: "success", message: data.message || "Leave approved successfully" });
        fetchLeaves();
      } else {
        setAlert({ type: "error", message: data.message || "Failed to approve leave" });
      }
    } catch (err) {
      setAlert({ type: "error", message: err.message || "Failed to approve leave" });
    }
  };

  const handleRejectLeave = async (leaveId) => {
    try {
      const res = await fetch(`${config.BACKEND_URL}/api/leaves/reject/${leaveId}`, {
        method: "PUT",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ hrRemarks: "Rejected by admin" }),
      });
      const data = await res.json();
      if (res.ok) {
        setAlert({ type: "success", message: data.message || "Leave rejected successfully" });
        fetchLeaves();
      } else {
        setAlert({ type: "error", message: data.message || "Failed to reject leave" });
      }
    } catch (err) {
      setAlert({ type: "error", message: err.message || "Failed to reject leave" });
    }
  };

  return (
    <div className="page-container">
      {loader && <Loader />}
      <Alert alert={alert} setAlert={setAlert} />

      <PageHeader
        title="Manage Leaves"
        subtitle="Review and manage employee leave requests"
      >
        <SecondaryButton icon={Download}>Export Report</SecondaryButton>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Total Requests</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{totalLeaves}</p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Pending</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{pendingLeaves}</p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Approved</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{approvedLeaves}</p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Rejected</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{rejectedLeaves}</p>
        </div>
      </div>

      {/* Search & Filter */}
      <SectionCard className="mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by employee name or email..."
              className="input-base pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              className="input-base min-w-[180px]"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option>All Departments</option>
            </select>
            <select
              className="input-base min-w-[140px]"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option>All Status</option>
              <option>Pending</option>
              <option>Approved</option>
              <option>Rejected</option>
            </select>
            <select
              className="input-base min-w-[140px]"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option>All Types</option>
              <option>Sick Leave</option>
              <option>Casual Leave</option>
              <option>Annual Leave</option>
            </select>
          </div>
        </div>
      </SectionCard>

      {/* Leaves Table */}
      <TableContainer title="Leave Requests" subtitle={`${filteredLeaves.length} requests found`}>
        <TableHead>
          <tr>
            <TableHeaderCell>Employee</TableHeaderCell>
            <TableHeaderCell>Leave Type</TableHeaderCell>
            <TableHeaderCell>Dates</TableHeaderCell>
            <TableHeaderCell>Duration</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell>Applied On</TableHeaderCell>
            <TableHeaderCell className="text-right">Actions</TableHeaderCell>
          </tr>
        </TableHead>
        <TableBody>
          {filteredLeaves.length === 0 ? (
            <tr>
              <td colSpan={7}>
                <EmptyState
                  title="No leave requests found"
                  description="There are no leave requests matching your criteria."
                  icon={Calendar}
                />
              </td>
            </tr>
          ) : (
            filteredLeaves.map((leave) => (
              <TableRow key={leave._id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600 font-semibold text-sm">
                      {leave.employee?.user?.name?.charAt(0)?.toUpperCase() || "E"}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{leave.employee?.user?.name || "N/A"}</p>
                      <p className="text-xs text-gray-500">{leave.employee?.user?.email || ""}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-700">{leave.type || "N/A"}</span>
                </TableCell>
                <TableCell className="text-sm text-gray-600">
                  {leave.startDateTime && leave.endDateTime
                    ? `${new Date(leave.startDateTime).toLocaleDateString()} - ${new Date(leave.endDateTime).toLocaleDateString()}`
                    : "N/A"}
                </TableCell>
                <TableCell className="text-sm text-gray-600">
                  {leave.duration || "N/A"}
                </TableCell>
                <TableCell>
                  <StatusBadge status={leave.status || "Pending"} />
                </TableCell>
                <TableCell className="text-sm text-gray-500">
                  {leave.createdAt ? new Date(leave.createdAt).toLocaleDateString() : "N/A"}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <IconButton onClick={() => handleViewLeave(leave)} title="View Details">
                      <Eye size={16} className="text-gray-500" />
                    </IconButton>
                    {leave.status === "Pending" && (
                      <>
                        <IconButton onClick={() => handleApproveLeave(leave._id)} title="Approve">
                          <CheckCircle2 size={16} className="text-emerald-600" />
                        </IconButton>
                        <IconButton onClick={() => handleRejectLeave(leave._id)} title="Reject">
                          <XCircle size={16} className="text-red-600" />
                        </IconButton>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </TableContainer>

      {/* View Leave Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Leave Request Details"
        size="lg"
      >
        {selectedLeave && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Employee</p>
                <p className="text-sm text-gray-900 mt-1">{selectedLeave.employee?.user?.name || "N/A"}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Department</p>
                <p className="text-sm text-gray-900 mt-1">{selectedLeave.employee?.department?.name || "N/A"}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Leave Type</p>
                <p className="text-sm text-gray-900 mt-1">{selectedLeave.type || "N/A"}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Duration</p>
                <p className="text-sm text-gray-900 mt-1">{selectedLeave.duration || "N/A"}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Start Date</p>
                <p className="text-sm text-gray-900 mt-1">
                  {selectedLeave.startDateTime ? new Date(selectedLeave.startDateTime).toLocaleDateString() : "N/A"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">End Date</p>
                <p className="text-sm text-gray-900 mt-1">
                  {selectedLeave.endDateTime ? new Date(selectedLeave.endDateTime).toLocaleDateString() : "N/A"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Status</p>
                <div className="mt-1">
                  <StatusBadge status={selectedLeave.status || "Pending"} />
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Applied On</p>
                <p className="text-sm text-gray-900 mt-1">
                  {selectedLeave.createdAt ? new Date(selectedLeave.createdAt).toLocaleDateString() : "N/A"}
                </p>
              </div>
            </div>
            {selectedLeave.reason && (
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase mb-1">Reason</p>
                <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedLeave.reason}</p>
              </div>
            )}
            {selectedLeave.hrRemarks && (
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase mb-1">HR Remarks</p>
                <p className="text-sm text-gray-700 bg-blue-50 p-3 rounded-lg">{selectedLeave.hrRemarks}</p>
              </div>
            )}
            {selectedLeave.status === "Pending" && (
              <div className="flex gap-3 pt-4 border-t">
                <button
                  onClick={() => {
                    handleApproveLeave(selectedLeave._id);
                    setShowViewModal(false);
                  }}
                  className="flex-1 bg-emerald-600 text-white py-2 rounded-lg hover:bg-emerald-700 transition-colors"
                >
                  Approve Request
                </button>
                <button
                  onClick={() => {
                    handleRejectLeave(selectedLeave._id);
                    setShowViewModal(false);
                  }}
                  className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition-colors"
                >
                  Reject Request
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default LeaveManagementSystem;