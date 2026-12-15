import React, { useEffect, useState } from "react";
import config from "../../config";
import EditEmployeeModal from "../../components/EditEmployeeModal";
import AddEmployeeModal from "../../components/AddEmployeeModal";
import Loader from "../../components/Loader";
import Alert from "../../components/Alert";
import EmployeeAccountModal from "../../components/EmployeeAccountModal";
import EmployeeProfileModal from "../../components/EmployeeProfileModal";
import { Search, Plus, Download, Banknote, Eye, Edit3, LogOut } from "lucide-react";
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

export default function ManageEmployees() {
  const [employees, setEmployees] = useState([]);
  const [editModal, setEditModal] = useState(false);
  const [showResignModal, setShowResignModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [exitReason, setExitReason] = useState("");
  const [showAccountModal, setShowAccountModal] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loader, setLoader] = useState(false);
  const [alert, setAlert] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [showViewModal, setShowViewModal] = useState(false);
  const [departmentNames, setDepartmentNames] = useState([]);

  const toTitleCase = (text) => {
    if (!text) return "";
    return text
      .toLowerCase()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const fetchEmployees = async () => {
    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/employees`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      setEmployees(data.employees || []);
    } catch (err) {
      console.error("Error fetching employees", err);
    } finally {
      setLoader(false);
    }
  };

  const fetchDepartmentNames = async () => {
    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/departments/names`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      setDepartmentNames(data.names || []);
    } catch (err) {
      console.error("Error fetching employees", err);
    } finally {
      setLoader(false);
    }
  };

  const handleEditClick = (emp) => {
    setSelectedEmployee(emp);
    setEditModal(true);
  };

  useEffect(() => {
    fetchEmployees();
    fetchDepartmentNames();
  }, []);

  const handleViewClick = (emp) => {
    setSelectedEmployee(emp);
    setShowViewModal(true);
  };

  const handleResignClick = (emp) => {
    setSelectedEmployee(emp);
    setExitReason("");
    setShowResignModal(true);
  };

  const handleConfirmResign = async () => {
    try {
      const res = await fetch(
        `${config.BACKEND_URL}/api/employees/${selectedEmployee._id}/resign`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
          body: JSON.stringify({ exitReason }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setAlert({ type: "success", message: data.message });
      setShowResignModal(false);
      setExitReason("");
      fetchEmployees();
    } catch (err) {
      setAlert({ type: "error", message: err.message });
    }
  };

  const handleExport = () => {
    console.log("Export employees");
  };

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch =
      emp.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.employeeId?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Active" && emp.status === "Active") ||
      (statusFilter === "Inactive" && emp.status !== "Active");
    const matchesDepartment =
      departmentFilter === "All" ||
      emp.department?.name?.toLowerCase() === departmentFilter.toLowerCase();
    return matchesSearch && matchesStatus && matchesDepartment;
  });

  const totalActive = employees.filter((e) => e.status === "Active" || !e.status).length;
  const totalInactive = employees.filter((e) => e.status && e.status !== "Active").length;

  return (
    <div className="page-container">
      {loader && <Loader />}
      {alert.message && <Alert alert={alert} setAlert={setAlert} />}

      <PageHeader
        title="Manage Employees"
        subtitle="Directory of all organizational talent and staff records"
      >
        <SecondaryButton onClick={handleExport} icon={Download}>
          Export Data
        </SecondaryButton>
        <PrimaryButton onClick={() => setShowAddModal(true)} icon={Plus}>
          New Employee
        </PrimaryButton>
      </PageHeader>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Total Employees</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{employees.length}</p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Active</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{totalActive}</p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Inactive</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{totalInactive}</p>
        </div>
      </div>

      {/* Search & Filter Section */}
      <SectionCard className="mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, or employee ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-base pl-10"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="input-base min-w-[180px]"
            >
              <option value="All">All Departments</option>
              {departmentNames.map((dept) => (
                <option key={dept._id} value={dept.name}>
                  {dept.name}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-base min-w-[140px]"
            >
              <option value="All">All Status</option>
              <option value="Active">Active Only</option>
              <option value="Inactive">Inactive Only</option>
            </select>
          </div>
        </div>
      </SectionCard>

      {/* Desktop Table View */}
      <div className="hidden md:block">
        <TableContainer title="All Employees" subtitle={`${filteredEmployees.length} employees found`}>
          <TableHead>
            <tr>
              <TableHeaderCell>Employee</TableHeaderCell>
              <TableHeaderCell>Department & Role</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Date of Joining</TableHeaderCell>
              <TableHeaderCell className="text-right">Actions</TableHeaderCell>
            </tr>
          </TableHead>
          <TableBody>
            {filteredEmployees.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <EmptyState
                    title="No employees found"
                    description="Try adjusting your search or filter criteria."
                  />
                </td>
              </tr>
            ) : (
              filteredEmployees.map((emp) => (
                <TableRow key={emp._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600 font-semibold text-sm">
                        {emp.user?.name?.charAt(0)?.toUpperCase() || "E"}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 capitalize">
                          {emp.user?.name || "N/A"}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs font-mono text-primary-600 bg-primary-50 px-1.5 py-0.5 rounded">
                            {emp.employeeId || "N/A"}
                          </span>
                          <span className="text-xs text-gray-400">
                            {emp.user?.email || ""}
                          </span>
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {toTitleCase(emp.department?.name || "N/A")}
                      </p>
                      <p className="text-xs text-gray-500">
                        {toTitleCase(emp.user?.position || "N/A")}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={emp.status || "Active"} />
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="text-sm text-gray-900">
                        {emp.date_of_joining
                          ? new Date(emp.date_of_joining).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "N/A"}
                      </p>
                      <p className="text-xs text-gray-400">Hire Date</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <IconButton onClick={() => handleViewClick(emp)} title="View Profile">
                        <Eye size={16} className="text-gray-500" />
                      </IconButton>
                      <IconButton onClick={() => handleEditClick(emp)} title="Edit">
                        <Edit3 size={16} className="text-primary-600" />
                      </IconButton>
                      <IconButton
                        onClick={() => setShowAccountModal(emp)}
                        title="Finance Details"
                      >
                        <Banknote size={16} className="text-emerald-600" />
                      </IconButton>
                      <IconButton onClick={() => handleResignClick(emp)} title="Resign">
                        <LogOut size={16} className="text-red-500" />
                      </IconButton>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </TableContainer>
      </div>

      {/* Mobile View */}
      <div className="md:hidden grid grid-cols-1 gap-4">
        {filteredEmployees.length === 0 ? (
          <EmptyState
            title="No employees found"
            description="Try adjusting your search or filter criteria."
          />
        ) : (
          filteredEmployees.map((emp) => (
            <div key={emp._id} className="card-base p-5">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600 font-semibold text-lg">
                    {emp.user?.name?.charAt(0)?.toUpperCase() || "E"}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 capitalize">
                      {emp.user?.name || "N/A"}
                    </h3>
                    <span className="text-xs font-mono text-primary-600 bg-primary-50 px-1.5 py-0.5 rounded">
                      {emp.employeeId || "N/A"}
                    </span>
                  </div>
                </div>
                <StatusBadge status={emp.status || "Active"} size="sm" />
              </div>

              <div className="grid grid-cols-2 gap-3 py-3 border-y border-gray-100 mb-4">
                <div>
                  <p className="text-xs text-gray-400 font-medium">Department</p>
                  <p className="text-sm font-medium text-gray-900">
                    {toTitleCase(emp.department?.name || "N/A")}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">Position</p>
                  <p className="text-sm font-medium text-gray-900">
                    {toTitleCase(emp.user?.position || "N/A")}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <SecondaryButton onClick={() => handleViewClick(emp)} size="sm">
                  View Profile
                </SecondaryButton>
                <SecondaryButton onClick={() => handleEditClick(emp)} size="sm">
                  Edit
                </SecondaryButton>
                <SecondaryButton
                  onClick={() => setShowAccountModal(emp)}
                  size="sm"
                >
                  Finances
                </SecondaryButton>
                <button
                  onClick={() => handleResignClick(emp)}
                  className="btn-base bg-red-50 text-red-600 hover:bg-red-100"
                >
                  Resign
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* View Modal */}
      <EmployeeProfileModal
        show={showViewModal}
        employee={selectedEmployee}
        onClose={() => setShowViewModal(false)}
        toTitleCase={toTitleCase}
      />

      {/* Edit Modal */}
      {editModal && (
        <EditEmployeeModal
          onClose={() => setEditModal(false)}
          onSuccess={() => {
            setEditModal(false);
            fetchEmployees();
            setAlert({ type: "success", message: "Employee Updated successfully!" });
          }}
          departments={departmentNames}
          selectedEmployee={selectedEmployee}
        />
      )}

      {/* Account Modal */}
      {showAccountModal && (
        <EmployeeAccountModal
          onClose={() => setShowAccountModal(false)}
          onSuccess={() => {
            setShowAccountModal(false);
            fetchEmployees();
            setAlert({ type: "success", message: "Employee Account Information Updated successfully!" });
          }}
          employee={showAccountModal}
        />
      )}

      {/* Resign Modal */}
      {showResignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowResignModal(false)} />
          <div className="relative w-full max-w-md bg-white rounded-xl shadow-modal animate-slide-up">
            <div className="flex flex-col items-center text-center px-6 pt-6 pb-4">
              <div className="w-14 h-14 bg-red-50 rounded-xl flex items-center justify-center text-red-500 mb-4">
                <LogOut size={28} />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Process Resignation</h2>
              <p className="text-sm text-gray-500 mt-1">
                You are about to mark an employee as resigned.
              </p>
            </div>

            <div className="px-6 py-4 bg-gray-50 mx-6 rounded-lg border border-gray-100 mb-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-medium text-gray-400 uppercase">Employee</span>
                <span className="text-sm font-semibold text-gray-900 capitalize">
                  {selectedEmployee?.user?.name}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs font-medium text-gray-400 uppercase">Staff ID</span>
                <span className="text-xs font-mono font-semibold text-primary-600 bg-primary-50 px-2 py-0.5 rounded">
                  {selectedEmployee?.employeeId}
                </span>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 uppercase mb-1.5">
                  Reason for Exit
                </label>
                <textarea
                  rows="3"
                  value={exitReason}
                  onChange={(e) => setExitReason(e.target.value)}
                  className="input-base"
                  placeholder="Provide details about the departure..."
                />
              </div>
            </div>

            <div className="flex gap-3 px-6 pb-6">
              <SecondaryButton onClick={() => setShowResignModal(false)} className="flex-1">
                Go Back
              </SecondaryButton>
              <PrimaryButton onClick={handleConfirmResign} className="flex-1 bg-red-600 hover:bg-red-700">
                Confirm
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <AddEmployeeModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            fetchEmployees();
            setAlert({ type: "success", message: "Employee added successfully!" });
          }}
          departments={departmentNames}
        />
      )}
    </div>
  );
}