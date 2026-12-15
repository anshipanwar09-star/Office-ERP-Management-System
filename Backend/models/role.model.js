const mongoose = require("mongoose");

const permissionCategorySchema = {
  view: { type: Boolean, default: false },
  create: { type: Boolean, default: false },
  edit: { type: Boolean, default: false },
  delete: { type: Boolean, default: false },
};

const roleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      enum: ["Admin", "HR", "Manager", "Employee", "CEO"],
    },
    description: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
    permissions: {
      employees: permissionCategorySchema,
      trainees: permissionCategorySchema,
      departments: permissionCategorySchema,
      teams: permissionCategorySchema,
      clients: permissionCategorySchema,
      projects: permissionCategorySchema,
      tasks: permissionCategorySchema,
      leaves: permissionCategorySchema,
      recruitment: permissionCategorySchema,
      applicants: permissionCategorySchema,
      reports: permissionCategorySchema,
      notifications: permissionCategorySchema,
      users: permissionCategorySchema,
      roles: permissionCategorySchema,
      activityLogs: permissionCategorySchema,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Role", roleSchema);
