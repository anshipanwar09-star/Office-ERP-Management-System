const mongoose = require("mongoose");

const salarySchema = new mongoose.Schema(
  {
    // Employee Reference
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Salary Period Information
    salaryMonth: {
      type: String, // Format: "January 2026"
      required: true,
    },
    payPeriod: {
      type: String, // Format: "1-31 January 2026"
      required: true,
    },
    paymentDate: {
      type: Date,
      default: null,
    },

    // Salary Components
    earnings: {
      basicSalary: { type: Number, default: 0 },
      houseRentAllowance: { type: Number, default: 0 },
      specialAllowance: { type: Number, default: 0 },
      conveyanceAllowance: { type: Number, default: 0 },
      medicalAllowance: { type: Number, default: 0 },
      performanceBonus: { type: Number, default: 0 },
      otherAllowances: { type: Number, default: 0 },
    },

    deductions: {
      providentFund: { type: Number, default: 0 },
      professionalTax: { type: Number, default: 0 },
      incomeTax: { type: Number, default: 0 },
      leaveDeduction: { type: Number, default: 0 },
      lateAttendanceDeduction: { type: Number, default: 0 },
      otherDeductions: { type: Number, default: 0 },
    },

    // Calculated Fields
    grossSalary: {
      type: Number,
      default: 0,
    },
    totalDeductions: {
      type: Number,
      default: 0,
    },
    netSalary: {
      type: Number,
      default: 0,
    },

    // Payment Information
    paymentStatus: {
      type: String,
      enum: ["Credited", "Pending", "Failed"],
      default: "Pending",
    },
    paymentMethod: {
      type: String,
      enum: ["Bank Transfer", "Cash", "Cheque", "UPI"],
      default: "Bank Transfer",
    },
    transactionReference: {
      type: String,
      default: "",
    },

    // Additional Information
    year: {
      type: Number,
      required: true,
    },
    month: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

// Calculate gross salary, total deductions, and net salary before saving
salarySchema.pre("save", function (next) {
  // Calculate gross salary (sum of all earnings)
  this.grossSalary = 
    this.earnings.basicSalary +
    this.earnings.houseRentAllowance +
    this.earnings.specialAllowance +
    this.earnings.conveyanceAllowance +
    this.earnings.medicalAllowance +
    this.earnings.performanceBonus +
    this.earnings.otherAllowances;

  // Calculate total deductions (sum of all deductions)
  this.totalDeductions = 
    this.deductions.providentFund +
    this.deductions.professionalTax +
    this.deductions.incomeTax +
    this.deductions.leaveDeduction +
    this.deductions.lateAttendanceDeduction +
    this.deductions.otherDeductions;

  // Calculate net salary
  this.netSalary = this.grossSalary - this.totalDeductions;

  next();
});

// Index for efficient queries
salarySchema.index({ employee: 1, salaryMonth: 1 });
salarySchema.index({ user: 1, salaryMonth: 1 });
salarySchema.index({ year: 1, month: 1 });

module.exports = mongoose.model("Salary", salarySchema);