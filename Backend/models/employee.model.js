const mongoose = require("mongoose");
const Department = require("../models/department.model");

const employeeSchema = new mongoose.Schema(
  {
    // Basic Details
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    employeeId: {
      type: String,
      unique: true,
      required: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },
    date_of_joining: {
      type: Date,
      default: Date.now,
      required: true,
    },

    // Professional Details
    experience: { type: Number, default: 0 }, // in years
    skills: [{ type: String }],
    domain: { type: String },
    certifications: [{ name: String, issued_by: String, date: Date }],
    tasks: [{ type: mongoose.Schema.Types.ObjectId, ref: "Task" }],

    // Work Details
    shift: { type: String, enum: ["Morning", "Evening", "Night", "General"] },
    work_location: { type: String },
    status: {
      type: String,
      enum: ["Active", "On Leave", "Resigned", "Terminated"],
      default: "Active",
    },
    exitDate: {
      type: Date,
      default: null,
    },

    exitReason: {
      type: String,
      default: "",
    },

    // Documents
    documents: [
      {
        documentType: {
          type: String,
          required: true,
        },

        originalName: {
          type: String,
          required: true,
        },

        fileName: {
          type: String,
          required: true,
        },

        fileUrl: {
          type: String,
          required: true,
        },

        mimeType: String,

        fileSize: Number,

        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    account: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
    },

    payroll: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

employeeSchema.post("save", async function (doc, next) {
  if (doc.department) {
    await Department.findByIdAndUpdate(doc.department, {
      $addToSet: { employees: doc._id },
    });
  }
  next();
});

module.exports = mongoose.model("Employee", employeeSchema);
