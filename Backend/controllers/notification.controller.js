const Notification = require("../models/notification.model");
const User = require("../models/user.model");
const Task = require("../models/task.model");
const Employee = require("../models/employee.model");
const Team = require("../models/team.model");

// Legacy announcement notification
const createNotification = async (req, res) => {
  try {
    const notification = await Notification.create(req.body);

    res.status(201).json(notification);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id }).sort({
      createdAt: -1,
    });

    res.status(200).json({ notifications });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      recipient: req.user._id,
    });
    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.status(200).json({
      message: "Deleted Successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Task-specific notification functions
/**
 * Create a task notification for a specific user
 */
const createTaskNotification = async (recipientId, type, title, message, taskId = null, metadata = {}) => {
  try {
    const notificationData = {
      recipient: recipientId,
      type,
      title,
      message,
      task: taskId,
      metadata,
      priority: type === "task_assigned" || type === "deadline_reminder" ? "high" : "medium",
      actionUrl: taskId ? `/tasks/${taskId}` : null,
    };

    const notification = await Notification.create(notificationData);
    return notification;
  } catch (error) {
    console.error("Error creating task notification:", error);
    throw error;
  }
};

/**
 * Notify task assignees
 */
const notifyTaskAssignees = async (task, type = "task_assigned") => {
  try {
    let assignees = task.assignedTo || [];
    if (assignees.length === 0 && task.team) {
      const team = await Team.findById(task.team._id || task.team).select("members");
      if (team?.members?.length) {
        assignees = await Employee.find({ _id: { $in: team.members } }).select("user");
      }
    }
    if (assignees.length === 0) return;

    const titleMap = {
      task_assigned: "New Task Assigned",
      task_accepted: "Task Accepted",
      task_progress: "Task Progress Updated",
      task_submitted: "Task Submitted for Review",
      task_approved: "Task Approved",
      task_rejected: "Task Rejected",
      task_completed: "Task Completed",
    };

    const messageMap = {
      task_assigned: `You have been assigned to task: ${task.title}`,
      task_accepted: `Task "${task.title}" has been accepted`,
      task_progress: `Progress updated for task: ${task.title}`,
      task_submitted: `Task "${task.title}" has been submitted for review`,
      task_approved: `Task "${task.title}" has been approved`,
      task_rejected: `Task "${task.title}" requires revisions`,
      task_completed: `Task "${task.title}" has been completed`,
    };

    for (const assignee of assignees) {
      // Task assignments store Employee IDs, but notification feeds are keyed by User ID.
      const employeeId = assignee?._id || assignee;
      const employeeUserId = assignee?.user || (await Employee.findById(employeeId).select("user"))?.user;
      if (!employeeUserId) continue;

      await createTaskNotification(
        employeeUserId,
        type,
        titleMap[type] || "Task Update",
        messageMap[type] || `Update for task: ${task.title}`,
        task._id,
        { taskId: task.taskId }
      );
    }
  } catch (error) {
    console.error("Error notifying task assignees:", error);
  }
};

/**
 * Notify admin/reviewer about task actions
 */
const notifyTaskAdmin = async (task, type, adminId = null, details = {}) => {
  try {
    const recipientId = adminId || task.assignedBy;
    if (!recipientId) return;

    const titleMap = {
      task_assigned: "Task Assigned",
      task_accepted: "Task Accepted",
      task_progress: "Task Progress Updated",
      task_submitted: "Task Submitted for Review",
      task_completed: "Task Completed",
    };

    const messageMap = {
      task_assigned: details.teamName
        ? `You assigned "${task.title}" to team ${details.teamName}`
        : `You assigned "${task.title}" to ${details.assigneeCount || 1} employee${details.assigneeCount === 1 ? "" : "s"}`,
      task_accepted: `Task "${task.title}" has been accepted by assignee`,
      task_progress: `Progress updated to ${details.progress ?? task.progress}% for task: ${task.title}`,
      task_submitted: `Task "${task.title}" has been submitted for your review`,
      task_completed: `Task "${task.title}" has been completed`,
    };

    await createTaskNotification(
      recipientId,
      type,
      titleMap[type] || "Task Update",
      messageMap[type] || `Update for task: ${task.title}`,
      task._id,
      { taskId: task.taskId, ...details }
    );
  } catch (error) {
    console.error("Error notifying task admin:", error);
  }
};

/**
 * Get user notifications with pagination
 */
const getUserNotifications = async (req, res) => {
  try {
    const userId = req.user._id;
    if (req.params.userId && req.params.userId !== userId.toString()) {
      return res.status(403).json({ message: "You can only view your own notifications" });
    }
    const { page = 1, limit = 10, unreadOnly = false } = req.query;

    const filter = { recipient: userId };
    if (unreadOnly === "true") {
      filter.read = false;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const notifications = await Notification.find(filter)
      .populate("task", "title taskId status")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Notification.countDocuments(filter);
    const unreadCount = await Notification.countDocuments({ recipient: userId, read: false });

    res.status(200).json({
      notifications,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        itemsPerPage: parseInt(limit),
      },
      unreadCount,
    });
  } catch (error) {
    console.error("Error fetching user notifications:", error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Mark notification as read
 */
const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const filter = { _id: id };
    if (!req.user.roles?.some((role) => ["admin", "hr"].includes(role))) {
      filter.recipient = req.user._id;
    }
    const notification = await Notification.findOneAndUpdate(filter, { read: true, readAt: new Date() }, { new: true });

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.status(200).json(notification);
  } catch (error) {
    console.error("Error marking notification as read:", error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Mark all notifications as read for a user
 */
const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user._id;
    if (req.params.userId && req.params.userId !== userId.toString()) {
      return res.status(403).json({ message: "You can only update your own notifications" });
    }

    const filter = { read: false };
    if (!req.user.roles?.some((role) => ["admin", "hr"].includes(role))) {
      filter.recipient = userId;
    }

    await Notification.updateMany(
      filter,
      { read: true, readAt: new Date() }
    );

    res.status(200).json({ message: "All notifications marked as read" });
  } catch (error) {
    console.error("Error marking all notifications as read:", error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Delete notification
 */
const deleteUserNotification = async (req, res) => {
  try {
    const { id } = req.params;

    const filter = { _id: id, recipient: req.user._id };
    const notification = await Notification.findOneAndDelete(filter);

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.status(200).json({ message: "Notification deleted successfully" });
  } catch (error) {
    console.error("Error deleting notification:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  // Legacy functions
  createNotification,
  getNotifications,
  deleteNotification,
  
  // New task notification functions
  createTaskNotification,
  notifyTaskAssignees,
  notifyTaskAdmin,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  deleteUserNotification,
};
