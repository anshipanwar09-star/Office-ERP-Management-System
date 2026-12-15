import React, { useEffect, useState } from "react";
import {
  X,
  Plus,
  Calendar,
  ChevronDown,
  Upload,
  ShieldCheck,
  Users,
  Building2,
} from "lucide-react";
import Loader from "./Loader";
import config from "../config";
import Alert from "./Alert";

const getId = (value) => value?._id || value || "";
const toDateInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

const makeInitialFormData = (task) => ({
  title: task?.title || "",
  description: task?.description || "",
  priority: task?.priority || "",
  deadline: toDateInput(task?.deadline),
  dueDate: toDateInput(task?.dueDate || task?.deadline),
  tags: task?.tags || [],
  team: getId(task?.team),
  attachments: (task?.attachments || []).map((attachment) => {
    const path = typeof attachment === "string" ? attachment : attachment.filePath || attachment.url || "";
    return {
      name: typeof attachment === "string" ? attachment.split(/[\\/]/).pop() : attachment.name || "Attachment",
      size: typeof attachment === "string" ? 0 : attachment.size || 0,
      existingPath: path,
    };
  }),
  instructions: task?.instructions || "",
  department: getId(task?.department),
  assignedTo: (task?.assignedTo || []).map(getId),
  reviewer: getId(task?.reviewer),
  approvalRequired: task?.approvalRequired || false,
  estimatedHours: task?.estimatedHours ?? "",
  category: task?.category || "",
  checklist: (task?.checklist || []).map((item) => ({ title: item.title, completed: !!item.completed })),
});

const TaskCreationForm = ({ onClose, onSuccess, task = null }) => {
  const [activeTab, setActiveTab] = useState("Details");
  const [formData, setFormData] = useState(() => makeInitialFormData(task));
  const [newTag, setNewTag] = useState("");
  const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);
  const [showTeamsDropdown, setShowTeamsDropdown] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(task?.team && typeof task.team === "object" ? task.team : null);
  const [newChecklistItem, setNewChecklistItem] = useState("");

  const priorities = ["low", "medium", "high", "critical"];
  const tabs = ["Details", "Assignment", "Attachments", "Checklist"];

  const [teams, setTeams] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [isSelected, setIsSelected] = useState(getId(task?.team) || null);
  const [loader, setLoader] = useState(false);
  const [alert, setAlert] = useState({});

  const fetchTeams = async () => {
    try {
      const res = await fetch(`${config.BACKEND_URL}/api/teams`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      setTeams(data.teams);
    } catch (error) {
      console.error("Failed to fetch teams", error);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await fetch(`${config.BACKEND_URL}/api/departments`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      setDepartments(data.departments || []);
    } catch (error) {
      console.error("Failed to fetch departments", error);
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
    } catch (error) {
      console.error("Failed to fetch employees", error);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()],
      }));
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const removeAttachment = (index) => {
    setFormData((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index),
    }));
  };

  const addChecklistItem = () => {
    if (newChecklistItem.trim()) {
      setFormData((prev) => ({
        ...prev,
        checklist: [...prev.checklist, { title: newChecklistItem.trim(), completed: false }],
      }));
      setNewChecklistItem("");
    }
  };

  const removeChecklistItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      checklist: prev.checklist.filter((_, i) => i !== index),
    }));
  };

  const toggleChecklistItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item, i) =>
        i === index ? { ...item, completed: !item.completed } : item
      ),
    }));
  };

  const handleFileUpload = (event) => {
    const files = Array.from(event.target.files);
    const newAttachments = files.map((file) => ({
      name: file.name,
      size: file.size,
      type: file.type,
      file: file,
    }));

    setFormData((prev) => ({
      ...prev,
      attachments: [...prev.attachments, ...newAttachments],
    }));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleSubmit = async () => {
    if (!formData.title) {
      setAlert({
        type: "error",
        message: "Please Enter a title ",
      });
      return;
    }
    if (!formData.team) {
      setAlert({
        type: "error",
        message: "Please Select a team in assignment tab first ",
      });
      return;
    }
    try {
      setLoader(true);
      
      // Prepare the data in the format expected by the backend
      const taskData = {
        title: formData.title,
        description: formData.description,
        instructions: formData.instructions,
        priority: formData.priority?.toLowerCase(),
        deadline: formData.deadline || null,
        dueDate: formData.dueDate || null,
        tags: formData.tags,
        team: formData.team,
        department: formData.department || null,
        assignedTo: formData.assignedTo,
        reviewer: formData.reviewer || null,
        approvalRequired: formData.approvalRequired,
        estimatedHours: formData.estimatedHours || undefined,
        category: formData.category,
        checklist: formData.checklist,
        ...(task ? { attachments: formData.attachments.map((attachment) => attachment.existingPath).filter(Boolean) } : {}),
      };

      const res = await fetch(
        task ? `${config.BACKEND_URL}/api/tasks/${task._id}` : `${config.BACKEND_URL}/api/tasks/add`,
        {
          method: task ? "PUT" : "POST",
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
            "Content-Type": "application/json",
          },
          body: JSON.stringify(taskData),
        }
      );
      const data = await res.json();

      if (res.ok) {
        onSuccess(data.task || data);
        onClose();
      } else {
        setAlert({
          type: "error",
          message: data.message,
        });
      }
    } catch (error) {
      setAlert({
        type: "error",
        message: error.message,
      });
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    fetchTeams();
    fetchDepartments();
    fetchEmployees();
  }, []);

  const handleNextTab = () => {
    if (activeTab === "Details") {
      setActiveTab("Assignment");
    } else if (activeTab === "Assignment") {
      setActiveTab("Attachments");
    } else if (activeTab === "Attachments") {
      setActiveTab("Checklist");
    }
  };

  return (
    <div className="fixed inset-0 backdrop-blur-sm bg-black/10 flex items-center justify-center z-50">
      {loader && <Loader />}
      <div className="bg-white rounded-lg w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <Alert alert={alert} setAlert={setAlert} />
        {/* Modal Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {task ? "Edit Task" : "Create New Task"}
            </h2>
            <p className="text-gray-600 text-sm mt-1">
              {task ? "Update task details and assignments" : "Create a new task and assign it to team members"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="cursor-pointer text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`cursor-pointer  px-6 py-3 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Form Content */}
        <div className="p-6">
          {activeTab === "Details" && (
            <div className="space-y-6">
              {/* Task Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Task Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  placeholder="Enter task title..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    handleInputChange("description", e.target.value)
                  }
                  placeholder="Enter task description..."
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Priority and Due Date */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Priority */}
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setShowPriorityDropdown(!showPriorityDropdown)
                    }
                    className="cursor-pointer w-full px-3 py-2 border border-gray-300 rounded-md text-left flex justify-between items-center focus:ring-2 focus:ring-blue-500"
                  >
                    <span
                      className={
                        formData.priority ? "text-gray-900" : "text-gray-500"
                      }
                    >
                      {formData.priority ? formData.priority.charAt(0).toUpperCase() + formData.priority.slice(1) : "Select priority"}
                    </span>
                    <ChevronDown size={16} />
                  </button>
                  {showPriorityDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg z-10">
                      {priorities.map((priority) => (
                        <button
                          key={priority}
                          type="button"
                          onClick={() => {
                            handleInputChange("priority", priority);
                            setShowPriorityDropdown(false);
                          }}
                          className="cursor-pointer w-full px-3 py-2 text-left hover:bg-gray-50 capitalize"
                        >
                          {priority}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Due Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Due Date
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={formData.dueDate || formData.deadline}
                      onChange={(e) => {
                        handleInputChange("dueDate", e.target.value);
                        handleInputChange("deadline", e.target.value);
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Category and Estimated Hours */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => handleInputChange("category", e.target.value)}
                    placeholder="e.g., Development, Marketing, HR"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Estimated Hours */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estimated Hours
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={formData.estimatedHours}
                    onChange={(e) => handleInputChange("estimatedHours", e.target.value)}
                    placeholder="e.g., 8"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tags
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm flex items-center gap-1"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="cursor-pointer text-blue-600 hover:text-blue-800"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyPress={(e) =>
                      e.key === "Enter" && (e.preventDefault(), addTag())
                    }
                    placeholder="Add tag..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="cursor-pointer bg-gray-800 hover:bg-gray-900 text-white px-3 py-2 rounded-md"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "Assignment" && (
            <div className="space-y-6">
              {/* Assign to Teams */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Assign to Teams
                </label>
                <p className="text-sm text-gray-500 mb-4">
                  Select teams to assign this task to
                </p>

                {/* Selected Teams */}
                {formData.team && (
                  <div className="mb-4">
                    <h4 className="uppercase text-xl font-medium text-gray-700 mb-2">
                      Selected Team{" "}
                      <span className="text-purple-600 underline">
                        {selectedTeam?.name}
                      </span>
                    </h4>
                  </div>
                )}

                {/* Teams Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowTeamsDropdown(!showTeamsDropdown)}
                    className="cursor-pointer w-full px-3 py-2 border border-gray-300 rounded-md text-left flex justify-between items-center focus:ring-2 focus:ring-blue-500"
                  >
                    <span className="text-gray-700">
                      Select teams to assign
                    </span>
                    <ChevronDown size={16} />
                  </button>

                  {showTeamsDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg z-10 max-h-60 overflow-y-auto">
                      {teams.map((team, idx) => {
                        return (
                          <button
                            key={team._id + idx}
                            type="button"
                            onClick={() => {
                              setSelectedTeam(team);
                              setIsSelected(team._id);
                              setShowTeamsDropdown(false);
                              setFormData((prev) => ({
                                ...prev,
                                team: team._id,
                              }));
                            }}
                            className={`cursor-pointer w-full px-3 py-3 text-left hover:bg-gray-50 flex items-center justify-between ${
                              isSelected === team._id ? "bg-blue-50" : ""
                            }`}
                          >
                            <div className="flex justify-between ml-2 items-center gap-1">
                              <div className="text-xl uppercase font-bold text-gray-900">
                                {team.name}
                              </div>

                              {/* DEPARTMENT */}
                              <div className="flex items-center gap-1 text-sm text-purple-600 font-semibold uppercase">
                                <Building2 className="w-4 h-4" />
                                {team.department?.name || "N/A"}
                              </div>

                              {/* MEMBERS COUNT */}
                              <div className="flex items-center gap-1 text-xs text-gray-600">
                                <Users className="w-4 h-4" />
                                {team.members?.length || 0} Member
                                {team.members?.length !== 1 ? "s" : ""}
                              </div>

                              {/* ACTIVE STATUS */}
                              <div className="flex items-center gap-1 text-xs font-medium">
                                <ShieldCheck
                                  className={`w-4 h-4 ${
                                    team.active
                                      ? "text-green-600"
                                      : "text-gray-400"
                                  }`}
                                />
                                <span
                                  className={
                                    team.active
                                      ? "text-green-600"
                                      : "text-gray-400"
                                  }
                                >
                                  {team.active ? "Active" : "Inactive"}
                                </span>
                              </div>
                            </div>{" "}
                            {isSelected == team._id && (
                              <div className="w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center">
                                <div className="w-2 h-2 bg-white rounded-full"></div>
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Department */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Department
                </label>
                <select
                  value={formData.department}
                  onChange={(e) => handleInputChange("department", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Department</option>
                  {departments.map((dept) => (
                    <option key={dept._id} value={dept._id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Individual Employee Assignment */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Assign to Individual Employees (Optional)
                </label>
                <p className="text-sm text-gray-500 mb-4">
                  Select specific employees to assign this task to
                </p>
                <div className="max-h-40 overflow-y-auto border border-gray-300 rounded-md p-2">
                  {employees.map((employee) => (
                    <label key={employee._id} className="flex items-center gap-2 p-2 hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.assignedTo.includes(employee._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData((prev) => ({
                              ...prev,
                              assignedTo: [...prev.assignedTo, employee._id],
                            }));
                          } else {
                            setFormData((prev) => ({
                              ...prev,
                              assignedTo: prev.assignedTo.filter((id) => id !== employee._id),
                            }));
                          }
                        }}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">
                        {employee.user?.name || employee.name || employee.user?.email || employee.email}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Reviewer */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reviewer (Optional)
                </label>
                <select
                  value={formData.reviewer}
                  onChange={(e) => handleInputChange("reviewer", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Reviewer</option>
                  {employees.filter(emp => ["Manager", "Admin"].includes(emp.user?.position || emp.position)).map((employee) => (
                    <option key={employee._id} value={employee._id}>
                      {employee.user?.name || employee.name || employee.user?.email || employee.email}
                    </option>
                  ))}
                </select>
              </div>

              {/* Approval Required */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="approvalRequired"
                  checked={formData.approvalRequired}
                  onChange={(e) => handleInputChange("approvalRequired", e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="approvalRequired" className="text-sm text-gray-700">
                  Requires approval before completion
                </label>
              </div>

              {/* Task Instructions */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Task Instructions
                </label>
                <textarea
                  value={formData.instructions || ""}
                  onChange={(e) =>
                    handleInputChange("instructions", e.target.value)
                  }
                  placeholder="Provide specific instructions for the assigned teams..."
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
            </div>
          )}

          {activeTab === "Attachments" && (
            <div className="space-y-6">
              {/* File Upload Area */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Attachments
                </label>
                <p className="text-sm text-gray-500 mb-4">
                  Upload files, documents, or images related to this task
                </p>

                {/* Upload Zone */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                  <input
                    type="file"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                    accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.zip,.rar"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                        <Plus size={24} className="text-gray-400" />
                      </div>
                      <p className="text-sm text-gray-600 mb-1">
                        <span className="font-medium text-blue-600">
                          Click to upload
                        </span>{" "}
                        or drag and drop
                      </p>
                      <p className="text-xs text-gray-500">
                        PDF, DOC, TXT, Images, ZIP (max 10MB each)
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Uploaded Files */}
              {formData.attachments.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-3">
                    Uploaded Files ({formData.attachments.length})
                  </h4>
                  <div className="space-y-2">
                    {formData.attachments.map((attachment, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
                            <span className="text-xs text-blue-600 font-medium">
                              {attachment.name.split(".").pop().toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {attachment.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {formatFileSize(attachment.size)}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAttachment(index)}
                          className="cursor-pointer text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upload Guidelines */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="text-sm font-medium text-blue-900 mb-2">
                  Upload Guidelines
                </h4>
                <ul className="text-xs text-blue-800 space-y-1">
                  <li>• Maximum file size: 10MB per file</li>
                  <li>
                    • Supported formats: PDF, DOC, DOCX, TXT, JPG, PNG, GIF,
                    ZIP, RAR
                  </li>
                  <li>• You can upload multiple files at once</li>
                  <li>
                    • Files will be accessible to all assigned team members
                  </li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === "Checklist" && (
            <div className="space-y-6">
              {/* Checklist */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Task Checklist
                </label>
                <p className="text-sm text-gray-500 mb-4">
                  Add checklist items to track task completion
                </p>

                {/* Add Checklist Item */}
                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    value={newChecklistItem}
                    onChange={(e) => setNewChecklistItem(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addChecklistItem())}
                    placeholder="Add checklist item..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={addChecklistItem}
                    className="cursor-pointer bg-gray-800 hover:bg-gray-900 text-white px-3 py-2 rounded-md"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                {/* Checklist Items */}
                {formData.checklist.length > 0 && (
                  <div className="space-y-2">
                    {formData.checklist.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border"
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={item.completed}
                            onChange={() => toggleChecklistItem(index)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className={`text-sm ${item.completed ? "line-through text-gray-500" : "text-gray-900"}`}>
                            {item.title}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeChecklistItem(index)}
                          className="cursor-pointer text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Checklist Info */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <h4 className="text-sm font-medium text-amber-900 mb-2">
                  Checklist Tips
                </h4>
                <ul className="text-xs text-amber-800 space-y-1">
                  <li>• Break down complex tasks into smaller items</li>
                  <li>• Check off items as they are completed</li>
                  <li>• Progress will be automatically calculated based on checklist completion</li>
                </ul>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 mt-8 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            {activeTab === "Checklist" ? (
              <button
                type="button"
                onClick={handleSubmit}
                className="cursor-pointer px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
              >
                {task ? "Update Task" : "Create Task"}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  handleNextTab();
                }}
                className="cursor-pointer px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
              >
                Next
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCreationForm;
