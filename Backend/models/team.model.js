const mongoose = require("mongoose");
const { generateDepartmentBasedId, getDepartmentCode } = require("../utils/idGenerator");

const teamSchema = new mongoose.Schema({
  teamId: {
    type: String,
    unique: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500,
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Department",
    required: true,
  },
  teamLead: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee",
    required: true,
  },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: "Employee" }],
  projects: [{ type: mongoose.Schema.Types.ObjectId, ref: "Project" }],
  status: {
    type: String,
    enum: ["Active", "On Hold", "Completed", "Archived"],
    default: "Active",
  },
  priority: {
    type: String,
    enum: ["High", "Medium", "Low"],
    default: "Medium",
  },
  startDate: {
    type: Date,
  },
  endDate: {
    type: Date,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
  deletedAt: {
    type: Date,
  },
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  restoredAt: {
    type: Date,
  },
  restoredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
}, {
  timestamps: true,
});

// Compound index for unique team name within department (excluding deleted teams)
teamSchema.index({ name: 1, department: 1 }, { 
  unique: true, 
  partialFilterExpression: { isDeleted: false } 
});

/**
 * Generate Team ID in format: TEAM-{DEPARTMENT_CODE}-{SEQUENCE_NUMBER}
 * Example: TEAM-DEV-001, TEAM-HR-001
 * 
 * Logic:
 * 1. Find all teams for this department with IDs matching TEAM-{DEPT_CODE}-*
 * 2. Extract the numeric part from the highest ID
 * 3. Increment by 1
 * 4. Pad with leading zeros (3 digits)
 * 5. Never reuse numbers, even if teams are deleted
 */
teamSchema.pre("save", async function(next) {
  // Only generate teamId if it's not already set
  if (this.isNew && !this.teamId) {
    try {
      // Fetch department to get the code
      const department = await mongoose.model("Department").findById(this.department);
      
      if (!department) {
        throw new Error("Department not found");
      }

      // Get department code
      const deptCode = getDepartmentCode(department.name);
      
      // Find all teams with IDs matching the pattern for this department
      // This includes deleted teams to ensure we never reuse numbers
      const pattern = new RegExp(`^TEAM-${deptCode}-(\\d{3})$`);
      const existingTeams = await mongoose.model("Team").find({
        teamId: pattern
      }).sort({ createdAt: -1 });

      let nextNumber = 1;

      if (existingTeams.length > 0) {
        // Extract the highest sequence number from existing IDs
        const lastTeam = existingTeams[0];
        const match = lastTeam.teamId.match(pattern);
        if (match) {
          const lastSequence = parseInt(match[1], 10);
          nextNumber = lastSequence + 1;
        }
      }

      // Format sequence number with leading zeros (3 digits)
      const paddedSequence = String(nextNumber).padStart(3, "0");
      
      // Generate team ID
      this.teamId = `TEAM-${deptCode}-${paddedSequence}`;
      
      console.log(`Generated Team ID: ${this.teamId} for department: ${department.name} (sequence: ${nextNumber})`);
    } catch (error) {
      console.error("Error generating team ID:", error);
      // Fallback to a generic ID if generation fails
      this.teamId = `TEAM-GEN-${Date.now()}`;
    }
  }
  
  next();
});

module.exports = mongoose.model("Team", teamSchema);
