const Task = require("../models/task.model");
const User = require("../models/user.model");
const notifyer = require("../utils/notifyer.util");
const Employee = require("../models/employee.model");
const Team = require("../models/team.model");
const Department = require("../models/department.model");
const { generateYearBasedId } = require("../utils/idGenerator");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const notificationController = require("./notification.controller");
const { logActivity } = require("../utils/activityLogger.util");

// Configure multer for file uploads
const uploadDir = path.join(__dirname, "../uploads/tasks");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "text/plain",
      "application/zip",
      "application/x-zip-compressed",
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Allowed types: images, PDF, Word, Excel, text files, ZIP"), false);
    }
  },
});

/**
 * ============================================================================
 * ENTERPRISE TASK CONTROLLER
 * ============================================================================
 * Comprehensive task management with advanced workflow, notifications,
 * activity tracking, and enterprise-level features.
 * 
 * Status Flow:
 * draft -> assigned -> accepted -> in progress -> under review -> completed
 *                                          |-> revision required -> in progress
 * 
 * Also supports: on hold, cancelled, overdue
 * ============================================================================
 */

/**
 * Helper function to generate unique Task ID
 * Format: TASK-YYYY-XXXX (e.g., TASK-2026-0001)
 */
const generateTaskId = async () => {
  try {
    const currentYear = new Date().getFullYear();
    const lastTask = await Task.findOne({
      taskId: new RegExp(`^TASK-${currentYear}-`)
    }).sort({ createdAt: -1 });

    let nextNumber = 1;
    if (lastTask) {
      const parts = lastTask.taskId.split("-");
      const lastSequence = parseInt(parts[parts.length - 1]);
      nextNumber = lastSequence + 1;
    }

    const paddedSequence = String(nextNumber).padStart(4, "0");
    return `TASK-${currentYear}-${paddedSequence}`;
  } catch (error) {
    console.error("Error generating task ID:", error);
    return `TASK-${new Date().getFullYear()}-${Date.now()}`;
  }
};

/**
 * Helper function to add activity timeline entry
 * @param {Object} task - The task document
 * @param {String} action - The action performed
 * @param {Object} user - The user who performed the action
 * @param {Object} details - Additional details about the action
 */
const addActivityLog = async (task, action, user, details = {}) => {
  try {
    const activityEntry = {
      action,
      user: user._id,
      timestamp: new Date(),
      details,
    };

    task.activityTimeline.push(activityEntry);
    await task.save();

    console.log(`Activity logged: ${action} by ${user.name} on task ${task.taskId}`);
    return activityEntry;
  } catch (error) {
    console.error("Error adding activity log:", error);
    throw error;
  }
};

/**
 * Helper function to validate status transitions
 * Prevents invalid status changes in the workflow
 */
const validateStatusTransition = (currentStatus, newStatus) => {
  const validTransitions = {
    draft: ["assigned", "cancelled"],
    assigned: ["accepted", "on hold", "cancelled"],
    accepted: ["in progress", "on hold", "cancelled"],
    "in progress": ["under review", "on hold", "cancelled"],
    "under review": ["completed", "revision required", "on hold"],
    "revision required": ["in progress", "cancelled"],
    completed: [], // Terminal state
    "on hold": ["assigned", "accepted", "in progress", "cancelled"],
    cancelled: [], // Terminal state
    overdue: ["in progress", "on hold", "cancelled"],
    pending: ["assigned", "cancelled"], // Backward compatibility
  };

  const allowedTransitions = validTransitions[currentStatus] || [];
  
  if (!allowedTransitions.includes(newStatus)) {
    throw new Error(
      `Invalid status transition from "${currentStatus}" to "${newStatus}". ` +
      `Allowed transitions: ${allowedTransitions.join(", ") || "none"}`
    );
  }

  return true;
};

/**
 * Helper function to send notifications to task assignees
 */
const notifyAssignees = async (task, message, type = "task_update") => {
  try {
    // Notify assigned users
    if (task.assignedTo && task.assignedTo.length > 0) {
      for (const assigneeId of task.assignedTo) {
        const employee = await Employee.findById(assigneeId).populate("user");
        if (employee && employee.user) {
          await notifyer.sendTaskAssignedEmail(employee.user, task, task.team);
        }
      }
    }

    // Notify team members if no individual assignees
    if ((!task.assignedTo || task.assignedTo.length === 0) && task.team) {
      const team = await Team.findById(task.team).populate("members");
      if (team && team.members) {
        for (const member of team.members) {
          const employee = await Employee.findById(member).populate("user");
          if (employee && employee.user) {
            await notifyer.sendTaskAssignedEmail(employee.user, task, team);
          }
        }
      }
    }
  } catch (error) {
    console.error("Error notifying assignees:", error);
  }
};

/**
 * ============================================================================
 * CORE CONTROLLER FUNCTIONS
 * ============================================================================
 */

/**
 * Get all tasks with advanced filtering and sorting
 * Query parameters:
 * - status: Filter by status
 * - priority: Filter by priority
 * - department: Filter by department ID
 * - assignedTo: Filter by assigned user ID
 * - assignedBy: Filter by creator ID
 * - sortBy: Sort field (createdAt, dueDate, priority, progress)
 * - sortOrder: Sort order (asc, desc)
 * - page: Page number for pagination
 * - limit: Items per page
 */
const getAllTasks = async (req, res) => {
  try {
    const {
      status,
      priority,
      department,
      assignedTo,
      assignedBy,
      sortBy = "createdAt",
      sortOrder = "desc",
      page = 1,
      limit = 10,
    } = req.query;

    // Build query filter
    const filter = {};

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (department) filter.department = department;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (assignedBy) filter.assignedBy = assignedBy;

    // Build sort object
    const sortDirection = sortOrder === "asc" ? 1 : -1;
    const sortObj = { [sortBy]: sortDirection };

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute query with all necessary populates
    const tasks = await Task.find(filter)
      .populate({
        path: "team",
        populate: [
          {
            path: "members",
            populate: { path: "user", select: "name email position profile_image" },
          },
          {
            path: "teamLead",
            populate: { path: "user", select: "name email position profile_image" },
          },
          { path: "department", select: "name" },
        ],
      })
      .populate("assignedTo")
      .populate("assignedBy", "name email position")
      .populate("department")
      .populate("reviewer", "name email position")
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await Task.countDocuments(filter);

    res.status(200).json({
      tasks,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        itemsPerPage: parseInt(limit),
      },
    });
  } catch (err) {
    console.error("Error fetching tasks:", err);
    res.status(500).json({ message: "Error fetching tasks", error: err.message });
  }
};

/**
 * Get single task by ID with full details
 * Includes activity timeline, comments, and all related fields
 */
const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await Task.findById(id)
      .populate("team")
      .populate("assignedTo")
      .populate("assignedBy", "name email position profile_image")
      .populate("department")
      .populate("reviewer", "name email position profile_image")
      .populate("activityTimeline.user", "name email position profile_image")
      .populate("comments");

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json({ task });
  } catch (err) {
    console.error("Error fetching task:", err);
    res.status(500).json({ message: "Error fetching task", error: err.message });
  }
};

/**
 * Create new task with enterprise workflow
 * Generates unique taskId, sets defaults, adds activity log, sends notifications
 */
const addTask = async (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const {
      title,
      description,
      instructions,
      attachments,
      tags,
      team,
      priority,
      deadline,
      dueDate,
      department,
      assignedTo,
      assignedToModel,
      reviewer,
      approvalRequired,
      estimatedHours,
      checklist,
      category,
    } = req.body;

    // Validate required fields
    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }
    if (!team) {
      return res.status(400).json({ message: "Team is required" });
    }

    // Generate unique task ID
    const taskId = await generateTaskId();

    // Create new task with enterprise defaults
    const newTask = new Task({
      taskId,
      title: title.toLowerCase(),
      description: description ? description.toLowerCase() : "",
      instructions: instructions ? instructions.toLowerCase() : "",
      attachments: attachments || [],
      progress: 0,
      tags: tags || [],
      team,
      status: "assigned",
      priority: priority || "medium",
      deadline: deadline || null,
      dueDate: dueDate || null,
      department: department || null,
      assignedTo: assignedTo || [],
      assignedToModel: assignedToModel || "Employee",
      assignedBy: req.user._id,
      reviewer: reviewer || null,
      approvalRequired: approvalRequired || false,
      approvalStatus: "pending",
      startDate: null,
      estimatedHours: estimatedHours || 0,
      checklist: checklist || [],
      category: category ? category.toLowerCase() : "",
      createdDate: new Date(),
    });

    // Save the task
    const savedTask = await newTask.save();

    // Populate full task details
    const task = await Task.findById(savedTask._id)
      .populate("team")
      .populate("assignedTo")
      .populate("assignedBy", "name email position")
      .populate("department")
      .populate("reviewer", "name email position");

    // Add activity log for task creation
    await addActivityLog(task, "Task Created", req.user, {
      taskId: task.taskId,
      title: task.title,
    });

    // Add task to assigned employees' task arrays
    if (task.assignedTo && task.assignedTo.length > 0) {
      for (const assigneeId of task.assignedTo) {
        await Employee.findByIdAndUpdate(
          assigneeId,
          { $addToSet: { tasks: task._id } },
          { new: true }
        );
      }
    }

    // Add task to team members' task arrays if no individual assignees
    if ((!task.assignedTo || task.assignedTo.length === 0) && task.team) {
      const teamData = await Team.findById(task.team);
      if (teamData && teamData.members) {
        for (const memberId of teamData.members) {
          await Employee.findByIdAndUpdate(
            memberId,
            { $addToSet: { tasks: task._id } },
            { new: true }
          );
        }
      }
    }

    // Send notifications to assignees
    await notifyAssignees(task, "New task assigned to you");

    // Create in-app notifications for assignees
    await notificationController.notifyTaskAssignees(task, "task_assigned");

    // Also notify the admin/HR account that assigned the task.
    await notificationController.notifyTaskAdmin(task, "task_assigned", null, {
      assigneeCount: task.assignedTo?.length || 0,
      teamName: task.assignedTo?.length ? null : task.team?.name,
    });

    // Log activity
    await logActivity({
      user: req.user._id,
      userName: req.user.name,
      role: req.user.roles[0],
      department: req.user.department || "",
      action: "Create",
      module: "Tasks",
      description: `Created new task: ${title} (ID: ${taskId})`,
      metadata: { taskId, title, team, assignedTo },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || "",
    });

    res.status(201).json({ task });
  } catch (err) {
    console.error("Add Task Error:", err.message);
    if (err.code === 11000) {
      return res.status(400).json({
        message: "Task ID conflict. Please try again.",
      });
    }
    res.status(400).json({ message: "Error adding task", error: err.message });
  }
};

/**
 * Update task details with validation and activity logging
 * Validates status transitions and handles completion date
 */
const updateTask = async (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { id } = req.params;
    const { status, ...updateData } = req.body;

    // Find existing task
    const existingTask = await Task.findById(id);
    if (!existingTask) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Validate status transition if status is being updated
    if (status && status !== existingTask.status) {
      try {
        validateStatusTransition(existingTask.status, status);
      } catch (error) {
        return res.status(400).json({ message: error.message });
      }
    }

    // Handle completion date when status changes to completed
    if (status === "completed" && existingTask.status !== "completed") {
      updateData.completionDate = new Date();
      updateData.completed_at = new Date();
    }

    const taskUpdates = { ...updateData };
    if (status !== undefined) taskUpdates.status = status;

    // Update task
    const updatedTask = await Task.findByIdAndUpdate(
      id,
      taskUpdates,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("team")
      .populate("assignedTo")
      .populate("assignedBy", "name email position")
      .populate("department")
      .populate("reviewer", "name email position");

    // Keep each employee's task list in sync when the task's team or assignees change.
    if (Object.prototype.hasOwnProperty.call(req.body, "assignedTo") || Object.prototype.hasOwnProperty.call(req.body, "team")) {
      const previousDirectAssignees = (existingTask.assignedTo || []).map((person) => String(person));
      let previousAssignees = previousDirectAssignees;
      if (previousAssignees.length === 0 && existingTask.team) {
        const previousTeam = await Team.findById(existingTask.team).select("members").lean();
        previousAssignees = (previousTeam?.members || []).map(String);
      }

      let nextAssignees = (updatedTask.assignedTo || []).map((person) => String(person?._id || person));
      if (nextAssignees.length === 0 && updatedTask.team) {
        const nextTeamId = updatedTask.team?._id || updatedTask.team;
        const nextTeam = await Team.findById(nextTeamId).select("members").lean();
        nextAssignees = (nextTeam?.members || []).map(String);
      }

      const removedAssignees = previousAssignees.filter((id) => !nextAssignees.includes(id));
      if (removedAssignees.length > 0) {
        await Employee.updateMany(
          { _id: { $in: removedAssignees } },
          { $pull: { tasks: existingTask._id } }
        );
      }
      if (nextAssignees.length > 0) {
        await Employee.updateMany(
          { _id: { $in: nextAssignees } },
          { $addToSet: { tasks: existingTask._id } }
        );
      }
    }

    // Add activity log for update
    await addActivityLog(updatedTask, "Task Updated", req.user, {
      updatedFields: Object.keys(updateData),
      statusChange: status !== undefined && status !== existingTask.status ? {
        from: existingTask.status,
        to: status
      } : null,
    });

    // Send notifications for status changes
    if (status && status !== existingTask.status) {
      await notifyAssignees(updatedTask, `Task status changed to ${status}`);
    }

    // Log activity
    await logActivity({
      user: req.user._id,
      userName: req.user.name,
      role: req.user.roles[0],
      department: req.user.department || "",
      action: "Edit",
      module: "Tasks",
      description: `Updated task: ${updatedTask.title} (ID: ${updatedTask.taskId})`,
      metadata: { taskId: updatedTask.taskId, updatedFields: Object.keys(updateData) },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || "",
    });

    res.status(200).json(updatedTask);
  } catch (err) {
    console.error("Update Task Error:", err.message);
    res.status(400).json({ message: "Error updating task", error: err.message });
  }
};

/**
 * Delete task with soft delete and dependency check
 * Checks for active dependencies before deletion
 */
const deleteTask = async (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { id } = req.params;

    // Find task
    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Check if task is in a state that shouldn't be deleted
    if (task.status === "in progress" || task.status === "under review") {
      return res.status(400).json({
        message: "Cannot delete task that is in progress or under review",
      });
    }

    // Task dependencies are not modeled yet, so no dependency query is needed here.
    // This route permanently removes the task after the status guard above passes.
    const deletedTask = await Task.findByIdAndDelete(id);

    // Remove task from employees' task arrays
    if (task.assignedTo && task.assignedTo.length > 0) {
      for (const assigneeId of task.assignedTo) {
        await Employee.findByIdAndUpdate(
          assigneeId,
          { $pull: { tasks: task._id } },
          { new: true }
        );
      }
    }

    // Remove from team members' task arrays
    if (task.team) {
      const teamData = await Team.findById(task.team);
      if (teamData && teamData.members) {
        for (const memberId of teamData.members) {
          await Employee.findByIdAndUpdate(
            memberId,
            { $pull: { tasks: task._id } },
            { new: true }
          );
        }
      }
    }

    // Add activity log before deletion (would need to be stored separately for soft delete)
    console.log(`Task ${task.taskId} deleted by ${req.user.name}`);

    // Log activity
    await logActivity({
      user: req.user._id,
      userName: req.user.name,
      role: req.user.roles[0],
      department: req.user.department || "",
      action: "Delete",
      module: "Tasks",
      description: `Deleted task: ${task.title} (ID: ${task.taskId})`,
      metadata: { taskId: task.taskId },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || "",
    });

    res.status(200).json({ message: "Task deleted successfully", taskId: task.taskId });
  } catch (err) {
    console.error("Delete Task Error:", err.message);
    res.status(500).json({ message: "Error deleting task", error: err.message });
  }
};

/**
 * ============================================================================
 * WORKFLOW FUNCTIONS
 * ============================================================================
 */

/**
 * Employee accepts assigned task
 * Changes status from "assigned" to "accepted"
 * Notifies admin of acceptance
 */
const acceptTask = async (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { id } = req.params;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Validate current status
    if (task.status !== "assigned") {
      return res.status(400).json({
        message: "Task must be in 'assigned' status to be accepted",
        currentStatus: task.status,
      });
    }

    // Update status
    task.status = "accepted";
    await task.save();

    // Populate for response
    const updatedTask = await Task.findById(id)
      .populate("team")
      .populate("assignedTo")
      .populate("assignedBy", "name email position")
      .populate("department")
      .populate("reviewer", "name email position");

    // Add activity log
    await addActivityLog(updatedTask, "Task Accepted", req.user, {
      previousStatus: "assigned",
      newStatus: "accepted",
    });

    // Notify admin
    if (task.assignedBy) {
      const admin = await User.findById(task.assignedBy);
      if (admin) {
        await notifyer.sendTaskStatusUpdateEmail(
          admin,
          updatedTask,
          "assigned",
          "accepted"
        );
      }
    }
    
    // Create in-app notification for admin
    await notificationController.notifyTaskAdmin(task, "task_accepted");

    res.status(200).json({
      message: "Task accepted successfully",
      task: updatedTask,
    });
  } catch (err) {
    console.error("Accept Task Error:", err.message);
    res.status(500).json({ message: "Error accepting task", error: err.message });
  }
};

/**
 * Employee starts working on task
 * Changes status from "accepted" to "in progress"
 * Sets startDate if not already set
 */
const startTask = async (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { id } = req.params;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Validate current status
    if (task.status !== "accepted") {
      return res.status(400).json({
        message: "Task must be in 'accepted' status to start",
        currentStatus: task.status,
      });
    }

    // Update status and start date
    task.status = "in progress";
    if (!task.startDate) {
      task.startDate = new Date();
    }
    await task.save();

    // Populate for response
    const updatedTask = await Task.findById(id)
      .populate("team")
      .populate("assignedTo")
      .populate("assignedBy", "name email position")
      .populate("department")
      .populate("reviewer", "name email position");

    // Add activity log
    await addActivityLog(updatedTask, "Task Started", req.user, {
      previousStatus: "accepted",
      newStatus: "in progress",
      startDate: task.startDate,
    });

    res.status(200).json({
      message: "Task started successfully",
      task: updatedTask,
    });
  } catch (err) {
    console.error("Start Task Error:", err.message);
    res.status(500).json({ message: "Error starting task", error: err.message });
  }
};

/**
 * Update task progress
 * Validates progress percentage (0-100)
 * Adds activity timeline entry
 * Handles automatic status changes based on progress
 */
const updateProgress = async (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { id } = req.params;
    const { progress } = req.body;

    // Validate progress
    if (typeof progress !== "number" || progress < 0 || progress > 100) {
      return res.status(400).json({
        message: "Progress must be a number between 0 and 100",
      });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const previousProgress = task.progress;
    task.progress = progress;

    // Auto-status changes based on progress
    if (progress === 100 && task.status !== "completed" && task.status !== "under review") {
      task.status = "under review";
    }

    await task.save();

    // Populate for response
    const updatedTask = await Task.findById(id)
      .populate("team")
      .populate("assignedTo")
      .populate("assignedBy", "name email position")
      .populate("department")
      .populate("reviewer", "name email position");

    // Add activity log
    await addActivityLog(updatedTask, "Progress Updated", req.user, {
      previousProgress,
      newProgress: progress,
      statusChanged: task.status !== "in progress",
    });

    // Notify the task creator whenever progress actually changes.
    if (previousProgress !== progress) {
      await notificationController.notifyTaskAdmin(task, "task_progress", null, {
        previousProgress,
        progress,
      });
    }

    res.status(200).json({
      message: "Progress updated successfully",
      task: updatedTask,
    });
  } catch (err) {
    console.error("Update Progress Error:", err.message);
    res.status(500).json({ message: "Error updating progress", error: err.message });
  }
};

/**
 * Employee submits task for review
 * If approvalRequired=false: status="completed", notify admin
 * If approvalRequired=true: status="under review", notify admin
 */
const submitForReview = async (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { id } = req.params;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Validate current status
    if (task.status !== "in progress") {
      return res.status(400).json({
        message: "Task must be in 'in progress' status to submit for review",
        currentStatus: task.status,
      });
    }

    // Validate progress
    if (task.progress < 100) {
      return res.status(400).json({
        message: "Task progress must be 100% to submit for review",
        currentProgress: task.progress,
      });
    }

    // Update status based on approval requirement
    if (task.approvalRequired) {
      task.status = "under review";
      task.approvalStatus = "pending";
    } else {
      task.status = "completed";
      task.approvalStatus = "approved";
      task.completionDate = new Date();
      task.completed_at = new Date();
    }

    await task.save();

    // Populate for response
    const updatedTask = await Task.findById(id)
      .populate("team")
      .populate("assignedTo")
      .populate("assignedBy", "name email position")
      .populate("department")
      .populate("reviewer", "name email position");

    // Add activity log
    await addActivityLog(updatedTask, "Task Submitted for Review", req.user, {
      approvalRequired: task.approvalRequired,
      newStatus: task.status,
    });

    // Notify admin/reviewer
    if (task.reviewer) {
      const reviewer = await User.findById(task.reviewer);
      if (reviewer) {
        await notifyer.sendTaskStatusUpdateEmail(
          reviewer,
          updatedTask,
          "in progress",
          task.status
        );
      }
    } else if (task.assignedBy) {
      const admin = await User.findById(task.assignedBy);
      if (admin) {
        await notifyer.sendTaskStatusUpdateEmail(
          admin,
          updatedTask,
          "in progress",
          task.status
        );
      }
    }
    
    // Create in-app notification for admin/reviewer
    await notificationController.notifyTaskAdmin(task, "task_submitted");

    res.status(200).json({
      message: task.approvalRequired 
        ? "Task submitted for review" 
        : "Task completed successfully",
      task: updatedTask,
    });
  } catch (err) {
    console.error("Submit for Review Error:", err.message);
    res.status(500).json({ message: "Error submitting task for review", error: err.message });
  }
};

/**
 * Admin approves submitted task
 * Sets approvalStatus="approved", status="completed", completionDate
 * Notifies employee of approval
 */
const approveTask = async (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { id } = req.params;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Validate current status
    if (task.status !== "under review") {
      return res.status(400).json({
        message: "Task must be in 'under review' status to be approved",
        currentStatus: task.status,
      });
    }

    // Update task
    task.approvalStatus = "approved";
    task.status = "completed";
    task.completionDate = new Date();
    task.completed_at = new Date();
    await task.save();

    // Populate for response
    const updatedTask = await Task.findById(id)
      .populate("team")
      .populate("assignedTo")
      .populate("assignedBy", "name email position")
      .populate("department")
      .populate("reviewer", "name email position");

    // Add activity log
    await addActivityLog(updatedTask, "Task Approved", req.user, {
      previousStatus: "under review",
      newStatus: "completed",
      completionDate: task.completionDate,
    });

    // Notify assigned employees
    if (task.assignedTo && task.assignedTo.length > 0) {
      for (const assigneeId of task.assignedTo) {
        const employee = await Employee.findById(assigneeId).populate("user");
        if (employee && employee.user) {
          await notifyer.sendTaskApprovalEmail(employee.user, updatedTask);
        }
      }
    }
    
    // Create in-app notification for assignees
    await notificationController.notifyTaskAssignees(task, "task_approved");

    res.status(200).json({
      message: "Task approved successfully",
      task: updatedTask,
    });
  } catch (err) {
    console.error("Approve Task Error:", err.message);
    res.status(500).json({ message: "Error approving task", error: err.message });
  }
};

/**
 * Admin rejects submitted task
 * Sets approvalStatus="rejected", status="revision required"
 * Requires admin comments explaining required changes
 * Notifies employee with comments
 */
const rejectTask = async (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { id } = req.params;
    const { comments } = req.body;

    // Validate comments
    if (!comments || comments.trim().length === 0) {
      return res.status(400).json({
        message: "Comments are required when rejecting a task",
      });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Validate current status
    if (task.status !== "under review") {
      return res.status(400).json({
        message: "Task must be in 'under review' status to be rejected",
        currentStatus: task.status,
      });
    }

    // Update task
    task.approvalStatus = "rejected";
    task.status = "revision required";
    await task.save();

    // Populate for response
    const updatedTask = await Task.findById(id)
      .populate("team")
      .populate("assignedTo")
      .populate("assignedBy", "name email position")
      .populate("department")
      .populate("reviewer", "name email position");

    // Add activity log
    await addActivityLog(updatedTask, "Task Rejected", req.user, {
      previousStatus: "under review",
      newStatus: "revision required",
      rejectionComments: comments,
    });

    // Notify assigned employees with rejection comments
    if (task.assignedTo && task.assignedTo.length > 0) {
      for (const assigneeId of task.assignedTo) {
        const employee = await Employee.findById(assigneeId).populate("user");
        if (employee && employee.user) {
          await notifyer.sendTaskRejectionEmail(employee.user, updatedTask, comments);
        }
      }
    }
    
    // Create in-app notification for assignees
    await notificationController.notifyTaskAssignees(task, "task_rejected");

    res.status(200).json({
      message: "Task rejected. Employee notified to make revisions.",
      task: updatedTask,
    });
  } catch (err) {
    console.error("Reject Task Error:", err.message);
    res.status(500).json({ message: "Error rejecting task", error: err.message });
  }
};

/**
 * Update task status with validation
 * Implements valid status transition rules
 * Prevents invalid transitions
 */
const updateStatus = async (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    const validStatuses = [
      "draft", "assigned", "accepted", "in progress", "under review",
      "completed", "on hold", "cancelled", "revision required", "overdue", "pending"
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Valid statuses: ${validStatuses.join(", ")}`,
      });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Validate status transition
    try {
      validateStatusTransition(task.status, status);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }

    const previousStatus = task.status;
    task.status = status;

    // Handle completion date
    if (status === "completed" && previousStatus !== "completed") {
      task.completionDate = new Date();
      task.completed_at = new Date();
    } else if (status !== "completed" && previousStatus === "completed") {
      task.completionDate = undefined;
      task.completed_at = undefined;
    }

    await task.save();

    // Populate for response
    const updatedTask = await Task.findById(id)
      .populate("team")
      .populate("assignedTo")
      .populate("assignedBy", "name email position")
      .populate("department")
      .populate("reviewer", "name email position");

    // Add activity log
    await addActivityLog(updatedTask, "Status Updated", req.user, {
      previousStatus,
      newStatus: status,
    });

    // Send notifications based on status changes
    await notifyAssignees(updatedTask, `Task status changed to ${status}`);
    
    // Create in-app notifications for status changes
    if (status === "completed") {
      await notificationController.notifyTaskAdmin(task, "task_completed");
    }

    res.status(200).json({
      message: "Status updated successfully",
      task: updatedTask,
    });
  } catch (err) {
    console.error("Update Status Error:", err.message);
    res.status(500).json({ message: "Error updating status", error: err.message });
  }
};

/**
 * ============================================================================
 * ADDITIONAL FUNCTIONS
 * ============================================================================
 */

/**
 * Add comment to task
 * Validates comment content
 * Adds to comments array
 * Adds activity timeline entry
 * Notifies relevant users
 */
const addComment = async (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { id } = req.params;
    const { content } = req.body;

    // Validate comment content
    if (!content || content.trim().length === 0) {
      return res.status(400).json({ message: "Comment content is required" });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Create comment object (assuming you have a Comment model)
    // For now, we'll add it as a simple object reference
    const commentData = {
      content: content.trim(),
      user: req.user._id,
      task: task._id,
      createdAt: new Date(),
    };

    // If you have a Comment model, uncomment this:
    // const Comment = require("../models/comment.model");
    // const newComment = new Comment(commentData);
    // await newComment.save();
    // task.comments.push(newComment._id);

    // For now, we'll store the comment directly in activity timeline
    await addActivityLog(task, "Comment Added", req.user, {
      comment: content.trim(),
    });

    await task.save();

    // Populate for response
    const updatedTask = await Task.findById(id)
      .populate("team")
      .populate("assignedTo")
      .populate("assignedBy", "name email position")
      .populate("department")
      .populate("reviewer", "name email position")
      .populate("activityTimeline.user", "name email position profile_image");

    // Notify relevant users
    if (task.assignedTo && task.assignedTo.length > 0) {
      for (const assigneeId of task.assignedTo) {
        // Skip notifying the commenter themselves
        if (assigneeId.toString() !== req.user._id.toString()) {
          const employee = await Employee.findById(assigneeId).populate("user");
          if (employee && employee.user) {
            await notifyer.sendTaskCommentEmail(
              employee.user,
              updatedTask,
              req.user.name,
              content.trim()
            );
          }
        }
      }
    }

    res.status(201).json({
      message: "Comment added successfully",
      task: updatedTask,
    });
  } catch (err) {
    console.error("Add Comment Error:", err.message);
    res.status(500).json({ message: "Error adding comment", error: err.message });
  }
};

/**
 * Add file attachment to task
 * Handles file upload using multer
 * Adds to attachments array
 * Adds activity timeline entry
 * Validates file size and type
 */
const addAttachment = async (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { id } = req.params;

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Add file metadata to attachments
    const attachmentData = {
      name: req.file.originalname,
      path: req.file.path,
      size: req.file.size,
      type: req.file.mimetype,
      uploadedAt: new Date(),
      uploadedBy: req.user._id,
    };

    task.attachments.push(attachmentData);
    await task.save();

    // Populate for response
    const updatedTask = await Task.findById(id)
      .populate("team")
      .populate("assignedTo")
      .populate("assignedBy", "name email position")
      .populate("department")
      .populate("reviewer", "name email position");

    // Add activity log
    await addActivityLog(updatedTask, "Attachment Added", req.user, {
      fileName: req.file.originalname,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
    });

    // Notify relevant users
    await notifyAssignees(updatedTask, `New attachment added to task ${task.taskId}`);

    res.status(201).json({
      message: "Attachment added successfully",
      task: updatedTask,
    });
  } catch (err) {
    console.error("Add Attachment Error:", err.message);
    res.status(500).json({ message: "Error adding attachment", error: err.message });
  }
};

/**
 * Delete file attachment from task
 * Removes file from filesystem and task attachments array
 */
const deleteAttachment = async (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { id } = req.params;
    const { attachmentPath } = req.body;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Find and remove attachment
    const attachmentIndex = task.attachments.findIndex(
      att => att.path === attachmentPath || att === attachmentPath
    );

    if (attachmentIndex === -1) {
      return res.status(404).json({ message: "Attachment not found" });
    }

    // Remove file from filesystem
    const filePath = typeof task.attachments[attachmentIndex] === 'string' 
      ? task.attachments[attachmentIndex]
      : task.attachments[attachmentIndex].path;

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Remove from attachments array
    task.attachments.splice(attachmentIndex, 1);
    await task.save();

    // Populate for response
    const updatedTask = await Task.findById(id)
      .populate("team")
      .populate("assignedTo")
      .populate("assignedBy", "name email position")
      .populate("department")
      .populate("reviewer", "name email position");

    res.status(200).json({
      message: "Attachment deleted successfully",
      task: updatedTask,
    });
  } catch (err) {
    console.error("Delete Attachment Error:", err.message);
    res.status(500).json({ message: "Error deleting attachment", error: err.message });
  }
};

/**
 * Download file attachment
 * Streams file to client
 */
const downloadAttachment = async (req, res) => {
  try {
    const { id, filename } = req.params;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Find attachment
    const attachment = task.attachments.find(
      att => att.path?.includes(filename) || att.includes(filename)
    );

    if (!attachment) {
      return res.status(404).json({ message: "Attachment not found" });
    }

    const filePath = typeof attachment === 'string' ? attachment : attachment.path;

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "File not found on server" });
    }

    const fileName = typeof attachment === 'string' 
      ? path.basename(filePath)
      : attachment.name || path.basename(filePath);

    res.download(filePath, fileName);
  } catch (err) {
    console.error("Download Attachment Error:", err.message);
    res.status(500).json({ message: "Error downloading attachment", error: err.message });
  }
};

/**
 * Update checklist items
 * Add/remove/update checklist items
 * Track completion by user and timestamp
 * Add activity timeline entry
 * Recalculate progress based on checklist completion
 */
const updateChecklist = async (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { id } = req.params;
    const { checklist } = req.body;

    // Validate checklist
    if (!Array.isArray(checklist)) {
      return res.status(400).json({ message: "Checklist must be an array" });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const previousChecklist = task.checklist;
    task.checklist = checklist;

    // Track completion for completed items
    checklist.forEach((item, index) => {
      if (item.completed && (!previousChecklist[index] || !previousChecklist[index].completed)) {
        item.completedBy = req.user._id;
        item.completedAt = new Date();
      }
    });

    // Recalculate progress based on checklist completion
    if (checklist.length > 0) {
      const completedItems = checklist.filter(item => item.completed).length;
      task.progress = Math.round((completedItems / checklist.length) * 100);
    }

    await task.save();

    // Populate for response
    const updatedTask = await Task.findById(id)
      .populate("team")
      .populate("assignedTo")
      .populate("assignedBy", "name email position")
      .populate("department")
      .populate("reviewer", "name email position");

    // Add activity log
    await addActivityLog(updatedTask, "Checklist Updated", req.user, {
      previousProgress: previousChecklist.length > 0 
        ? Math.round((previousChecklist.filter(i => i.completed).length / previousChecklist.length) * 100)
        : 0,
      newProgress: task.progress,
      totalItems: checklist.length,
      completedItems: checklist.filter(i => i.completed).length,
    });

    res.status(200).json({
      message: "Checklist updated successfully",
      task: updatedTask,
    });
  } catch (err) {
    console.error("Update Checklist Error:", err.message);
    res.status(500).json({ message: "Error updating checklist", error: err.message });
  }
};

/**
 * Get tasks assigned to specific employee
 * Filter by assignedTo
 * Include all task details
 * Support status filtering
 */
const getEmployeeTasks = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { status } = req.query;

    // Employee task references use Employee IDs, while this route receives the logged-in User ID.
    const employee = await Employee.findOne({ user: employeeId }).select("_id");
    if (!employee) {
      return res.status(200).json({ tasks: [] });
    }

    // Tasks may be assigned directly to an employee or to their whole team.
    const teamIds = await Team.find({ members: employee._id }).distinct("_id");
    const filter = {
      $or: [
        { assignedTo: employee._id },
        ...(teamIds.length ? [{ team: { $in: teamIds }, assignedTo: { $size: 0 } }] : []),
      ],
    };
    if (status) {
      filter.status = status;
    }

    const tasks = await Task.find(filter)
      .populate({
        path: "team",
        populate: [
          {
            path: "members",
            populate: { path: "user", select: "name email position profile_image" },
          },
          {
            path: "teamLead",
            populate: { path: "user", select: "name email position profile_image" },
          },
          { path: "department", select: "name" },
        ],
      })
      .populate({
        path: "assignedTo",
        populate: { path: "user", select: "name email position profile_image" },
      })
      .populate("assignedBy", "name email position")
      .populate("department")
      .populate("reviewer", "name email position")
      .sort({ createdAt: -1 });

    res.status(200).json({ tasks });
  } catch (err) {
    console.error("Get Employee Tasks Error:", err.message);
    res.status(500).json({ message: "Error fetching employee tasks", error: err.message });
  }
};

/**
 * Get tasks for specific department
 * Filter by department
 * Include team and assignment details
 */
const getDepartmentTasks = async (req, res) => {
  try {
    const { departmentId } = req.params;
    const { status } = req.query;

    // Build filter
    const filter = { department: departmentId };
    if (status) {
      filter.status = status;
    }

    const tasks = await Task.find(filter)
      .populate("team")
      .populate("assignedTo")
      .populate("assignedBy", "name email position")
      .populate("department")
      .populate("reviewer", "name email position")
      .sort({ createdAt: -1 });

    res.status(200).json({ tasks });
  } catch (err) {
    console.error("Get Department Tasks Error:", err.message);
    res.status(500).json({ message: "Error fetching department tasks", error: err.message });
  }
};

/**
 * ============================================================================
 * EXPORTS
 * ============================================================================
 */
module.exports = {
  // Core Functions
  getAllTasks,
  getTaskById,
  addTask,
  updateTask,
  deleteTask,

  // Workflow Functions
  acceptTask,
  startTask,
  updateProgress,
  submitForReview,
  approveTask,
  rejectTask,
  updateStatus,

  // Additional Functions
  addComment,
  addAttachment,
  deleteAttachment,
  downloadAttachment,
  updateChecklist,
  addActivityLog,
  getEmployeeTasks,
  getDepartmentTasks,
  
  // Multer upload middleware
  upload,
};
