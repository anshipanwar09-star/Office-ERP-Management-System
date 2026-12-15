import React, { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Users,
  Eye,
  Edit2,
  UserCheck,
  FolderKanban,
  BarChart3,
  Archive,
  RotateCcw,
  Trash2,
  MoreVertical,
  Clock,
  CheckCircle,
  AlertCircle,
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
import Modal from "../../components/ui/Modal";
import DropdownMenu from "../../components/ui/DropdownMenu";
import CustomSelect from "../../components/ui/CustomSelect";
import CreateTeamModal from "../../components/CreateTeamModal";
import TeamDetailsModal from "../../components/TeamDetailsModal";
import EditTeamModal from "../../components/EditTeamModal";

const StatusChangeModal = ({
  isOpen,
  onClose,
  team,
  onSuccess,
  loader,
  setLoader,
}) => {
  const [newStatus, setNewStatus] = useState(team?.status || "Active");
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (team) setNewStatus(team.status);
  }, [team]);

  const handleSubmit = async () => {
    try {
      setLoader(true);
      const res = await fetch(
        `${config.BACKEND_URL}/api/teams/${team._id}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus, reason }),
        },
      );

      if (res.ok) {
        onSuccess();
        onClose();
      } else {
        const data = await res.json();
        alert(data.message || "Failed to update status");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to update status");
    } finally {
      setLoader(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Change Team Status"
      size="md"
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Current Status
          </label>
          <StatusBadge status={team?.status || "Active"} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select New Status
          </label>
          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            className="input-base"
          >
            <option value="Active">Active</option>
            <option value="On Hold">On Hold</option>
            <option value="Completed">Completed</option>
            <option value="Archived">Archived</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Reason (optional)
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="input-base h-24 resize-none"
            placeholder="Reason for status change..."
          />
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton onClick={handleSubmit} disabled={loader}>
            {loader ? "Updating..." : "Update Status"}
          </PrimaryButton>
        </div>
      </div>
    </Modal>
  );
};

const ManageTeams = () => {
  const [teams, setTeams] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [loader, setLoader] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [alert, setAlert] = useState({});
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    onHold: 0,
    completed: 0,
    archived: 0,
    totalMembers: 0,
    totalProjects: 0,
  });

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
      setAlert({ type: "error", message: "Failed to fetch employees" });
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await fetch(`${config.BACKEND_URL}/api/departments/names`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      setDepartments(data.names || []);
    } catch (err) {
      console.error("Error fetching departments", err);
      setAlert({ type: "error", message: "Failed to fetch departments" });
    }
  };

  const fetchProjects = async () => {
    try {
      const res = await fetch(`${config.BACKEND_URL}/api/tasks`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      setProjects(data.tasks || []);
    } catch (err) {
      console.error("Error fetching projects", err);
      setAlert({ type: "error", message: "Failed to fetch projects" });
    }
  };

  const fetchTeams = async (includeArchived = false) => {
    try {
      setLoader(true);
      const url = includeArchived
        ? `${config.BACKEND_URL}/api/teams?includeArchived=true`
        : `${config.BACKEND_URL}/api/teams`;

      const res = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      setTeams(data.teams || []);

      // Calculate stats
      const allTeams = data.teams || [];
      setStats({
        total: allTeams.filter((t) => !t.isDeleted).length,
        active: allTeams.filter((t) => t.status === "Active" && !t.isDeleted)
          .length,
        onHold: allTeams.filter((t) => t.status === "On Hold" && !t.isDeleted)
          .length,
        completed: allTeams.filter(
          (t) => t.status === "Completed" && !t.isDeleted,
        ).length,
        archived: allTeams.filter((t) => t.status === "Archived" || t.isDeleted)
          .length,
        totalMembers: allTeams.reduce(
          (sum, t) => sum + (t.members?.length || 0),
          0,
        ),
        totalProjects: allTeams.reduce(
          (sum, t) => sum + (t.projects?.length || 0),
          0,
        ),
      });
    } catch (error) {
      console.error("Failed to fetch teams", error);
      setAlert({ type: "error", message: "Failed to fetch teams" });
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchDepartments();
    fetchProjects();
    fetchTeams();
  }, []);

  // Refetch teams when filter changes to include/exclude archived
  useEffect(() => {
    if (statusFilter === "All" || statusFilter === "Archived") {
      fetchTeams(true);
    } else {
      fetchTeams(false);
    }
  }, [statusFilter]);

  const handleArchive = async (teamId) => {
    if (
      !window.confirm(
        "Are you sure you want to archive this team?\nArchived teams can be restored later.",
      )
    )
      return;

    try {
      setLoader(true);
      const res = await fetch(
        `${config.BACKEND_URL}/api/teams/${teamId}/archive`,
        {
          method: "PATCH",
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
            "Content-Type": "application/json",
          },
        },
      );

      if (res.ok) {
        setAlert({ type: "success", message: "Team archived successfully" });
        fetchTeams();
      } else {
        const data = await res.json();
        setAlert({ type: "error", message: data.message });
      }
    } catch (err) {
      setAlert({ type: "error", message: "Failed to archive team" });
    } finally {
      setLoader(false);
    }
  };

  const handleRestore = async (teamId) => {
    if (!window.confirm("Are you sure you want to restore this team?")) return;

    try {
      setLoader(true);
      const res = await fetch(
        `${config.BACKEND_URL}/api/teams/${teamId}/restore`,
        {
          method: "PATCH",
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
            "Content-Type": "application/json",
          },
        },
      );

      if (res.ok) {
        setAlert({ type: "success", message: "Team restored successfully" });
        fetchTeams();
      } else {
        const data = await res.json();
        setAlert({ type: "error", message: data.message });
      }
    } catch (err) {
      setAlert({ type: "error", message: "Failed to restore team" });
    } finally {
      setLoader(false);
    }
  };

  const handlePermanentDelete = async (teamId) => {
    if (
      !window.confirm(
        "This action cannot be undone.\nAre you sure you want to permanently delete this team?",
      )
    )
      return;

    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/teams/${teamId}`, {
        method: "DELETE",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });

      if (res.ok) {
        setAlert({
          type: "success",
          message: "Team permanently deleted successfully",
        });
        fetchTeams();
      } else {
        const data = await res.json();
        setAlert({ type: "error", message: data.message });
      }
    } catch (err) {
      setAlert({ type: "error", message: "Failed to delete team" });
    } finally {
      setLoader(false);
    }
  };

  const filteredTeams = teams.filter((team) => {
    const matchesSearch =
      team.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      team.teamId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      team.teamLead?.user?.name
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesDept =
      departmentFilter === "All" || team.department?.name === departmentFilter;

    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Active" && team.status === "Active") ||
      (statusFilter === "On Hold" && team.status === "On Hold") ||
      (statusFilter === "Completed" && team.status === "Completed") ||
      (statusFilter === "Archived" &&
        (team.status === "Archived" || team.isDeleted));

    return matchesSearch && matchesDept && matchesStatus;
  });

  return (
    <div className="page-container">
      {loader && <Loader />}
      <Alert alert={alert} setAlert={setAlert} />

      <PageHeader
        title="Manage Teams"
        subtitle="Create and manage teams across departments"
      >
        <PrimaryButton onClick={() => setShowCreateModal(true)} icon={Plus}>
          Create Team
        </PrimaryButton>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4 mb-8">
        <div className="card-base p-4">
          <p className="text-xs text-gray-500">Total Teams</p>
          <p className="text-xl font-bold text-gray-900 mt-1">{stats.total}</p>
        </div>
        <div className="card-base p-4">
          <p className="text-xs text-gray-500">Active</p>
          <p className="text-xl font-bold text-emerald-600 mt-1">
            {stats.active}
          </p>
        </div>
        <div className="card-base p-4">
          <p className="text-xs text-gray-500">On Hold</p>
          <p className="text-xl font-bold text-amber-600 mt-1">
            {stats.onHold}
          </p>
        </div>
        <div className="card-base p-4">
          <p className="text-xs text-gray-500">Completed</p>
          <p className="text-xl font-bold text-blue-600 mt-1">
            {stats.completed}
          </p>
        </div>
        <div className="card-base p-4">
          <p className="text-xs text-gray-500">Archived</p>
          <p className="text-xl font-bold text-gray-600 mt-1">
            {stats.archived}
          </p>
        </div>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <div className="card-base p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600">
              <Users size={20} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Total Members</p>
              <p className="text-lg font-bold text-gray-900">
                {stats.totalMembers}
              </p>
            </div>
          </div>
        </div>
        <div className="card-base p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600">
              <FolderKanban size={20} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Assigned Projects</p>
              <p className="text-lg font-bold text-gray-900">
                {stats.totalProjects}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <SectionCard className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search by team name, ID, or team lead..."
              className="input-base pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
            <CustomSelect
              value={departmentFilter}
              onChange={setDepartmentFilter}
              options={[
                { value: "All", label: "All Departments" },
                ...departments.map((d) => ({ value: d.name, label: d.name })),
              ]}
              placeholder="Department"
              className="min-w-[180px]"
            />
            <CustomSelect
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: "All", label: "All Status" },
                { value: "Active", label: "Active" },
                { value: "On Hold", label: "On Hold" },
                { value: "Completed", label: "Completed" },
                { value: "Archived", label: "Archived" },
              ]}
              placeholder="Status"
              className="min-w-[140px]"
            />
          </div>
        </div>
      </SectionCard>

      {/* Teams Table */}
      <div className="hidden md:block">
        <TableContainer
          title="All Teams"
          subtitle={`${filteredTeams.length} teams found`}
        >
          <TableHead>
            <tr>
              <TableHeaderCell>Team Name</TableHeaderCell>
              <TableHeaderCell>Team ID</TableHeaderCell>
              <TableHeaderCell>Department</TableHeaderCell>
              <TableHeaderCell>Team Lead</TableHeaderCell>
              <TableHeaderCell>Members</TableHeaderCell>
              <TableHeaderCell>Projects</TableHeaderCell>
              <TableHeaderCell>Priority</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Created</TableHeaderCell>
              <TableHeaderCell className="text-right">Actions</TableHeaderCell>
            </tr>
          </TableHead>
          <TableBody>
            {filteredTeams.length === 0 ? (
              <tr>
                <td colSpan={11}>
                  <EmptyState
                    title="No teams found"
                    description="Try adjusting your search criteria or create a new team."
                    icon={Users}
                  />
                </td>
              </tr>
            ) : (
              filteredTeams.map((team) => (
                <TableRow key={team._id}>
                  <TableCell>
                    <span className="font-medium text-gray-900">
                      {team.name}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-mono text-gray-500">
                      {team.teamId || "N/A"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-700">
                      {team.department?.name || "N/A"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-700">
                      {team.teamLead?.user?.name || "Not Assigned"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <Users size={14} className="text-gray-400" />
                      <span className="font-medium">
                        {team.members?.length || 0}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <FolderKanban size={14} className="text-gray-400" />
                      <span className="font-medium">
                        {team.projects?.length || 0}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded-full ${
                        team.priority === "High"
                          ? "bg-red-50 text-red-700"
                          : team.priority === "Medium"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-green-50 text-green-700"
                      }`}
                    >
                      {team.priority || "Medium"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={team.status || "Active"} />
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {team.createdAt
                      ? new Date(team.createdAt).toLocaleDateString()
                      : "N/A"}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      <IconButton
                        onClick={() => {
                          setSelectedTeam(team);
                          setShowViewModal(true);
                        }}
                        title="View Details"
                      >
                        <Eye size={16} className="text-gray-500" />
                      </IconButton>

                      <DropdownMenu
                        trigger={
                          <IconButton title="More Actions">
                            <MoreVertical size={16} className="text-gray-500" />
                          </IconButton>
                        }
                        position="right"
                        items={
                          team.status === "Archived" || team.isDeleted
                            ? [
                                {
                                  label: "View",
                                  icon: <Eye size={16} />,
                                  onClick: () => {
                                    setSelectedTeam(team);
                                    setShowViewModal(true);
                                  },
                                },
                                {
                                  label: "Restore Team",
                                  icon: <RotateCcw size={16} />,
                                  onClick: () => handleRestore(team._id),
                                },
                                { divider: true },
                                {
                                  label: "Delete Permanently",
                                  icon: <Trash2 size={16} />,
                                  onClick: () =>
                                    handlePermanentDelete(team._id),
                                },
                              ]
                            : [
                                {
                                  label: "Edit Team",
                                  icon: <Edit2 size={16} />,
                                  onClick: () => {
                                    setSelectedTeam(team);
                                    setShowEditModal(true);
                                  },
                                },
                                {
                                  label: "Assign Team Lead",
                                  icon: <UserCheck size={16} />,
                                  onClick: () => {
                                    setSelectedTeam(team);
                                    setShowEditModal(true);
                                  },
                                },
                                {
                                  label: "Assign Members",
                                  icon: <Users size={16} />,
                                  onClick: () => {
                                    setSelectedTeam(team);
                                    setShowEditModal(true);
                                  },
                                },
                                {
                                  label: "Assign Projects",
                                  icon: <FolderKanban size={16} />,
                                  onClick: () => {
                                    setSelectedTeam(team);
                                    setShowEditModal(true);
                                  },
                                },
                                {
                                  label: "Change Status",
                                  icon: <Clock size={16} />,
                                  onClick: () => {
                                    setSelectedTeam(team);
                                    setShowStatusModal(true);
                                  },
                                },
                                {
                                  label: "View Analytics",
                                  icon: <BarChart3 size={16} />,
                                  onClick: () => {
                                    setSelectedTeam(team);
                                    setShowViewModal(true);
                                  },
                                },
                                { divider: true },
                                {
                                  label: "Archive Team",
                                  icon: <Archive size={16} />,
                                  onClick: () => handleArchive(team._id),
                                },
                              ]
                        }
                      />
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
        {filteredTeams.length === 0 ? (
          <EmptyState
            title="No teams found"
            description="Create your first team to get started."
            icon={Users}
          />
        ) : (
          filteredTeams.map((team) => (
            <div key={team._id} className="card-base p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{team.name}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {team.teamId || "N/A"}
                  </p>
                </div>
                <StatusBadge status={team.status || "Active"} size="sm" />
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                <div>
                  <p className="text-xs text-gray-400">Department</p>
                  <p className="text-gray-700">
                    {team.department?.name || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Team Lead</p>
                  <p className="text-gray-700">
                    {team.teamLead?.user?.name || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Members</p>
                  <p className="text-gray-700">{team.members?.length || 0}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Projects</p>
                  <p className="text-gray-700">{team.projects?.length || 0}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <SecondaryButton
                  size="sm"
                  onClick={() => {
                    setSelectedTeam(team);
                    setShowViewModal(true);
                  }}
                  className="flex-1"
                >
                  View
                </SecondaryButton>
                <DropdownMenu
                  trigger={
                    <SecondaryButton size="sm" className="flex-1">
                      More
                    </SecondaryButton>
                  }
                  position="right"
                  items={
                    team.status === "Archived" || team.isDeleted
                      ? [
                          {
                            label: "Restore Team",
                            icon: <RotateCcw size={16} />,
                            onClick: () => handleRestore(team._id),
                          },
                          { divider: true },
                          {
                            label: "Delete Permanently",
                            icon: <Trash2 size={16} />,
                            onClick: () => handlePermanentDelete(team._id),
                          },
                        ]
                      : [
                          {
                            label: "Edit Team",
                            icon: <Edit2 size={16} />,
                            onClick: () => {
                              setSelectedTeam(team);
                              setShowEditModal(true);
                            },
                          },
                          {
                            label: "Archive Team",
                            icon: <Archive size={16} />,
                            onClick: () => handleArchive(team._id),
                          },
                        ]
                  }
                />
              </div>
            </div>
          ))
        )}
      </div>

      {/* Team Details Modal */}
      <TeamDetailsModal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        team={selectedTeam}
      />

      {/* Create Team Modal */}
      <CreateTeamModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => {
          setShowCreateModal(false);
          fetchTeams();
        }}
        employees={employees}
        departments={departments}
        projects={projects}
      />

      {/* Edit Team Modal */}
      <EditTeamModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        team={selectedTeam}
        onSuccess={(updatedTeam) => {
          setShowEditModal(false);
          fetchTeams();
        }}
        employees={employees}
        departments={departments}
        projects={projects}
      />

      {/* Status Change Modal */}
      <StatusChangeModal
        isOpen={showStatusModal}
        onClose={() => setShowStatusModal(false)}
        team={selectedTeam}
        onSuccess={() => {
          fetchTeams();
          setAlert({
            type: "success",
            message: "Team status updated successfully",
          });
        }}
        loader={loader}
        setLoader={setLoader}
      />
    </div>
  );
};

export default ManageTeams;
