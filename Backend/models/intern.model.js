const mongoose = require("mongoose");

const internSchema = new mongoose.Schema(
  {
    traineeId: {
      type: String,
      unique: true,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    position: {
      type: String,
      required: true,
      trim: true,
    },
    department: {
      type: String,
      trim: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
    },
    mentor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
    },
    mentorName: {
      type: String,
      trim: true,
    },
    trainingPeriod: {
      type: Number, // in months
      default: 3,
    },
    status: {
      type: String,
      enum: ["Active", "Completed", "Terminated", "On Hold", "Archived"],
      default: "Active",
    },
    previousStatus: {
      type: String,
      trim: true,
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    temporaryPassword: {
      type: String,
    },
    passwordResetRequired: {
      type: Boolean,
      default: true,
    },
    skills: [{
      type: String,
      trim: true,
    }],
    notes: {
      type: String,
      trim: true,
    },
    completedDate: {
      type: Date,
    },
    terminationReason: {
      type: String,
      trim: true,
    },
    
    // Soft Delete Fields
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    
    // Audit Trail
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    updatedAt: {
      type: Date,
      default: null,
    },
    archivedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    archivedAt: {
      type: Date,
      default: null,
    },
    restoredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    restoredAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: false, // We're managing timestamps manually
  }
);

module.exports = mongoose.model("Intern", internSchema);
