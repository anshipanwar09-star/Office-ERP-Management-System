import React, { useEffect, useState } from "react";
import config from "../../config";
import { Search, Plus, Edit3, Shield, Check, X } from "lucide-react";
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
import Modal from "../../components/ui/Modal";

const PERMISSION_CATEGORIES = [
  { key: "employees", label: "Employees" },
  { key: "trainees", label: "Trainees" },
  { key: "departments", label: "Departments" },
  { key: "teams", label: "Teams" },
  { key: "clients", label: "Clients" },
  { key: "projects", label: "Projects" },
  { key: "tasks", label: "Tasks" },
  { key: "leaves", label: "Leaves" },
  { key: "recruitment", label: "Recruitment" },
  { key: "applicants", label: "Applicants" },
  { key: "reports", label: "Reports" },
  { key: "notifications", label: "Notifications" },
  { key: "users", label: "Manage Users" },
  { key: "roles", label: "Roles" },
  { key: "activityLogs", label: "Activity Logs" },
];

const PERMISSION_ACTIONS = ["view", "create", "edit", "delete"];

const DEFAULT_PERMISSIONS = {};
PERMISSION_CATEGORIES.forEach((cat) => {
  DEFAULT_PERMISSIONS[cat.key] = {
    view: false,
    create: false,
    edit: false,
    delete: false,
  };
});

export default function ManageRoles() {
  const [roles, setRoles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [alert, setAlert] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    status: "Active",
    permissions: JSON.parse(JSON.stringify(DEFAULT_PERMISSIONS)),
  });

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${config.BACKEND_URL}/api/roles`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || "Failed to fetch roles");
      setRoles(data.data || []);
    } catch (err) {
      console.error("Error fetching roles:", err);
      setAlert({ type: "error", message: err.message || "Failed to fetch roles" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleAddRole = () => {
    setEditingRole(null);
    setFormData({
      name: "",
      description: "",
      status: "Active",
      permissions: JSON.parse(JSON.stringify(DEFAULT_PERMISSIONS)),
    });
    setShowModal(true);
  };

  const handleEditRole = (role) => {
    setEditingRole(role);
    setFormData({
      name: role.name,
      description: role.description,
      status: role.status,
      permissions: Object.fromEntries(
        PERMISSION_CATEGORIES.map(({ key }) => [
          key,
          { ...DEFAULT_PERMISSIONS[key], ...(role.permissions?.[key] || {}) },
        ])
      ),
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingRole
        ? `${config.BACKEND_URL}/api/roles/${editingRole._id}`
        : `${config.BACKEND_URL}/api/roles`;
      const method = editingRole ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || "Failed to save role");

      setAlert({ type: "success", message: data.message });
      setShowModal(false);
      fetchRoles();
    } catch (err) {
      setAlert({ type: "error", message: err.message });
    }
  };

  const handlePermissionChange = (category, action) => {
    setFormData((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [category]: {
          ...prev.permissions[category],
          [action]: !prev.permissions[category][action],
        },
      },
    }));
  };

  const handleSelectAllPermissions = (category, value) => {
    setFormData((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [category]: {
          view: value,
          create: value,
          edit: value,
          delete: value,
        },
      },
    }));
  };

  const filteredRoles = roles.filter((role) => {
    const matchesSearch =
      role.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      role.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "All" || role.status === statusFilter;
    return matchesSearch && matchesStatus;
  });
  const availableRoleNames = ["Admin", "HR", "Manager", "Employee", "CEO"].filter(
    (name) => !roles.some((role) => role.name === name)
  );

  return (
    <div className="page-container">
      {alert.message && <Alert alert={alert} setAlert={setAlert} />}

      <PageHeader
        title="Roles & Permissions"
        subtitle="Manage user roles and their access permissions"
      >
        <PrimaryButton onClick={handleAddRole} icon={Plus} disabled={availableRoleNames.length === 0}>
          New Role
        </PrimaryButton>
      </PageHeader>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Total Roles</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{roles.length}</p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Active</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            {roles.filter((r) => r.status === "Active").length}
          </p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Inactive</p>
          <p className="text-2xl font-bold text-red-600 mt-1">
            {roles.filter((r) => r.status === "Inactive").length}
          </p>
        </div>
      </div>

      {/* Search & Filter */}
      <SectionCard className="mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-base pl-10"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-base min-w-[140px]"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </SectionCard>

      {/* Desktop Table */}
      <div className="hidden md:block">
        <TableContainer title="All Roles" subtitle={`${filteredRoles.length} roles found`}>
          <TableHead>
            <tr>
              <TableHeaderCell>Role Name</TableHeaderCell>
              <TableHeaderCell>Description</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Permissions</TableHeaderCell>
              <TableHeaderCell className="text-right">Actions</TableHeaderCell>
            </tr>
          </TableHead>
          <TableBody>
            {loading ? (
              <tr><td colSpan={5} className="p-8 text-center text-gray-500">Loading roles…</td></tr>
            ) : filteredRoles.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <EmptyState
                    title="No roles found"
                    description="Try adjusting your search or create a new role."
                  />
                </td>
              </tr>
            ) : (
              filteredRoles.map((role) => (
                <TableRow key={role._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                        <Shield size={20} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 capitalize">{role.name}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-gray-600">{role.description || "No description"}</p>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={role.status} />
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(role.permissions || {}).map(([key, perms]) => {
                        const activeCount = Object.values(perms).filter(Boolean).length;
                        if (activeCount === 0) return null;
                        return (
                          <span
                            key={key}
                            className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded"
                          >
                            {key.charAt(0).toUpperCase() + key.slice(1)} ({activeCount})
                          </span>
                        );
                      })}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <IconButton onClick={() => handleEditRole(role)} title="Edit">
                        <Edit3 size={16} className="text-primary-600" />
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
        {loading ? (
          <div className="card-base p-8 text-center text-gray-500">Loading roles…</div>
        ) : filteredRoles.length === 0 ? (
          <EmptyState
            title="No roles found"
            description="Try adjusting your search or create a new role."
          />
        ) : (
          filteredRoles.map((role) => (
            <div key={role._id} className="card-base p-5">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                    <Shield size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 capitalize">{role.name}</h3>
                    <StatusBadge status={role.status} size="sm" />
                  </div>
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-4">{role.description || "No description"}</p>

              <div className="flex gap-2">
                <SecondaryButton onClick={() => handleEditRole(role)} size="sm" className="flex-1">
                  Edit
                </SecondaryButton>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <Modal
          isOpen={showModal}
          title={editingRole ? "Edit Role" : "Create New Role"}
          onClose={() => setShowModal(false)}
          size="xl"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Role Name</label>
                <select
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-base"
                  required
                  disabled={!!editingRole}
                >
                  <option value="">Select Role</option>
                  {(editingRole ? [editingRole.name] : availableRoleNames).map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="input-base"
                  required
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input-base"
                rows={2}
                placeholder="Describe this role's purpose..."
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Permissions</h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const allTrue = {};
                      PERMISSION_CATEGORIES.forEach((cat) => {
                        allTrue[cat.key] = { view: true, create: true, edit: true, delete: true };
                      });
                      setFormData({ ...formData, permissions: allTrue });
                    }}
                    className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormData({ ...formData, permissions: JSON.parse(JSON.stringify(DEFAULT_PERMISSIONS)) });
                    }}
                    className="text-xs text-red-600 hover:text-red-700 font-medium"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <div className="space-y-4 max-h-96 overflow-y-auto">
                {PERMISSION_CATEGORIES.map((category) => (
                  <div key={category.key} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-gray-900">{category.label}</h4>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleSelectAllPermissions(category.key, true)}
                          className="text-xs text-blue-600 hover:text-blue-700"
                        >
                          All
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectAllPermissions(category.key, false)}
                          className="text-xs text-gray-500 hover:text-gray-700"
                        >
                          None
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {PERMISSION_ACTIONS.map((action) => (
                        <label
                          key={action}
                          className="flex items-center gap-2 cursor-pointer text-sm"
                        >
                          <input
                            type="checkbox"
                            checked={formData.permissions[category.key]?.[action] || false}
                            onChange={() => handlePermissionChange(category.key, action)}
                            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="capitalize">{action}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t">
              <SecondaryButton onClick={() => setShowModal(false)}>Cancel</SecondaryButton>
              <PrimaryButton type="submit">
                {editingRole ? "Update Role" : "Create Role"}
              </PrimaryButton>
            </div>
          </form>
        </Modal>
      )}

    </div>
  );
}
