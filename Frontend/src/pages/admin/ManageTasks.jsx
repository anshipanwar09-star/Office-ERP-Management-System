import React, { useState, useEffect } from "react";
import TaskCreationForm from "../../components/TaskCreationForm";
import {
  Search,
  Filter,
  Download,
  Plus,
  Calendar,
  MessageSquare,
  Paperclip,
  MoreHorizontal,
  Users,
  CheckCircle2,
  Clock,
  AlertCircle,
  AlertTriangle,
  PauseCircle,
  ListChecks,
  Activity,
  Flag,
  Edit3,
  Trash2,
} from "lucide-react";
import config from "../../config";
import PageHeader from "../../components/ui/PageHeader";
import SectionCard from "../../components/ui/SectionCard";
import {
  PrimaryButton,
  SecondaryButton,
  IconButton,
} from "../../components/ui/PrimaryButton";
import StatusBadge from "../../components/ui/StatusBadge";
import StatsCard from "../../components/ui/StatsCard";
import {
  TableContainer,
  TableHead,
  TableHeaderCell,
  TableBody,
  TableRow,
  TableCell,
} from "../../components/ui/TableContainer";
import EmptyState from "../../components/ui/EmptyState";
import Loader from "../../components/Loader";
import Alert from "../../components/Alert";

// Backend stores status/priority as lowercase enums (schema-level `lowercase: true`).
// Keep one canonical map so display labels, StatusBadge colors, and filter values
// never drift out of sync with the API contract again.
const STATUS_LABELS = {
  draft: "Draft",
  assigned: "Assigned",
  accepted: "Accepted",
  "in progress": "In Progress",
  "under review": "Under Review",
  completed: "Completed",
  "on hold": "On Hold",
  cancelled: "Cancelled",
  "revision required": "Revision Required",
  overdue: "Overdue",
  pending: "Pending",
};
const PRIORITY_LABELS = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};
const formatStatus = (status) => STATUS_LABELS[status] || status || "Pending";
const formatPriority = (priority) => PRIORITY_LABELS[priority] || priority || "Medium";

const priorityBadgeClass = (priority) => {
  switch (priority) {
    case "critical":
    case "high":
      return "bg-red-50 text-red-700";
    case "medium":
      return "bg-amber-50 text-amber-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

const ManageTasks = () => {
  const [activeView, setActiveView] = useState("List View");
  const [selectedTasks, setSelectedTasks] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [priorityFilter, setPriorityFilter] = useState("All Priority");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTaskId, setDeletingTaskId] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [loader, setLoader] = useState(false);
  const [alert, setAlert] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  const fetchTasks = async () => {
    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/tasks`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      if (res.ok) {
        setTasks(data.tasks || []);
      } else {
        setAlert({ type: "error", message: data.message || "Failed to load tasks" });
      }
    } catch (err) {
      console.error("Error fetching tasks", err);
      setAlert({ type: "error", message: "Unable to reach the server. Please try again." });
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const openCreateTask = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const openEditTask = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const closeTaskForm = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleTaskSaved = () => {
    closeTaskForm();
    fetchTasks();
    setAlert({
      type: "success",
      message: `Task ${editingTask ? "updated" : "created"} successfully.`,
    });
  };

  const handleDeleteTask = async (task) => {
    const taskName = task.title || task.taskId || "this task";
    if (!window.confirm(`Delete “${taskName}”? This permanently removes the task.`)) return;

    try {
      setDeletingTaskId(task._id);
      const res = await fetch(`${config.BACKEND_URL}/api/tasks/${task._id}`, {
        method: "DELETE",
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete task");

      await fetchTasks();
      setAlert({ type: "success", message: data.message || "Task deleted successfully." });
    } catch (error) {
      setAlert({ type: "error", message: error.message || "Failed to delete task." });
    } finally {
      setDeletingTaskId(null);
    }
  };

  useEffect(() => {
    let filtered = tasks;

    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (task) =>
          task.title?.toLowerCase().includes(query) ||
          task.taskId?.toLowerCase().includes(query) ||
          task._id?.toLowerCase().includes(query) ||
          task.team?.name?.toLowerCase().includes(query)
      );
    }

    if (statusFilter !== "All Status") {
      filtered = filtered.filter((task) => task.status === statusFilter);
    }

    if (priorityFilter !== "All Priority") {
      filtered = filtered.filter((task) => task.priority === priorityFilter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];
      
      if (sortBy === "createdAt" || sortBy === "dueDate" || sortBy === "deadline") {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }
      
      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredTasks(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  }, [searchQuery, statusFilter, priorityFilter, tasks, sortBy, sortOrder]);

  const resetFilters = () => {
    setSearchQuery("");
    setStatusFilter("All Status");
    setPriorityFilter("All Priority");
    setSortBy("createdAt");
    setSortOrder("desc");
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentTasks = filteredTasks.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredTasks.length / itemsPerPage);

  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter((t) => t.status === "pending").length;
  const inProgressTasks = tasks.filter((t) => t.status === "in progress").length;
  const onHoldTasks = tasks.filter((t) => t.status === "on hold").length;
  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  const overdueTasks = tasks.filter(
    (t) =>
      t.deadline &&
      new Date(t.deadline) < new Date() &&
      t.status !== "completed" &&
      t.status !== "cancelled"
  ).length;
  const highPriorityTasks = tasks.filter(
    (t) => t.priority === "high" || t.priority === "critical"
  ).length;

  return (
    <div className="page-container">
      {loader && <Loader />}
      <Alert alert={alert} setAlert={setAlert} />

      <PageHeader
        title="Manage Tasks"
        subtitle="Track and manage all tasks across the organization"
      >
        <PrimaryButton onClick={openCreateTask} icon={Plus}>
          Create Task
        </PrimaryButton>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card-base p-5">
          <StatsCard label="Total Tasks" value={totalTasks} icon={ListChecks} color="slate" />
        </div>
        <div className="card-base p-5">
          <StatsCard label="Pending" value={pendingTasks} icon={Clock} color="amber" />
        </div>
        <div className="card-base p-5">
          <StatsCard label="In Progress" value={inProgressTasks} icon={Activity} color="blue" />
        </div>
        <div className="card-base p-5">
          <StatsCard label="On Hold" value={onHoldTasks} icon={PauseCircle} color="purple" />
        </div>
        <div className="card-base p-5">
          <StatsCard label="Completed" value={completedTasks} icon={CheckCircle2} color="green" />
        </div>
        <div className="card-base p-5">
          <StatsCard label="Overdue" value={overdueTasks} icon={AlertTriangle} color="rose" />
        </div>
        <div className="card-base p-5">
          <StatsCard label="High Priority" value={highPriorityTasks} icon={Flag} color="rose" />
        </div>
      </div>

      {/* Search & Filter */}
      <SectionCard className="mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search tasks by title, ID, or team..."
              className="input-base pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
            <select
              className="input-base min-w-[160px]"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option>All Status</option>
              <option value="draft">Draft</option>
              <option value="assigned">Assigned</option>
              <option value="accepted">Accepted</option>
              <option value="in progress">In Progress</option>
              <option value="under review">Under Review</option>
              <option value="completed">Completed</option>
              <option value="on hold">On Hold</option>
              <option value="cancelled">Cancelled</option>
              <option value="revision required">Revision Required</option>
              <option value="overdue">Overdue</option>
            </select>
            <select
              className="input-base min-w-[160px]"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option>All Priority</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <SecondaryButton onClick={resetFilters}>Reset Filters</SecondaryButton>
          </div>
        </div>
      </SectionCard>

      {/* Tasks Table */}
      <TableContainer title="All Tasks" subtitle={`${filteredTasks.length} tasks found`}>
        <TableHead>
          <tr>
            <TableHeaderCell 
              sortable 
              onClick={() => handleSort("taskId")}
              className="cursor-pointer hover:bg-gray-50"
            >
              Task ID {sortBy === "taskId" && (sortOrder === "asc" ? "↑" : "↓")}
            </TableHeaderCell>
            <TableHeaderCell 
              sortable 
              onClick={() => handleSort("title")}
              className="cursor-pointer hover:bg-gray-50"
            >
              Title {sortBy === "title" && (sortOrder === "asc" ? "↑" : "↓")}
            </TableHeaderCell>
            <TableHeaderCell>Assigned To</TableHeaderCell>
            <TableHeaderCell>Department</TableHeaderCell>
            <TableHeaderCell 
              sortable 
              onClick={() => handleSort("priority")}
              className="cursor-pointer hover:bg-gray-50"
            >
              Priority {sortBy === "priority" && (sortOrder === "asc" ? "↑" : "↓")}
            </TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell>Progress</TableHeaderCell>
            <TableHeaderCell 
              sortable 
              onClick={() => handleSort("dueDate")}
              className="cursor-pointer hover:bg-gray-50"
            >
              Due Date {sortBy === "dueDate" && (sortOrder === "asc" ? "↑" : "↓")}
            </TableHeaderCell>
            <TableHeaderCell className="text-right">Actions</TableHeaderCell>
          </tr>
        </TableHead>
        <TableBody>
          {!loader && currentTasks.length === 0 ? (
            <tr>
              <td colSpan={9}>
                <EmptyState
                  title={tasks.length === 0 ? "No tasks created yet" : "No tasks found"}
                  description={
                    tasks.length === 0
                      ? "Get started by creating your first task."
                      : "Try adjusting your search or filters."
                  }
                  icon={CheckCircle2}
                  action={
                    tasks.length === 0 && (
                      <PrimaryButton onClick={() => setIsModalOpen(true)} icon={Plus}>
                        Create First Task
                      </PrimaryButton>
                    )
                  }
                />
              </td>
            </tr>
          ) : (
            currentTasks.map((task) => (
              <TableRow key={task._id}>
                <TableCell>
                  <span className="font-mono text-xs text-gray-600">{task.taskId || task._id?.slice(0, 8)}</span>
                </TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium text-gray-900">{task.title}</p>
                    {task.description && (
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{task.description}</p>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    {task.assignedTo && task.assignedTo.length > 0 ? (
                      <div className="flex -space-x-2">
                        {task.assignedTo.slice(0, 3).map((assignee, idx) => (
                          <div
                            key={idx}
                            className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-medium border-2 border-white"
                            title={assignee.name || assignee.email}
                          >
                            {(assignee.name || assignee.email)?.charAt(0)?.toUpperCase() || "?"}
                          </div>
                        ))}
                        {task.assignedTo.length > 3 && (
                          <div className="w-6 h-6 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center text-xs font-medium border-2 border-white">
                            +{task.assignedTo.length - 3}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-sm text-gray-500">Team Assigned</span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-700">{task.department?.name || "N/A"}</span>
                </TableCell>
                <TableCell>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${priorityBadgeClass(task.priority)}`}>
                    {(task.priority === "high" || task.priority === "critical") && <AlertCircle size={12} />}
                    {task.priority === "medium" && <Clock size={12} />}
                    {task.priority === "low" && <CheckCircle2 size={12} />}
                    {formatPriority(task.priority)}
                  </span>
                </TableCell>
                <TableCell>
                  <StatusBadge status={formatStatus(task.status)} />
                </TableCell>
                <TableCell>
                  <div className="w-24">
                    <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                      <span>{task.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div
                        className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${task.progress}%` }}
                      ></div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-gray-500">
                  {task.dueDate || task.deadline ? new Date(task.dueDate || task.deadline).toLocaleDateString() : "N/A"}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <IconButton title="Edit" onClick={() => openEditTask(task)}>
                      <Edit3 size={16} className="text-primary-600" />
                    </IconButton>
                    <IconButton
                      title="Delete"
                      onClick={() => handleDeleteTask(task)}
                      disabled={deletingTaskId === task._id}
                    >
                      <Trash2 size={16} className="text-red-600" />
                    </IconButton>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </TableContainer>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <div className="text-sm text-gray-600">
            Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredTasks.length)} of {filteredTasks.length} tasks
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-3 py-1 text-sm border rounded hover:bg-gray-50 ${
                  currentPage === page ? "bg-blue-600 text-white border-blue-600" : ""
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-sm border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Create Task Modal — TaskCreationForm renders its own full-screen overlay
          (same self-contained pattern as EditEmployeeModal), so it must NOT be
          nested inside the shared <Modal> component or you get two stacked
          overlays/headers fighting each other. */}
      {isModalOpen && (
        <TaskCreationForm
          task={editingTask}
          onClose={closeTaskForm}
          onSuccess={handleTaskSaved}
        />
      )}
    </div>
  );
};

export default ManageTasks;
