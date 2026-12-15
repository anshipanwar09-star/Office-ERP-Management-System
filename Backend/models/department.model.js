const mongoose = require("mongoose");
const { generateDepartmentBasedId, getDepartmentCode } = require("../utils/idGenerator");

const departmentSchema = new mongoose.Schema(
  {
    departmentId: {
      type: String,
      unique: true,
      index: true,
    },
    name: { type: String, required: true, unique: true },

    departmentCode: {
      type: String,
      unique: true,
      sparse: true,
    },

    description: { type: String },

    employees: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Employee" }
    ],

    head: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee"
    },

    status: { type: Boolean, default: true }, 

    projects: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Project" }
    ]
  },
  { timestamps: true }
);

/**
 * Generate Department ID in format: DEP-{DEPT_CODE}-{SEQUENCE}
 * Example: DEP-HR-001, DEP-DEV-001
 */
departmentSchema.pre("save", async function(next) {
  // Only generate departmentId if it's not already set and this is a new document
  if (this.isNew && !this.departmentId) {
    try {
      // Get department code from name
      const deptCode = getDepartmentCode(this.name);
      
      // Set departmentCode field
      this.departmentCode = deptCode;
      
      // Count existing departments with this code
      const count = await mongoose.model("Department").countDocuments({
        departmentCode: deptCode,
      });
      
      const nextNumber = count + 1;
      const paddedSequence = String(nextNumber).padStart(3, "0");
      
      this.departmentId = `DEP-${deptCode}-${paddedSequence}`;
    } catch (error) {
      console.error("Error generating department ID:", error);
      // Fallback
      this.departmentId = `DEP-GEN-${Date.now()}`;
    }
  }
  
  next();
});

module.exports = mongoose.model("Department", departmentSchema);
