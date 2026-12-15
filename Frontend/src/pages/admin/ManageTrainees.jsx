import React, { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Users,
  Eye,
  Edit2,
  UserCheck,
  Award,
  Archive,
  RotateCcw,
  Trash2,
  MoreVertical,
  FileText,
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
import AddTraineeModal from "../../components/AddTraineeModal";
import DropdownMenu from "../../components/ui/DropdownMenu";
import CustomSelect from "../../components/ui/CustomSelect";

const ManageTrainees = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("Active");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showMentorModal, setShowMentorModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [loader, setLoader] = useState(false);
  const [alert, setAlert] = useState({});
  const [trainees, setTrainees] = useState([]);
  const [selectedTrainee, setSelectedTrainee] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState("All");
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    onHold: 0,
    completed: 0,
    archived: 0
  });

  const fetchTrainees = async (includeArchived = false) => {
    try {
      setLoader(true);
      const url = includeArchived 
        ? `${config.BACKEND_URL}/api/interns?includeArchived=true`
        : `${config.BACKEND_URL}/api/interns`;
      
      const res = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      setTrainees(data.trainees || []);
    } catch (err) {
      console.error("Error fetching trainees", err);
    } finally {
      setLoader(false);
    }
  };

  const fetchAllTraineesForStats = async () => {
    try {
      const res = await fetch(`${config.BACKEND_URL}/api/interns?includeArchived=true`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      return data.trainees || [];
    } catch (err) {
      console.error("Error fetching trainees for stats", err);
      return [];
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await fetch(`${config.BACKEND_URL}/api/employees`, {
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

  const fetchDepartments = async () => {
    try {
      const res = await fetch(`${config.BACKEND_URL}/api/departments`, {
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      setDepartments(data.departments || []);
    } catch (err) {
      console.error("Error fetching departments", err);
    }
  };

  useEffect(() => {
    fetchTrainees();
    fetchEmployees();
    fetchDepartments();
    updateStats();
  }, []);

  // Refetch trainees when filter changes to include/exclude archived
  useEffect(() => {
    if (statusFilter === "All" || statusFilter === "Archived") {
      fetchTrainees(true);
    } else {
      fetchTrainees(false);
    }
  }, [statusFilter]);

  const updateStats = async () => {
    const allTrainees = await fetchAllTraineesForStats();
    setStats({
      total: allTrainees.length,
      active: allTrainees.filter((t) => t.status === "Active").length,
      onHold: allTrainees.filter((t) => t.status === "On Hold").length,
      completed: allTrainees.filter((t) => t.status === "Completed").length,
      archived: allTrainees.filter((t) => t.status === "Archived").length
    });
  };

  const handleArchive = async (traineeId) => {
    if (!window.confirm("Are you sure you want to archive this trainee?\nArchived trainees can be restored later.")) return;

    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/interns/${traineeId}/archive`, {
        method: "PATCH",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
          "Content-Type": "application/json",
        },
      });

      if (res.ok) {
        setAlert({ type: "success", message: "Trainee archived successfully" });
        fetchTrainees();
        updateStats();
      } else {
        const data = await res.json();
        setAlert({ type: "error", message: data.message });
      }
    } catch (err) {
      setAlert({ type: "error", message: "Failed to archive trainee" });
    } finally {
      setLoader(false);
    }
  };

  const handleRestore = async (traineeId) => {
    if (!window.confirm("Are you sure you want to restore this trainee?")) return;

    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/interns/${traineeId}/restore`, {
        method: "PATCH",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
          "Content-Type": "application/json",
        },
      });

      if (res.ok) {
        setAlert({ type: "success", message: "Trainee restored successfully" });
        fetchTrainees();
        updateStats();
      } else {
        const data = await res.json();
        setAlert({ type: "error", message: data.message });
      }
    } catch (err) {
      setAlert({ type: "error", message: "Failed to restore trainee" });
    } finally {
      setLoader(false);
    }
  };

  const handlePermanentDelete = async (traineeId) => {
    if (!window.confirm("This action cannot be undone.\nAre you sure you want to permanently delete this trainee?")) return;

    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/interns/${traineeId}`, {
        method: "DELETE",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });

      if (res.ok) {
        setAlert({ type: "success", message: "Trainee permanently deleted successfully" });
        fetchTrainees();
        updateStats();
      } else {
        const data = await res.json();
        setAlert({ type: "error", message: data.message });
      }
    } catch (err) {
      setAlert({ type: "error", message: "Failed to delete trainee" });
    } finally {
      setLoader(false);
    }
  };

  const handleCompleteTraining = async (traineeId) => {
    if (!window.confirm("Are you sure you want to mark this training as completed?")) return;

    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/interns/${traineeId}/complete-training`, {
        method: "POST",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
          "Content-Type": "application/json",
        },
      });

      if (res.ok) {
        setAlert({ type: "success", message: "Training completed successfully" });
        fetchTrainees();
        updateStats();
      } else {
        const data = await res.json();
        setAlert({ type: "error", message: data.message });
      }
    } catch (err) {
      setAlert({ type: "error", message: "Failed to complete training" });
    } finally {
      setLoader(false);
    }
  };

  const handleUpdateStatus = async (traineeId, newStatus) => {
    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/interns/${traineeId}`, {
        method: "PUT",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setAlert({ type: "success", message: "Status updated successfully" });
        setShowStatusModal(false);
        fetchTrainees();
        updateStats();
      } else {
        const data = await res.json();
        setAlert({ type: "error", message: data.message });
      }
    } catch (err) {
      setAlert({ type: "error", message: "Failed to update status" });
    } finally {
      setLoader(false);
    }
  };

  const handleAssignMentor = async (traineeId, mentorId) => {
    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/interns/${traineeId}/assign-mentor`, {
        method: "POST",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ mentorId }),
      });

      if (res.ok) {
        setAlert({ type: "success", message: "Mentor assigned successfully" });
        setShowMentorModal(false);
        fetchTrainees();
      } else {
        const data = await res.json();
        setAlert({ type: "error", message: data.message });
      }
    } catch (err) {
      setAlert({ type: "error", message: "Failed to assign mentor" });
    } finally {
      setLoader(false);
    }
  };

  const handleUpdateProgress = async (traineeId, progress) => {
    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/interns/${traineeId}`, {
        method: "PUT",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ progress }),
      });

      if (res.ok) {
        setAlert({ type: "success", message: "Progress updated successfully" });
        setShowProgressModal(false);
        fetchTrainees();
      } else {
        const data = await res.json();
        setAlert({ type: "error", message: data.message });
      }
    } catch (err) {
      setAlert({ type: "error", message: "Failed to update progress" });
    } finally {
      setLoader(false);
    }
  };

  const handleGenerateCertificate = async (traineeId) => {
    setAlert({ type: "info", message: "Certificate generation feature coming soon" });
  };

  const getProgressColor = (progress) => {
    if (progress <= 25) return 'bg-red-500';
    if (progress <= 50) return 'bg-orange-500';
    if (progress <= 75) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const filteredTrainees = trainees.filter((trainee) => {
    const matchesSearch =
      trainee.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trainee.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trainee.traineeId?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Active" && trainee.status === "Active") ||
      (statusFilter === "On Hold" && trainee.status === "On Hold") ||
      (statusFilter === "Completed" && trainee.status === "Completed") ||
      (statusFilter === "Archived" && trainee.status === "Archived");
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="page-container">
      {loader && <Loader />}
      <Alert alert={alert} setAlert={setAlert} />

      <PageHeader title="Manage Trainees" subtitle="Track and manage trainee programs">
        <PrimaryButton onClick={() => setShowAddModal(true)} icon={Plus}>
          Add Trainee
        </PrimaryButton>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-8">
        <div className="card-base p-4">
          <p className="text-xs text-gray-500">Total Trainees</p>
          <p className="text-xl font-bold text-gray-900 mt-1">{stats.total}</p>
        </div>
        <div className="card-base p-4">
          <p className="text-xs text-gray-500">Active</p>
          <p className="text-xl font-bold text-emerald-600 mt-1">{stats.active}</p>
        </div>
        <div className="card-base p-4">
          <p className="text-xs text-gray-500">On Hold</p>
          <p className="text-xl font-bold text-amber-600 mt-1">{stats.onHold}</p>
        </div>
        <div className="card-base p-4">
          <p className="text-xs text-gray-500">Completed</p>
          <p className="text-xl font-bold text-blue-600 mt-1">{stats.completed}</p>
        </div>
        <div className="card-base p-4">
          <p className="text-xs text-gray-500">Archived</p>
          <p className="text-xl font-bold text-gray-600 mt-1">{stats.archived}</p>
        </div>
      </div>

      {/* Search & Filter */}
      <SectionCard className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search trainees by name, email, or ID..."
              className="input-base pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="sm:w-48">
            <CustomSelect
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: 'All', label: 'All' },
                { value: 'Active', label: 'Active' },
                { value: 'On Hold', label: 'On Hold' },
                { value: 'Completed', label: 'Completed' },
                { value: 'Archived', label: 'Archived' },
              ]}
              placeholder="Filter by status"
            />
          </div>
        </div>
      </SectionCard>

      {/* Trainees Table */}
      <div className="hidden md:block">
        <TableContainer title="All Trainees" subtitle={`${filteredTrainees.length} trainees found`}>
          <TableHead>
            <tr>
              <TableHeaderCell>Trainee</TableHeaderCell>
              <TableHeaderCell>Trainee ID</TableHeaderCell>
              <TableHeaderCell>Email</TableHeaderCell>
              <TableHeaderCell>Position</TableHeaderCell>
              <TableHeaderCell>Mentor</TableHeaderCell>
              <TableHeaderCell>Progress</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell className="text-right">Actions</TableHeaderCell>
            </tr>
          </TableHead>
          <TableBody>
            {filteredTrainees.length === 0 ? (
              <tr>
                <td colSpan={8}>
                  <EmptyState
                    title="No trainees found"
                    description="Try adjusting your search or add a new trainee."
                    icon={Users}
                  />
                </td>
              </tr>
            ) : (
              filteredTrainees.map((trainee) => (
                <TableRow key={trainee._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600 font-semibold text-sm">
                        {trainee.name?.charAt(0)?.toUpperCase() || "T"}
                      </div>
                      <div>
                        <span className="font-medium text-gray-900">{trainee.name || "N/A"}</span>
                        <p className="text-xs text-gray-500">{trainee.department || "N/A"}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600 font-mono">{trainee.traineeId || "N/A"}</TableCell>
                  <TableCell className="text-sm text-gray-600">{trainee.email || "N/A"}</TableCell>
                  <TableCell className="text-sm text-gray-700">{trainee.position || "N/A"}</TableCell>
                  <TableCell className="text-sm text-gray-600">{trainee.mentorName || "Not Assigned"}</TableCell>
                  <TableCell className="text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all ${getProgressColor(trainee.progress || 0)}`}
                          style={{ width: `${trainee.progress || 0}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-gray-700">{trainee.progress || 0}%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={trainee.status || "Active"} />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      <IconButton
                        onClick={() => {
                          setSelectedTrainee(trainee);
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
                          trainee.status === "Archived" 
                            ? [
                                {
                                  label: "View",
                                  icon: <Eye size={16} />,
                                  onClick: () => {
                                    setSelectedTrainee(trainee);
                                    setShowViewModal(true);
                                  }
                                },
                                {
                                  label: "Restore Trainee",
                                  icon: <RotateCcw size={16} />,
                                  onClick: () => handleRestore(trainee._id)
                                },
                                { divider: true },
                                {
                                  label: "Delete Permanently",
                                  icon: <Trash2 size={16} />,
                                  onClick: () => handlePermanentDelete(trainee._id)
                                },
                              ]
                            : trainee.status === "Completed"
                            ? [
                                {
                                  label: "View",
                                  icon: <Eye size={16} />,
                                  onClick: () => {
                                    setSelectedTrainee(trainee);
                                    setShowViewModal(true);
                                  }
                                },
                                {
                                  label: "Generate Completion Certificate",
                                  icon: <FileText size={16} />,
                                  onClick: () => handleGenerateCertificate(trainee._id)
                                },
                                { divider: true },
                                {
                                  label: "Archive Trainee",
                                  icon: <Archive size={16} />,
                                  onClick: () => handleArchive(trainee._id)
                                },
                              ]
                            : [
                                {
                                  label: "Edit Trainee",
                                  icon: <Edit2 size={16} />,
                                  onClick: () => {
                                    setSelectedTrainee(trainee);
                                    setShowEditModal(true);
                                  }
                                },
                                {
                                  label: "Assign Mentor",
                                  icon: <UserCheck size={16} />,
                                  onClick: () => {
                                    setSelectedTrainee(trainee);
                                    setSelectedDepartment("All");
                                    setShowMentorModal(true);
                                  }
                                },
                                {
                                  label: "Update Progress",
                                  icon: <Award size={16} />,
                                  onClick: () => {
                                    setSelectedTrainee(trainee);
                                    setShowProgressModal(true);
                                  }
                                },
                                {
                                  label: "Change Status",
                                  icon: <MoreVertical size={16} />,
                                  onClick: () => {
                                    setSelectedTrainee(trainee);
                                    setShowStatusModal(true);
                                  }
                                },
                                { divider: true },
                                {
                                  label: "Archive Trainee",
                                  icon: <Archive size={16} />,
                                  onClick: () => handleArchive(trainee._id)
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
        {filteredTrainees.length === 0 ? (
          <EmptyState
            title="No trainees found"
            description="Add your first trainee to get started."
            icon={Users}
          />
        ) : (
          filteredTrainees.map((trainee) => (
            <div key={trainee._id} className="card-base p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600 font-semibold text-lg">
                    {trainee.name?.charAt(0)?.toUpperCase() || "T"}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{trainee.name || "N/A"}</h3>
                    <p className="text-xs text-gray-500">{trainee.traineeId || "N/A"}</p>
                  </div>
                </div>
                <StatusBadge status={trainee.status || "Active"} size="sm" />
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                <div>
                  <p className="text-xs text-gray-400">Email</p>
                  <p className="text-gray-700 truncate">{trainee.email || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Position</p>
                  <p className="text-gray-700">{trainee.position || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Mentor</p>
                  <p className="text-gray-700">{trainee.mentorName || "Not Assigned"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Progress</p>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all ${getProgressColor(trainee.progress || 0)}`}
                        style={{ width: `${trainee.progress || 0}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-gray-700">{trainee.progress || 0}%</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <SecondaryButton size="sm" className="flex-1" onClick={() => {
                  setSelectedTrainee(trainee);
                  setShowViewModal(true);
                }}>View</SecondaryButton>
                <DropdownMenu
                  trigger={
                    <SecondaryButton size="sm" className="flex-1">
                      More
                    </SecondaryButton>
                  }
                  position="right"
                  items={
                    trainee.status === "Archived" 
                      ? [
                          {
                            label: "Restore Trainee",
                            icon: <RotateCcw size={16} />,
                            onClick: () => handleRestore(trainee._id)
                          },
                          { divider: true },
                          {
                            label: "Delete Permanently",
                            icon: <Trash2 size={16} />,
                            onClick: () => handlePermanentDelete(trainee._id)
                          },
                        ]
                      : trainee.status === "Completed"
                      ? [
                          {
                            label: "Generate Completion Certificate",
                            icon: <FileText size={16} />,
                            onClick: () => handleGenerateCertificate(trainee._id)
                          },
                          { divider: true },
                          {
                            label: "Archive Trainee",
                            icon: <Archive size={16} />,
                            onClick: () => handleArchive(trainee._id)
                          },
                        ]
                      : [
                          {
                            label: "Assign Mentor",
                            icon: <UserCheck size={16} />,
                            onClick: () => {
                              setSelectedTrainee(trainee);
                              setSelectedDepartment("All");
                              setShowMentorModal(true);
                            }
                          },
                          {
                            label: "Update Progress",
                            icon: <Award size={16} />,
                            onClick: () => {
                              setSelectedTrainee(trainee);
                              setShowProgressModal(true);
                            }
                          },
                          {
                            label: "Change Status",
                            icon: <MoreVertical size={16} />,
                            onClick: () => {
                              setSelectedTrainee(trainee);
                              setShowStatusModal(true);
                            }
                          },
                          { divider: true },
                          {
                            label: "Archive Trainee",
                            icon: <Archive size={16} />,
                            onClick: () => handleArchive(trainee._id)
                          },
                        ]
                  }
                />
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Trainee Modal */}
      {showAddModal && (
        <AddTraineeModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            fetchTrainees();
            updateStats();
          }}
          employees={employees}
          departments={departments}
        />
      )}

      {/* View Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title={selectedTrainee?.name || "Trainee Details"}
        size="lg"
      >
        {selectedTrainee && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Trainee ID</p>
                <p className="text-sm text-gray-900 mt-1 font-mono">{selectedTrainee.traineeId}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Email</p>
                <p className="text-sm text-gray-900 mt-1">{selectedTrainee.email}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Phone</p>
                <p className="text-sm text-gray-900 mt-1">{selectedTrainee.phone || "N/A"}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Position</p>
                <p className="text-sm text-gray-900 mt-1">{selectedTrainee.position}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Department</p>
                <p className="text-sm text-gray-900 mt-1">{selectedTrainee.department || "N/A"}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Status</p>
                <p className="text-sm text-gray-900 mt-1">{selectedTrainee.status}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Start Date</p>
                <p className="text-sm text-gray-900 mt-1">
                  {selectedTrainee.startDate ? new Date(selectedTrainee.startDate).toLocaleDateString() : "N/A"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">End Date</p>
                <p className="text-sm text-gray-900 mt-1">
                  {selectedTrainee.endDate ? new Date(selectedTrainee.endDate).toLocaleDateString() : "N/A"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Training Period</p>
                <p className="text-sm text-gray-900 mt-1">{selectedTrainee.trainingPeriod} months</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Mentor</p>
                <p className="text-sm text-gray-900 mt-1">{selectedTrainee.mentorName || "Not Assigned"}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Progress</p>
                <p className="text-sm text-gray-900 mt-1">{selectedTrainee.progress || 0}%</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Completed Date</p>
                <p className="text-sm text-gray-900 mt-1">
                  {selectedTrainee.completedDate ? new Date(selectedTrainee.completedDate).toLocaleDateString() : "N/A"}
                </p>
              </div>
            </div>
            {selectedTrainee.skills && selectedTrainee.skills.length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase mb-2">Skills</p>
                <div className="flex flex-wrap gap-2">
                  {selectedTrainee.skills.map((skill, idx) => (
                    <span key={idx} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {selectedTrainee.notes && (
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase mb-2">Notes</p>
                <p className="text-sm text-gray-900">{selectedTrainee.notes}</p>
              </div>
            )}
            {selectedTrainee.temporaryPassword && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-xs font-medium text-yellow-800 uppercase mb-1">Temporary Password</p>
                <p className="text-sm text-yellow-900 font-mono">{selectedTrainee.temporaryPassword}</p>
                <p className="text-xs text-yellow-700 mt-1">Share this with the trainee for initial login</p>
              </div>
            )}
            
            {/* Audit Trail */}
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs font-medium text-gray-400 uppercase mb-3">Audit Trail</p>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-gray-500">Created By</p>
                  <p className="text-gray-900 font-medium">{selectedTrainee.createdBy?.name || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Created At</p>
                  <p className="text-gray-900">{selectedTrainee.createdAt ? new Date(selectedTrainee.createdAt).toLocaleString() : "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Updated By</p>
                  <p className="text-gray-900 font-medium">{selectedTrainee.updatedBy?.name || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Updated At</p>
                  <p className="text-gray-900">{selectedTrainee.updatedAt ? new Date(selectedTrainee.updatedAt).toLocaleString() : "N/A"}</p>
                </div>
                {selectedTrainee.archivedBy && (
                  <>
                    <div>
                      <p className="text-xs text-gray-500">Archived By</p>
                      <p className="text-gray-900 font-medium">{selectedTrainee.archivedBy?.name || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Archived At</p>
                      <p className="text-gray-900">{selectedTrainee.archivedAt ? new Date(selectedTrainee.archivedAt).toLocaleString() : "N/A"}</p>
                    </div>
                  </>
                )}
                {selectedTrainee.restoredBy && (
                  <>
                    <div>
                      <p className="text-xs text-gray-500">Restored By</p>
                      <p className="text-gray-900 font-medium">{selectedTrainee.restoredBy?.name || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Restored At</p>
                      <p className="text-gray-900">{selectedTrainee.restoredAt ? new Date(selectedTrainee.restoredAt).toLocaleString() : "N/A"}</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Assign Mentor Modal */}
      <Modal
        isOpen={showMentorModal}
        onClose={() => setShowMentorModal(false)}
        title="Assign Mentor"
        size="md"
      >
        {selectedTrainee && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Assign a mentor to <span className="font-semibold">{selectedTrainee.name}</span>
            </p>
            
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Filter by Department</label>
              <select
                className="employee-form"
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
              >
                <option value="All">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept._id} value={dept._id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Select Mentor</label>
              <select
                className="employee-form"
                onChange={(e) => handleAssignMentor(selectedTrainee._id, e.target.value)}
              >
                <option value="">Select a mentor...</option>
                {employees
                  .filter((emp) => 
                    selectedDepartment === "All" || 
                    emp.department?._id === selectedDepartment
                  )
                  .map((emp) => (
                    <option key={emp._id} value={emp._id}>
                      {emp.user?.name} - {emp.user?.position || "N/A"} ({emp.department?.name || "No Department"})
                    </option>
                  ))}
              </select>
            </div>
            
            {selectedDepartment !== "All" && (
              <p className="text-xs text-gray-500">
                Showing {employees.filter(emp => emp.department?._id === selectedDepartment).length} mentors in selected department
              </p>
            )}
          </div>
        )}
      </Modal>

      {/* Change Status Modal */}
      <Modal
        isOpen={showStatusModal}
        onClose={() => setShowStatusModal(false)}
        title="Change Trainee Status"
        size="md"
      >
        {selectedTrainee && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Change status for <span className="font-semibold">{selectedTrainee.name}</span>
            </p>
            <p className="text-xs text-gray-500">Current status: <StatusBadge status={selectedTrainee.status} /></p>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Select New Status</label>
              <select
                className="employee-form"
                onChange={(e) => handleUpdateStatus(selectedTrainee._id, e.target.value)}
              >
                <option value="">Select a status...</option>
                <option value="Active">Active</option>
                <option value="On Hold">On Hold</option>
                <option value="Completed">Completed</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700">
              <p><strong>Status Descriptions:</strong></p>
              <ul className="mt-1 space-y-1 list-disc list-inside">
                <li><strong>Active:</strong> Trainee is currently undergoing training</li>
                <li><strong>On Hold:</strong> Training has been temporarily paused</li>
                <li><strong>Completed:</strong> Training has been successfully completed</li>
                <li><strong>Archived:</strong> Record is archived but can be restored later</li>
              </ul>
            </div>
          </div>
        )}
      </Modal>

      {/* Update Progress Modal */}
      <Modal
        isOpen={showProgressModal}
        onClose={() => setShowProgressModal(false)}
        title="Update Trainee Progress"
        size="md"
      >
        {selectedTrainee && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Update progress for <span className="font-semibold">{selectedTrainee.name}</span>
            </p>
            <p className="text-xs text-gray-500">Current progress: {selectedTrainee.progress || 0}%</p>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">New Progress (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                className="employee-form"
                defaultValue={selectedTrainee.progress || 0}
                onChange={(e) => {
                  const value = Math.min(100, Math.max(0, parseInt(e.target.value) || 0));
                  e.target.value = value;
                }}
                onBlur={(e) => {
                  const value = Math.min(100, Math.max(0, parseInt(e.target.value) || 0));
                  handleUpdateProgress(selectedTrainee._id, value);
                }}
              />
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700">
              <p><strong>Progress Indicators:</strong></p>
              <ul className="mt-1 space-y-1 list-disc list-inside">
                <li><strong>0–25%:</strong> Early stage (Red)</li>
                <li><strong>26–50%:</strong> Mid stage (Orange)</li>
                <li><strong>51–75%:</strong> Advanced stage (Blue)</li>
                <li><strong>76–100%:</strong> Near completion (Green)</li>
              </ul>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManageTrainees;