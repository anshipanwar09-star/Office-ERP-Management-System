/**
 * Migration script to add departmentId to existing departments
 * Run this script to update departments that were created before the departmentId generation was implemented
 */

const mongoose = require("mongoose");
const { getDepartmentCode } = require("../utils/idGenerator");

async function migrateDepartmentIds() {
  try {
    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/erpdb";
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    const Department = require("../models/department.model");

    // Find all departments without departmentId
    const departmentsWithoutId = await Department.find({ departmentId: { $exists: false } });
    console.log(`Found ${departmentsWithoutId.length} departments without departmentId`);

    if (departmentsWithoutId.length === 0) {
      console.log("All departments already have departmentId. No migration needed.");
      process.exit(0);
    }

    // Process each department
    for (const dept of departmentsWithoutId) {
      try {
        // Get department code from name
        const deptCode = getDepartmentCode(dept.name);
        
        // Count existing departments with this code (including ones with departmentId)
        const count = await Department.countDocuments({
          departmentCode: deptCode,
        });
        
        const nextNumber = count + 1;
        const paddedSequence = String(nextNumber).padStart(3, "0");
        
        const departmentId = `DEP-${deptCode}-${paddedSequence}`;
        
        // Update the department
        await Department.findByIdAndUpdate(dept._id, {
          departmentId: departmentId,
          departmentCode: deptCode
        });
        
        console.log(`Updated department "${dept.name}" with departmentId: ${departmentId}`);
      } catch (error) {
        console.error(`Error updating department "${dept.name}":`, error);
      }
    }

    console.log("Migration completed successfully");
    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

migrateDepartmentIds();