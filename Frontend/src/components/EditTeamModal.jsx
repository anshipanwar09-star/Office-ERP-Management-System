import React, { useState, useEffect } from "react";
import { X, Search, Users, Building, Calendar, FolderKanban, Settings, Shield, AlertTriangle } from "lucide-react";
import Loader from "./Loader";
import config from "../config";
import Alert from "./Alert";

const EditTeamModal = ({ isOpen, onClose, team, onSuccess, employees, departments, projects }) => {
  const [teamData, setTeamData] = useState({
    name: "",
    description: "",
    department: "",
    teamLead: "",
    status: "Active",
    teamType: "Development",
    priority: "Medium",
    startDate: "",
    endDate: "",
  });
  const [selectedMemberIds, setSelectedMemberIds] = useState(new Set());
  const [selectedProjectIds, setSelectedProjectIds] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [projectSearchTerm, setProjectSearchTerm] = useState("");
  const [loader, setLoader] = useState(false);
  const [alert, setAlert] = useState({});
  const [validationErrors, setValidationErrors] = useState({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showCancelWarning, setShowCancelWarning] = useState(false);

  const safeEmployees = employees || [];
  const safeDepartments = departments || [];
  const safeProjects = projects || [];

  // Initialize form with team data when modal opens
  useEffect(() => {
    if (isOpen && team) {
      setTeamData({
        name: team.name || "",
        description: team.description || "",
        department: team.department?._id || "",
        teamLead: team.teamLead?._id || "",
        status: team.status || "Active",
        teamType: team.teamType || "Development",
        priority: team.priority || "Medium",
        startDate: team.startDate ? team.startDate.split('T')[0] : "",
        endDate: team.endDate ? team.endDate.split('T')[0] : "",
      });
      setSelectedMemberIds(new Set(team.members?.map(m => m._id) || []));
      setSelectedProjectIds(new Set(team.projects?.map(p => p._id) || []));
      setHasUnsavedChanges(false);
      setValidationErrors({});
      setAlert({});
    }
  }, [isOpen, team]);

  const filteredEmployees = safeEmployees.filter(
    (emp) =>
      !emp.isDeleted &&
      (emp.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
       emp.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
       emp.department?.name?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredProjects = safeProjects.filter(
    (proj) =>
      proj.name?.toLowerCase().includes(projectSearchTerm.toLowerCase())
  );

  const handleInputChange = (field, value) => {
    console.log("handleInputChange:", field, value);
    setTeamData((prev) => ({ ...prev, [field]: value }));
    setHasUnsavedChanges(true);
    if (validationErrors[field]) {
      setValidationErrors(prev => ({ ...prev, [field]: "" }));
    }
    
    // Auto-add team lead to members when changed
    if (field === "teamLead" && value) {
      console.log("Auto-adding team lead to members:", value);
      setSelectedMemberIds(prev => {
        const newSet = new Set(prev);
        newSet.add(value);
        console.log("Updated members:", Array.from(newSet));
        return newSet;
      });
    }
  };

  const handleMemberToggle = (employee) => {
    const newMembers = new Set(selectedMemberIds);
    if (newMembers.has(employee._id)) {
      newMembers.delete(employee._id);
    } else {
      newMembers.add(employee._id);
    }
    setSelectedMemberIds(newMembers);
    setHasUnsavedChanges(true);
  };

  const handleProjectToggle = (project) => {
    const newProjects = new Set(selectedProjectIds);
    if (newProjects.has(project._id)) {
      newProjects.delete(project._id);
    } else {
      newProjects.add(project._id);
    }
    setSelectedProjectIds(newProjects);
    setHasUnsavedChanges(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!teamData.name.trim()) errors.name = "Team name is required";
    if (!teamData.department) errors.department = "Department is required";
    if (!teamData.teamLead) errors.teamLead = "Team lead is required";
    if (selectedMemberIds.size === 0) errors.members = "At least one team member is required";
    if (teamData.description && teamData.description.length > 500) errors.description = "Description must be less than 500 characters";
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log("=== Edit Team Form Submission ===");
    console.log("Team ID:", team.teamId);
    console.log("Team data:", teamData);
    console.log("Selected members:", Array.from(selectedMemberIds));
    console.log("Selected projects:", Array.from(selectedProjectIds));
    
    if (!validateForm()) {
      console.log("Validation failed:", validationErrors);
      setAlert({ type: "error", message: "Please fix validation errors before submitting" });
      return;
    }

    setLoader(true);
    try {
      const payload = {
        name: teamData.name,
        description: teamData.description,
        department: teamData.department,
        teamLead: teamData.teamLead,
        members: Array.from(selectedMemberIds),
        projects: Array.from(selectedProjectIds),
        status: teamData.status,
        teamType: teamData.teamType,
        priority: teamData.priority,
        startDate: teamData.startDate || null,
        endDate: teamData.endDate || null,
      };

      console.log("Sending payload to backend:", payload);
      console.log("API URL:", `${config.BACKEND_URL}/api/teams/${team._id}`);

      const res = await fetch(`${config.BACKEND_URL}/api/teams/${team._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: JSON.stringify(payload),
      });

      console.log("Response status:", res.status);
      console.log("Response ok:", res.ok);

      const result = await res.json();
      console.log("Response data:", result);
      
      if (res.ok) {
        console.log("Team updated successfully:", result.team);
        setAlert({ type: "success", message: "Team updated successfully" });
        setHasUnsavedChanges(false);
        setTimeout(() => {
          onSuccess(result.team);
          onClose();
          setValidationErrors({});
        }, 1500);
      } else {
        console.error("Backend returned error:", result);
        setAlert({
          type: "error",
          message: result.message || "Failed to update team",
        });
      }
    } catch (error) {
      console.error("=== Edit Team Frontend Error ===");
      console.error("Error:", error);
      console.error("Error message:", error.message);
      setAlert({
        type: "error",
        message: error.message || "Failed to update team",
      });
    } finally {
      setLoader(false);
    }
  };

  const handleCancel = () => {
    if (hasUnsavedChanges) {
      setShowCancelWarning(true);
    } else {
      onClose();
    }
  };

  const confirmCancel = () => {
    setShowCancelWarning(false);
    onClose();
    setHasUnsavedChanges(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {loader && <Loader />}
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-indigo-600">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Edit Team</h2>
              <p className="text-blue-100 text-sm mt-1">Update team information, members, and assignments.</p>
            </div>
            <button
              onClick={handleCancel}
              className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <Alert alert={alert} setAlert={setAlert} />

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Read-only Section */}
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Shield size={16} className="text-gray-500" />
                Read-Only Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Team ID</label>
                  <div className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-mono text-gray-700">
                    {team.teamId || "N/A"}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Created Date</label>
                  <div className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700">
                    {team.createdAt ? new Date(team.createdAt).toLocaleDateString() : "N/A"}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Created By</label>
                  <div className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700">
                    {team.createdBy?.name || "N/A"}
                  </div>
                </div>
              </div>
            </div>

            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Settings size={20} className="text-blue-600" />
                Basic Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Team Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={teamData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder="Enter team name"
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                      validationErrors.name ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {validationErrors.name && <p className="text-xs text-red-500 mt-1">{validationErrors.name}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={teamData.department}
                    onChange={(e) => handleInputChange("department", e.target.value)}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white transition-colors ${
                      validationErrors.department ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select department</option>
                    {safeDepartments.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  {validationErrors.department && <p className="text-xs text-red-500 mt-1">{validationErrors.department}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Team Lead <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={teamData.teamLead}
                    onChange={(e) => {
                      handleInputChange("teamLead", e.target.value);
                      if (e.target.value && !selectedMemberIds.has(e.target.value)) {
                        setSelectedMemberIds(prev => new Set([...prev, e.target.value]));
                      }
                    }}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white transition-colors ${
                      validationErrors.teamLead ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select team lead</option>
                    {safeEmployees
                      .filter((e) => !e.isDeleted)
                      .map((e) => (
                        <option key={e._id} value={e._id}>
                          {e.user?.name}
                        </option>
                      ))}
                  </select>
                  {validationErrors.teamLead && <p className="text-xs text-red-500 mt-1">{validationErrors.teamLead}</p>}
                  <p className="text-xs text-gray-500 mt-1">Team lead will be automatically added as a member</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Team Type</label>
                  <select
                    value={teamData.teamType}
                    onChange={(e) => handleInputChange("teamType", e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white"
                  >
                    <option value="Development">Development</option>
                    <option value="QA">QA</option>
                    <option value="Design">Design</option>
                    <option value="HR">HR</option>
                    <option value="Finance">Finance</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Sales">Sales</option>
                    <option value="Support">Support</option>
                    <option value="Operations">Operations</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Team Description</label>
                <textarea
                  value={teamData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  placeholder="Describe the team's purpose and responsibilities..."
                  rows={3}
                  maxLength={500}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none transition-colors ${
                    validationErrors.description ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {validationErrors.description && <p className="text-xs text-red-500 mt-1">{validationErrors.description}</p>}
                <p className="text-xs text-gray-500 mt-1">{teamData.description.length}/500 characters</p>
              </div>
            </div>

            {/* Team Members */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Users size={20} className="text-blue-600" />
                Team Members <span className="text-sm font-normal text-gray-500">({selectedMemberIds.size}/25)</span>
              </h3>

              <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search employees by name, email, or department..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {selectedMemberIds.size > 0 && (
                <div className="flex flex-wrap gap-2 p-3 bg-blue-50 rounded-lg">
                  {safeEmployees
                    .filter((e) => selectedMemberIds.has(e._id))
                    .map((emp) => (
                      <div key={emp._id} className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-full text-sm border border-blue-200">
                        <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-medium">
                          {emp.user?.name?.charAt(0)?.toUpperCase() || "?"}
                        </div>
                        <span className="font-medium text-gray-700">{emp.user?.name}</span>
                        <button
                          onClick={() => handleMemberToggle(emp)}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                </div>
              )}

              <div className="space-y-2 max-h-60 overflow-y-auto">
                {filteredEmployees.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Users size={48} className="mx-auto mb-2 text-gray-300" />
                    <p>No employees found</p>
                  </div>
                ) : (
                  filteredEmployees.map((emp) => (
                    <div
                      key={emp._id}
                      className={`flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition-all ${
                        selectedMemberIds.has(emp._id)
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      onClick={() => handleMemberToggle(emp)}
                    >
                      <input
                        type="checkbox"
                        checked={selectedMemberIds.has(emp._id)}
                        onChange={() => handleMemberToggle(emp)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-medium">
                        {emp.user?.name?.charAt(0)?.toUpperCase() || "?"}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-gray-900">{emp.user?.name}</h4>
                            <p className="text-sm text-gray-500">{emp.user?.email}</p>
                          </div>
                          <div className="flex items-center gap-3 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <Building size={14} /> {emp.department?.name}
                            </span>
                            <span className="flex items-center gap-1">
                              <Shield size={14} /> {emp.position}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
              {validationErrors.members && <p className="text-xs text-red-500 mt-1">{validationErrors.members}</p>}
            </div>

            {/* Projects */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <FolderKanban size={20} className="text-blue-600" />
                Assigned Projects <span className="text-sm font-normal text-gray-500">({selectedProjectIds.length})</span>
              </h3>

              <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={projectSearchTerm}
                  onChange={(e) => setProjectSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {selectedProjectIds.size > 0 && (
                <div className="flex flex-wrap gap-2 p-3 bg-purple-50 rounded-lg">
                  {safeProjects
                    .filter((p) => selectedProjectIds.has(p._id))
                    .map((proj) => (
                      <div key={proj._id} className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-full text-sm border border-purple-200">
                        <span className="font-medium text-gray-700">{proj.name}</span>
                        <button
                          onClick={() => handleProjectToggle(proj)}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                </div>
              )}

              <div className="space-y-2 max-h-40 overflow-y-auto">
                {filteredProjects.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <FolderKanban size={48} className="mx-auto mb-2 text-gray-300" />
                    <p>No projects found</p>
                  </div>
                ) : (
                  filteredProjects.map((proj) => (
                    <div
                      key={proj._id}
                      className={`flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition-all ${
                        selectedProjectIds.has(proj._id)
                          ? "border-purple-500 bg-purple-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      onClick={() => handleProjectToggle(proj)}
                    >
                      <input
                        type="checkbox"
                        checked={selectedProjectIds.has(proj._id)}
                        onChange={() => handleProjectToggle(proj)}
                        className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{proj.name}</h4>
                        {proj.description && <p className="text-sm text-gray-500">{proj.description}</p>}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Settings */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Settings size={20} className="text-blue-600" />
                Team Settings
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={teamData.status}
                    onChange={(e) => handleInputChange("status", e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Completed">Completed</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                  <select
                    value={teamData.priority}
                    onChange={(e) => handleInputChange("priority", e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div className="flex items-end gap-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                    <input
                      type="date"
                      value={teamData.startDate}
                      onChange={(e) => handleInputChange("startDate", e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                    <input
                      type="date"
                      value={teamData.endDate}
                      onChange={(e) => handleInputChange("endDate", e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 flex justify-end gap-3 bg-gray-50">
          <button
            onClick={handleCancel}
            className="px-6 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loader}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {loader ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Cancel Warning Modal */}
      {showCancelWarning && (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center">
                <AlertTriangle size={24} className="text-yellow-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Unsaved Changes</h3>
            </div>
            <p className="text-gray-600 mb-6">
              You have unsaved changes. Are you sure you want to close without saving?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowCancelWarning(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
              >
                Keep Editing
              </button>
              <button
                onClick={confirmCancel}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Discard Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditTeamModal;