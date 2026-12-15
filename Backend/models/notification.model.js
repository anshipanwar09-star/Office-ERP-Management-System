const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: ["task_assigned", "task_accepted", "task_progress", "task_submitted", "task_approved", "task_rejected", "task_completed", "deadline_reminder", "employee_created", "team_created", "applicant_submitted", "announcement"],
      default: "announcement",
    },

    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    recipientType: {
      type: String,
      enum: ["employee", "admin", "hr"],
      default: "employee",
    },

    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
    },

    read: {
      type: Boolean,
      default: false,
    },

    readAt: {
      type: Date,
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },

    actionUrl: {
      type: String,
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
notificationSchema.index({ recipient: 1 });
notificationSchema.index({ read: 1 });
notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ recipient: 1, read: 1 });
notificationSchema.index({ task: 1 });

module.exports = mongoose.model(
  "Notification",
  notificationSchema
);
