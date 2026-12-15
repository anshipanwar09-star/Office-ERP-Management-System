const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    userName: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      required: true,
    },
    department: {
      type: String,
      default: "",
    },
    action: {
      type: String,
      required: true,
      enum: [
        "Login",
        "Logout",
        "Create",
        "Edit",
        "Delete",
        "View",
        "Approve",
        "Reject",
        "Apply",
        "Withdraw",
        "Update",
      ],
    },
    module: {
      type: String,
      required: true,
      enum: [
        "Employees",
        "Trainees",
        "Departments",
        "Teams",
        "Clients",
        "Projects",
        "Tasks",
        "Leaves",
        "Recruitment",
        "Applicants",
        "Reports",
        "Notifications",
        "Users",
        "Roles",
        "Activity Logs",
        "Auth",
      ],
    },
    description: {
      type: String,
      required: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    ipAddress: {
      type: String,
      default: "",
    },
    userAgent: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
activityLogSchema.index({ user: 1, createdAt: -1 });
activityLogSchema.index({ module: 1, createdAt: -1 });
activityLogSchema.index({ action: 1, createdAt: -1 });
activityLogSchema.index({ role: 1, createdAt: -1 });

module.exports = mongoose.model("ActivityLog", activityLogSchema);
