import React, { useState, useEffect } from "react";
import { X, Search, Clock, User, Building, ChevronDown, Calendar, Users, FolderKanban, Settings, Shield, TrendingUp } from "lucide-react";
import Loader from "./Loader";
import config from "../config";
import Alert from "./Alert";

const CreateTeamModal = ({ isOpen, onClose, onSuccess, employees, departments, projects }) => {
  const [step, setStep] = useState(1);
  const [selectedMemberIds, setSelectedMemberIds] = useState(new Set());
  const [selectedProjectIds, setSelectedProjectIds] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [projectSearchTerm, setProjectSearchTerm] = useState("");
  const [teamData, setTeamData] = useState({
    name: "",
    description: "",
    department: "",
    teamLead: "",
    status: "Active",
    priority: "Medium",
    startDate: "",
    endDate: "",
  });
  const [loader, setLoader] = useState(false);
  const [alert, setAlert] = useState({});
  const [validationErrors, setValidationErrors] = useState({});

  const safeEmployees = employees || [];
  const safeDepartments = departments || [];
  const safeProjects = projects || [];

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSelectedMemberIds(new Set());
      setSelectedProjectIds(new Set());
      setSearchTerm("");
      setProjectSearchTerm("");
      setTeamData({
        name: "",
        description: "",
        department: "",
        teamLead: "",
        status: "Active",
        priority: "Medium",
        startDate: "",
        endDate: "",
      });
      setValidationErrors({});
      setAlert({});
    }
  }, [isOpen]);

  const filteredEmployees = safeEmployees.filter(
    (emp) =>
      !emp.isDeleted &&
      (emp.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.department?.name?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredProjects = safeProjects.filter(
    (proj) =>
      proj.title?.toLowerCase().includes(projectSearchTerm.toLowerCase()) ||
      proj.name?.toLowerCase().includes(projectSearchTerm.toLowerCase())
  );

  const handleMemberToggle = (employee) => {
    const updated = new Set(selectedMemberIds);
    if (updated.has(employee._id)) {
      updated.delete(employee._id);
    } else {
      if (updated.size >= 25) {
        setAlert({ type: "error", message: "Maximum 25 members allowed per team" });
        return;
      }
      updated.add(employee._id);
    }
    setSelectedMemberIds(updated);
    setValidationErrors(prev => ({ ...prev, members: "" }));
  };

  const handleProjectToggle = (project) => {
    const updated = new Set(selectedProjectIds);
    if (updated.has(project._id)) {
      updated.delete(project._id);
    } else {
      updated.add(project._id);
    }
    setSelectedProjectIds(updated);
  };

  const handleInputChange = (field, value) => {
    setTeamData((prev) => ({ ...prev, [field]: value }));
    // Clear validation error when field is changed
    if (validationErrors[field]) {
      setValidationErrors(prev => ({ ...prev, [field]: "" }));
    }
    
    // Auto-add team lead to members when selected
    if (field === "teamLead" && value) {
      setSelectedMemberIds(prev => new Set([...prev, value]));
    }
  };

  const validateStep1 = () => {
    const errors = {};
    if (!teamData.name.trim()) errors.name = "Team name is required";
    if (!teamData.department) errors.department = "Department is required";
    if (!teamData.teamLead) errors.teamLead = "Team lead is required";
    if (teamData.description && teamData.description.length > 500) {
      errors.description = "Description must be less than 500 characters";
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = () => {
    const errors = {};
    // Members are optional now - team lead will be auto-added on backend
    // But still enforce max limit if members are selected
    if (selectedMemberIds.size > 25) errors.members = "Maximum 25 members allowed";
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep3 = () => {
    setValidationErrors({});
    return true; // Projects are optional
  };

  const validateStep4 = () => {
    const errors = {};
    if (!teamData.status) errors.status = "Status is required";
    if (!teamData.teamType) errors.teamType = "Team type is required";
    if (!teamData.priority) errors.priority = "Priority is required";
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep5 = () => {
    const errors = {};
    if (teamData.startDate && teamData.endDate && new Date(teamData.startDate) > new Date(teamData.endDate)) {
      errors.dates = "End date must be after start date";
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    let isValid = false;
    if (step === 1) isValid = validateStep1();
    else if (step === 2) isValid = validateStep2();
    else if (step === 3) isValid = validateStep3();
    else if (step === 4) isValid = validateStep4();
    else if (step === 5) isValid = validateStep5();

    if (isValid) {
      if (step < 5) setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log("=== Create Team Form Submission ===");
    console.log("Step:", step);
    console.log("Team data:", teamData);
    console.log("Selected members:", Array.from(selectedMemberIds));
    console.log("Selected projects:", Array.from(selectedProjectIds));
    
    // Final validation - don't require members in step 2
    const isValid = validateStep1() && validateStep4() && validateStep5();
    if (!isValid) {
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
        members: Array.from(selectedMemberIds), // Can be empty array
        projects: Array.from(selectedProjectIds),
        status: teamData.status,
        teamType: teamData.teamType,
        priority: teamData.priority,
        startDate: teamData.startDate || null,
        endDate: teamData.endDate || null,
      };

      console.log("Sending payload to backend:", payload);
      console.log("API URL:", `${config.BACKEND_URL}/api/teams`);

      const res = await fetch(`${config.BACKEND_URL}/api/teams`, {
        method: "POST",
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
        console.log("Team created successfully:", result.team);
        setAlert({ type: "success", message: "Team created successfully" });
        setTimeout(() => {
          onSuccess(result.team);
          onClose();
          // Reset form
          setStep(1);
          setSelectedMemberIds(new Set());
          setSelectedProjectIds(new Set());
          setTeamData({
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
          setValidationErrors({});
        }, 1500);
      } else {
        console.error("Backend returned error:", result);
        setAlert({
          type: "error",
          message: result.message || "Failed to create team",
        });
      }
    } catch (error) {
      console.error("=== Create Team Frontend Error ===");
      console.error("Error:", error);
      console.error("Error message:", error.message);
      setAlert({
        type: "error",
        message: error.message || "Failed to create team",
      });
    } finally {
      setLoader(false);
    }
  };

  const handleReset = () => {
    setStep(1);
    setSelectedMemberIds(new Set());
    setSelectedProjectIds(new Set());
    setTeamData({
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
    setValidationErrors({});
    setAlert({});
  };

  const getSummaryData = () => {
    const dept = safeDepartments.find(d => d._id === teamData.department);
    const lead = safeEmployees.find(e => e._id === teamData.teamLead);
    const members = safeEmployees.filter(e => selectedMemberIds.has(e._id));
    const teamProjects = safeProjects.filter(p => selectedProjectIds.has(p._id));

    return {
      teamName: teamData.name || "Not specified",
      department: dept?.name || "Not selected",
      teamLead: lead?.user?.name || "Not selected",
      memberCount: members.length,
      projectCount: teamProjects.length,
      status: teamData.status,
      teamType: teamData.teamType,
      priority: teamData.priority,
    };
  };

  const summary = getSummaryData();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-6xl mx-4 rounded-xl shadow-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {loader && <Loader />}
        <Alert alert={alert} setAlert={setAlert} />
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Create New Team</h2>
            <p className="text-sm text-gray-500 mt-1">Create a team and assign members for better project collaboration</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Progress Steps */}
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
          <div className="flex items-center justify-between">
            {[1, 2, 3, 4, 5].map((stepNum) => (
              <div key={stepNum} className="flex items-center">
                <button
                  onClick={() => {
                    // Allow going back to any previous step (no validation needed)
                    // Allow going to next step only (will trigger validation)
                    if (stepNum < step) {
                      setStep(stepNum);
                    } else if (stepNum === step + 1) {
                      handleNext();
                    }
                  }}
                  disabled={stepNum > step + 1}
                  className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium transition-all ${
                    step >= stepNum 
                      ? 'bg-blue-600 text-white hover:bg-blue-700' 
                      : 'bg-gray-200 text-gray-500'
                  } ${stepNum > step + 1 ? 'cursor-not-allowed opacity-50' : ''}`}
                  title={stepNum === 1 ? 'Basic Info' : stepNum === 2 ? 'Members' : stepNum === 3 ? 'Projects' : stepNum === 4 ? 'Settings' : 'Dates'}
                >
                  {step > stepNum ? '✓' : stepNum}
                </button>
                {stepNum < 5 && (
                  <div className={`w-16 h-1 mx-2 rounded-full transition-colors ${
                    step > stepNum ? 'bg-blue-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs text-gray-500">
            <span>Basic Info</span>
            <span>Members</span>
            <span>Projects</span>
            <span>Settings</span>
            <span>Dates</span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Form */}
              <div className="lg:col-span-2 space-y-6">
                {step === 1 && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <User size={20} className="text-blue-600" />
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
                          Team ID
                        </label>
                        <div className="w-full px-4 py-2.5 bg-gray-100 border border-gray-200 rounded-lg text-gray-600 font-mono text-sm">
                          Auto-generated by backend
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Format: TEAM-{safeDepartments.find(d => d._id === teamData.department)?.name?.substring(0, 3).toUpperCase() || 'GEN'}-XXX</p>
                      </div>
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
                          // Auto-add team lead to members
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
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Team Description
                      </label>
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
                      <div className="flex justify-between mt-1">
                        {validationErrors.description && <p className="text-xs text-red-500">{validationErrors.description}</p>}
                        <p className="text-xs text-gray-500">{teamData.description.length}/500 characters</p>
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <Users size={20} className="text-blue-600" />
                      Team Members <span className="text-sm font-normal text-gray-500">(Optional)</span>
                    </h3>
                    <p className="text-sm text-gray-600">
                      Select additional team members. The team lead will be automatically added as a member.
                    </p>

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

                    <div className="space-y-2 max-h-80 overflow-y-auto">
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
                )}

                {step === 3 && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <FolderKanban size={20} className="text-blue-600" />
                      Projects <span className="text-sm font-normal text-gray-500">(Optional)</span>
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
                              <FolderKanban size={14} className="text-purple-600" />
                              <span className="font-medium text-gray-700">{proj.title || proj.name}</span>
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

                    <div className="space-y-2 max-h-80 overflow-y-auto">
                      {safeProjects.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <FolderKanban size={48} className="mx-auto mb-2 text-gray-300" />
                          <p>No projects available</p>
                        </div>
                      ) : (
                        safeProjects.map((proj) => (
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
                              <h4 className="font-medium text-gray-900">{proj.title || proj.name}</h4>
                              <p className="text-sm text-gray-500">{proj.description || "No description"}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <Settings size={20} className="text-blue-600" />
                      Team Settings
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Status <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={teamData.status}
                          onChange={(e) => handleInputChange("status", e.target.value)}
                          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white transition-colors ${
                            validationErrors.status ? 'border-red-500' : 'border-gray-300'
                          }`}
                        >
                          <option value="Active">Active</option>
                          <option value="On Hold">On Hold</option>
                          <option value="Completed">Completed</option>
                          <option value="Archived">Archived</option>
                        </select>
                        {validationErrors.status && <p className="text-xs text-red-500 mt-1">{validationErrors.status}</p>}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Team Type <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={teamData.teamType}
                          onChange={(e) => handleInputChange("teamType", e.target.value)}
                          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white transition-colors ${
                            validationErrors.teamType ? 'border-red-500' : 'border-gray-300'
                          }`}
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
                        {validationErrors.teamType && <p className="text-xs text-red-500 mt-1">{validationErrors.teamType}</p>}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Priority <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={teamData.priority}
                          onChange={(e) => handleInputChange("priority", e.target.value)}
                          className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white transition-colors ${
                            validationErrors.priority ? 'border-red-500' : 'border-gray-300'
                          }`}
                        >
                          <option value="High">High</option>
                          <option value="Medium">Medium</option>
                          <option value="Low">Low</option>
                        </select>
                        {validationErrors.priority && <p className="text-xs text-red-500 mt-1">{validationErrors.priority}</p>}
                      </div>
                    </div>
                  </div>
                )}

                {step === 5 && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <Calendar size={20} className="text-blue-600" />
                      Dates
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Start Date
                        </label>
                        <input
                          type="date"
                          value={teamData.startDate}
                          onChange={(e) => handleInputChange("startDate", e.target.value)}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          End Date
                        </label>
                        <input
                          type="date"
                          value={teamData.endDate}
                          onChange={(e) => handleInputChange("endDate", e.target.value)}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>
                    {validationErrors.dates && <p className="text-xs text-red-500 mt-1">{validationErrors.dates}</p>}
                  </div>
                )}
              </div>

              {/* Summary Card */}
              <div className="lg:col-span-1">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 sticky top-0">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <TrendingUp size={20} className="text-blue-600" />
                    Live Preview
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase mb-1">Team Name</p>
                      <p className="text-sm font-medium text-gray-900">{summary.teamName}</p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500 uppercase mb-1">Department</p>
                      <p className="text-sm font-medium text-gray-900">{summary.department}</p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500 uppercase mb-1">Team Lead</p>
                      <p className="text-sm font-medium text-gray-900">{summary.teamLead}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white rounded-lg p-3 border border-blue-100">
                        <p className="text-xs text-gray-500 uppercase mb-1">Members</p>
                        <p className="text-xl font-bold text-blue-600">{summary.memberCount}</p>
                      </div>
                      <div className="bg-white rounded-lg p-3 border border-blue-100">
                        <p className="text-xs text-gray-500 uppercase mb-1">Projects</p>
                        <p className="text-xl font-bold text-purple-600">{summary.projectCount}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500 uppercase mb-1">Status</p>
                        <span className="inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full bg-emerald-50 text-emerald-700">
                          {summary.status}
                        </span>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase mb-1">Type</p>
                        <p className="text-sm font-medium text-gray-900">{summary.teamType}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500 uppercase mb-1">Priority</p>
                      <span className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full ${
                        summary.priority === 'High' ? 'bg-red-50 text-red-700' :
                        summary.priority === 'Medium' ? 'bg-amber-50 text-amber-700' :
                        'bg-green-50 text-green-700'
                      }`}>
                        {summary.priority}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 flex justify-between items-center bg-gray-50">
          <div className="flex gap-3">
            {step > 1 && (
              <button
                onClick={handleBack}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors flex items-center gap-2"
              >
                <ChevronDown size={16} className="rotate-90" />
                Back
              </button>
            )}
            <button
              onClick={handleReset}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Reset
            </button>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            {step < 5 ? (
              <button
                onClick={handleNext}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                Next
                <ChevronDown size={16} className="rotate-270" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loader}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                {loader ? 'Creating...' : 'Create Team'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateTeamModal;
