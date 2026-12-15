import React, { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Shield,
  UserCheck,
  Eye,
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
import AddUserModal from "../../components/AddUserModal";

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loader, setLoader] = useState(false);
  const [alert, setAlert] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/users`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      setUsers(data.users || []);
    } catch (err) {
      console.error("Error fetching users", err);
    } finally {
      setLoader(false);
    }
  };

  const fetchEmployees = async () => {
    try {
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
    }
  };

  const handleAddUserClick = () => {
    fetchEmployees();
    setShowAddUserModal(true);
  };

  const handleAddUserSuccess = () => {
    fetchUsers();
    setShowAddUserModal(false);
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "All" || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const totalUsers = users.length;
  const adminUsers = users.filter((u) => u.role === "admin").length;
  const hrUsers = users.filter((u) => u.role === "hr").length;
  const employeeUsers = users.filter((u) => u.role === "employee").length;

  return (
    <div className="page-container">
      {loader && <Loader />}
      <Alert alert={alert} setAlert={setAlert} />

      <PageHeader
        title="Manage Users"
        subtitle="Manage system users and their roles"
      >
        <PrimaryButton icon={Plus} onClick={handleAddUserClick}>Add User</PrimaryButton>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Total Users</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{totalUsers}</p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Admins</p>
          <p className="text-2xl font-bold text-primary-600 mt-1">{adminUsers}</p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">HR</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{hrUsers}</p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Employees</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{employeeUsers}</p>
        </div>
      </div>

      {/* Search & Filter */}
      <SectionCard className="mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search users by name or email..."
              className="input-base pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="sm:w-48">
            <select
              className="input-base"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option>All Roles</option>
              <option>admin</option>
              <option>hr</option>
              <option>employee</option>
            </select>
          </div>
        </div>
      </SectionCard>

      {/* Users Table */}
      <TableContainer title="All Users" subtitle={`${filteredUsers.length} users found`}>
        <TableHead>
          <tr>
            <TableHeaderCell>User</TableHeaderCell>
            <TableHeaderCell>Email</TableHeaderCell>
            <TableHeaderCell>Role</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell>Created</TableHeaderCell>
            <TableHeaderCell className="text-right">Actions</TableHeaderCell>
          </tr>
        </TableHead>
        <TableBody>
          {filteredUsers.length === 0 ? (
            <tr>
              <td colSpan={6}>
                <EmptyState
                  title="No users found"
                  description="Try adjusting your search criteria."
                  icon={UserCheck}
                />
              </td>
            </tr>
          ) : (
            filteredUsers.map((user) => (
              <TableRow key={user._id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600 font-semibold text-sm">
                      {user.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                    <span className="font-medium text-gray-900">{user.name || "N/A"}</span>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-gray-600">{user.email || "N/A"}</TableCell>
                <TableCell>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${
                    user.role === "admin"
                      ? "bg-primary-50 text-primary-700"
                      : user.role === "hr"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-gray-100 text-gray-600"
                  }`}>
                    <Shield size={12} />
                    {user.role || "user"}
                  </span>
                </TableCell>
                <TableCell>
                  <StatusBadge status={user.isActive !== false ? "Active" : "Inactive"} />
                </TableCell>
                <TableCell className="text-sm text-gray-500">
                  {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <IconButton title="View">
                      <Eye size={16} className="text-gray-500" />
                    </IconButton>
                    <IconButton title="Edit">
                      <Edit size={16} className="text-primary-600" />
                    </IconButton>
                    <IconButton title="Delete">
                      <Trash2 size={16} className="text-red-500" />
                    </IconButton>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </TableContainer>

      {showAddUserModal && (
        <AddUserModal
          onClose={() => setShowAddUserModal(false)}
          onSuccess={handleAddUserSuccess}
          employees={employees}
        />
      )}
    </div>
  );
};

export default ManageUsers;