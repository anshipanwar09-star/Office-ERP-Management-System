import React, { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Building2,
  Users,
  Trash2,
  Edit2,
  Power,
  PowerOff,
} from "lucide-react";
import AddDepartmentModal from "../../components/AddDepartmentModal";
import EditDepartmentModal from "../../components/EditDepartmentModal";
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

const ManageDepartments = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [loader, setLoader] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [alert, setAlert] = useState({});
  const [employees, setEmployees] = useState([]);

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

  const fetchDepartments = async () => {
    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/departments`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      setDepartments(data.departments || []);
    } catch (err) {
      console.error("Error fetching Departments", err);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
    fetchEmployees();
  }, []);

  const handleEditClick = (dept) => {
    setSelectedDepartment(dept);
    setShowEditModal(true);
  };
  
  const handleDeleteClick = async (dept) => {
    let dept_id = dept._id;
    const confirmed = confirm(
      "Are you Sure You want to remove department with id " + dept_id + " ?"
    );
    if (!confirmed) return;
    if (dept.status) {
      setAlert({
        type: "error",
        message: "You Can't Delete An Active Department, First Mark it as inactive ",
      });
      return;
    }
    try {
      setLoader(true);
      const res = await fetch(
        `${config.BACKEND_URL}/api/departments/delete/${dept_id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
        }
      );
      const data = await res.json();
      if (res.ok) {
        setAlert({ type: "success", message: data.message });
        await fetchDepartments();
      } else {
        setAlert({ type: "error", message: data.message });
      }
    } catch (err) {
      setAlert({ type: "error", message: err.message });
    } finally {
      setLoader(false);
    }
  };

  const toggleDepartmentStatus = async (dept) => {
    if (dept.status) {
      const confirmed = confirm(
        "Are you Sure You want to mark " + dept.name + " department Inactive ?"
      );
      if (!confirmed) return;
    }
    const id = dept._id;
    try {
      setLoader(true);
      const res = await fetch(
        `${config.BACKEND_URL}/api/departments/toggle/${id}`,
        {
          method: "PATCH",
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
        }
      );
      const data = await res.json();
      if (res.ok) {
        setDepartments((prev) =>
          prev.map((dept) =>
            dept._id === id ? { ...dept, status: !dept.status } : dept
          )
        );
        setAlert({
          type: "success",
          message: dept.name + " Department " + data.message,
        });
      } else {
        setAlert({ type: "error", message: data.message });
      }
    } catch (err) {
      setAlert({ type: "error", message: err.message });
    } finally {
      setLoader(false);
    }
  };

  const filteredDepartments = departments.filter((dept) => {
    const matchesSearch =
      dept.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dept.head?.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dept.departmentId?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Active" && dept.status) ||
      (statusFilter === "Inactive" && !dept.status);
    return matchesSearch && matchesStatus;
  });

  const totalDepartments = departments.length;
  const activeDepartments = departments.filter((d) => d.status).length;
  const inactiveDepartments = departments.filter((d) => !d.status).length;

  const uniqueEmployeeIds = new Set();
  departments.forEach((dept) => {
    dept.employees?.forEach((emp) => uniqueEmployeeIds.add(emp._id));
  });
  const totalUniqueEmployees = uniqueEmployeeIds.size;

  return (
    <div className="page-container">
      {loader && <Loader />}
      <Alert alert={alert} setAlert={setAlert} />

      <PageHeader title="Manage Departments" subtitle="Organize and manage your company departments">
        <PrimaryButton onClick={() => setShowAddModal(true)} icon={Plus}>
          Add Department
        </PrimaryButton>
      </PageHeader>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="card-base p-4">
          <p className="text-xs text-gray-500">Total Departments</p>
          <p className="text-xl font-bold text-gray-900 mt-1">{totalDepartments}</p>
        </div>
        <div className="card-base p-4">
          <p className="text-xs text-gray-500">Active</p>
          <p className="text-xl font-bold text-emerald-600 mt-1">{activeDepartments}</p>
        </div>
        <div className="card-base p-4">
          <p className="text-xs text-gray-500">Inactive</p>
          <p className="text-xl font-bold text-red-600 mt-1">{inactiveDepartments}</p>
        </div>
        <div className="card-base p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600">
              <Users size={20} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Total Employees</p>
              <p className="text-lg font-bold text-gray-900">{totalUniqueEmployees}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <SectionCard className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, department ID, or head..."
              className="input-base pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="sm:w-48">
            <select
              className="input-base min-w-[140px]"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option>All</option>
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </div>
        </div>
      </SectionCard>

      {/* Departments Table */}
      <TableContainer title="All Departments" subtitle={`${filteredDepartments.length} departments found`}>
        <TableHead>
          <tr>
            <TableHeaderCell>Department</TableHeaderCell>
            <TableHeaderCell>Department ID</TableHeaderCell>
            <TableHeaderCell>Employees</TableHeaderCell>
            <TableHeaderCell>Department Head</TableHeaderCell>
            <TableHeaderCell>Created</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell>Projects</TableHeaderCell>
            <TableHeaderCell className="text-right">Actions</TableHeaderCell>
          </tr>
        </TableHead>
        <TableBody>
          {filteredDepartments.length === 0 ? (
            <tr>
              <td colSpan={8}>
                <EmptyState
                  title="No departments found"
                  description="Try adjusting your search or filter criteria."
                  icon={Building2}
                />
              </td>
            </tr>
          ) : (
            filteredDepartments.map((dept, idx) => (
              <TableRow key={dept._id + idx}>
                <TableCell>
                  <div>
                    <span className="font-semibold text-gray-900 capitalize">
                      {dept.name}
                    </span>
                    {dept.description && (
                      <p className="text-xs text-gray-500 mt-0.5">{dept.description}</p>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-xs font-mono text-primary-600 bg-primary-50 px-1.5 py-0.5 rounded">
                    {dept.departmentId || "N/A"}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <Users size={14} className="text-gray-400" />
                    <span className="font-medium">{dept.employees?.length || 0}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                      dept.head?.user?.name
                        ? "bg-primary-50 text-primary-700"
                        : "bg-gray-100 text-gray-400"
                    }`}>
                      {dept.head?.user?.name
                        ? dept.head.user.name.charAt(0).toUpperCase()
                        : "?"}
                    </div>
                    <span className={dept.head?.user?.name ? "text-sm text-gray-900" : "text-sm text-gray-400"}>
                      {dept.head?.user?.name || "Not assigned"}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-gray-500">
                  {dept.createdAt ? new Date(dept.createdAt).toLocaleDateString() : "N/A"}
                </TableCell>
                <TableCell>
                  <StatusBadge status={dept.status ? "Active" : "Inactive"} />
                </TableCell>
                <TableCell>
                  <span className="font-medium">{dept.projects?.length || 0}</span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <IconButton
                      onClick={() => toggleDepartmentStatus(dept)}
                      title={dept.status ? "Deactivate" : "Activate"}
                    >
                      {dept.status ? (
                        <PowerOff size={16} className="text-emerald-500" />
                      ) : (
                        <Power size={16} className="text-gray-400" />
                      )}
                    </IconButton>
                    <IconButton onClick={() => handleEditClick(dept)} title="Edit">
                      <Edit2 size={16} className="text-primary-600" />
                    </IconButton>
                    <IconButton onClick={() => handleDeleteClick(dept)} title="Delete">
                      <Trash2 size={16} className="text-red-500" />
                    </IconButton>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </TableContainer>

      <AddDepartmentModal
        isOpen={showAddModal}
        employees={employees}
        onClose={() => setShowAddModal(false)}
        onSuccess={() => fetchDepartments()}
      />
      <EditDepartmentModal
        isOpen={showEditModal}
        employees={employees}
        department={selectedDepartment}
        onClose={() => {
          setShowEditModal(false);
          setSelectedDepartment(null);
        }}
        onSuccess={() => {
          fetchDepartments();
          setAlert({ type: "success", message: "Department updated successfully!" });
        }}
      />
    </div>
  );
};

export default ManageDepartments;