const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    // Unique Task ID (e.g., "TASK-2026-0001")
    taskId: {
      type: String,
      unique: true,
      required: true,
      trim: true,
      uppercase: true,
    },

    // Existing fields - maintained for backward compatibility
    title: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    description: {
      type: String,
      trim: true,
      lowercase: true,
    },
    instructions: {
      type: String,
      trim: true,
      lowercase: true,
    },
    attachments: {
      type: [String],
      default: [],
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    tags: {
      type: [String],
      lowercase: true,
      default: [],
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },
    status: {
      type: String,
      enum: [
        "draft",
        "assigned",
        "accepted",
        "in progress",
        "under review",
        "completed",
        "on hold",
        "cancelled",
        "revision required",
        "overdue",
        "pending", // Kept for backward compatibility
      ],
      default: "draft",
      lowercase: true,
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
      lowercase: true,
    },
    deadline: {
      type: Date,
    },
    completed_at: {
      type: Date,
    },
    subtasks: [
      {
        employee: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Employee",
          required: true,
        },
        name: {
          type: String,
          required: true,
          trim: true,
          lowercase: true,
        },
        progress: {
          type: Number,
          min: 0,
          max: 100,
          default: 0,
        },
        description: {
          type: String,
          required: true,
          trim: true,
          lowercase: true,
        },
      },
    ],

    // New enterprise fields
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },
    category: {
      type: String,
      trim: true,
      lowercase: true,
    },
    assignedTo: [
      {
        type: mongoose.Schema.Types.ObjectId,
        refPath: "assignedToModel",
      },
    ],
    assignedToModel: {
      type: String,
      enum: ["Employee", "Trainee", "Intern"],
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    approvalRequired: {
      type: Boolean,
      default: false,
    },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      lowercase: true,
    },
    startDate: {
      type: Date,
    },
    dueDate: {
      type: Date,
    },
    estimatedHours: {
      type: Number,
      min: 0,
      default: 0,
    },
    checklist: [
      {
        title: {
          type: String,
          required: true,
          trim: true,
        },
        completed: {
          type: Boolean,
          default: false,
        },
        completedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        completedAt: {
          type: Date,
        },
      },
    ],
    comments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Comment",
      },
    ],
    activityTimeline: [
      {
        action: {
          type: String,
          required: true,
          trim: true,
        },
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
        details: {
          type: mongoose.Schema.Types.Mixed,
        },
      },
    ],
    completionDate: {
      type: Date,
    },
    reminder: {
      enabled: {
        type: Boolean,
        default: false,
      },
      date: {
        type: Date,
      },
      message: {
        type: String,
        trim: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance optimization
taskSchema.index({ status: 1 });
taskSchema.index({ priority: 1 });
taskSchema.index({ department: 1 });
taskSchema.index({ assignedTo: 1 });
taskSchema.index({ assignedBy: 1 });
taskSchema.index({ reviewer: 1 });
taskSchema.index({ team: 1 });
taskSchema.index({ dueDate: 1 });
taskSchema.index({ deadline: 1 });
taskSchema.index({ createdAt: -1 });
taskSchema.index({ updatedAt: -1 });
taskSchema.index({ status: 1, priority: 1 });
taskSchema.index({ department: 1, status: 1 });
taskSchema.index({ assignedTo: 1, status: 1 });

// Pre-save middleware to automatically set completionDate when status is completed
taskSchema.pre("save", function (next) {
  if (this.status === "completed" && !this.completionDate) {
    this.completionDate = new Date();
    this.completed_at = new Date(); // Maintain backward compatibility
  }
  if (this.status !== "completed" && this.completionDate) {
    this.completionDate = undefined;
    this.completed_at = undefined;
  }
  next();
});

// Virtual for checking if task is overdue
taskSchema.virtual("isOverdue").get(function () {
  const due = this.dueDate || this.deadline;
  if (!due) return false;
  return new Date() > due && this.status !== "completed";
});

// Ensure virtuals are included in JSON
taskSchema.set("toJSON", { virtuals: true });
taskSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Task", taskSchema);
