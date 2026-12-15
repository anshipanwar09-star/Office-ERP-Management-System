/**
 * Unified ID Migration Script
 * 
 * Migrates existing records to use the new unified ID generation system:
 * - Department IDs: DEP-{DEPT_CODE}-{SEQUENCE}
 * - Team IDs: TEAM-{DEPT_CODE}-{SEQUENCE}
 * 
 * Usage:
 * node Backend/scripts/migrateUnifiedIds.js
 */

const mongoose = require("mongoose");
const Department = require("../models/department.model");
const Team = require("../models/team.model");
const { getDepartmentCode } = require("../utils/idGenerator");

// MongoDB connection string
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/office-erp";

/**
 * Get department code from department name
 */
function getDeptCode(departmentName) {
  if (!departmentName) return 'GEN';
  
  const normalizedName = departmentName.toLowerCase().trim();
  
  const DEPARTMENT_CODES = {
    'software development': 'DEV',
    'development': 'DEV',
    'engineering': 'ENG',
    'quality assurance': 'QA',
    'qa': 'QA',
    'human resources': 'HR',
    'hr': 'HR',
    'finance': 'FIN',
    'marketing': 'MKT',
    'sales': 'SAL',
    'design': 'DES',
    'it support': 'IT',
    'operations': 'OPS',
    'administration': 'ADM',
  };
  
  if (DEPARTMENT_CODES[normalizedName]) {
    return DEPARTMENT_CODES[normalizedName];
  }
  
  for (const [key, code] of Object.entries(DEPARTMENT_CODES)) {
    if (normalizedName.includes(key) || key.includes(normalizedName)) {
      return code;
    }
  }
  
  const generatedCode = normalizedName
    .replace(/[^a-z]/g, '')
    .substring(0, 3)
    .toUpperCase();
  
  return generatedCode || 'GEN';
}

/**
 * Migrate Department IDs
 */
async function migrateDepartmentIds() {
  console.log("\n=== Migrating Department IDs ===");
  
  // Find departments without proper departmentId
  const departmentsWithoutId = await Department.find({
    $or: [
      { departmentId: { $exists: false } },
      { departmentId: null },
      { departmentId: "" },
      { departmentId: { $not: /^DEP-[A-Z]{3}-\d{3}$/ } }
    ]
  });

  console.log(`Found ${departmentsWithoutId.length} departments without proper IDs`);

  if (departmentsWithoutId.length === 0) {
    console.log("All departments already have proper IDs");
    return;
  }

  // Group by department code
  const deptGroups = {};
  for (const dept of departmentsWithoutId) {
    const code = getDeptCode(dept.name);
    if (!deptGroups[code]) {
      deptGroups[code] = [];
    }
    deptGroups[code].push(dept);
  }

  let totalUpdated = 0;
  for (const [code, departments] of Object.entries(deptGroups)) {
    console.log(`\nProcessing departments with code: ${code} (${departments.length} departments)`);
    
    // Get next sequence for this code
    const existingCount = await Department.countDocuments({
      departmentCode: code,
      departmentId: { $regex: `^DEP-${code}-` }
    });
    
    const startSequence = existingCount + 1;
    console.log(`Starting sequence: ${startSequence}`);

    for (let i = 0; i < departments.length; i++) {
      const dept = departments[i];
      const sequence = startSequence + i;
      const paddedSequence = String(sequence).padStart(3, "0");
      const newId = `DEP-${code}-${paddedSequence}`;

      // Check if ID already exists
      const existing = await Department.findOne({ departmentId: newId });
      if (existing) {
        console.warn(`⚠️  ID ${newId} already exists. Skipping: ${dept.name}`);
        continue;
      }

      await Department.findByIdAndUpdate(dept._id, {
        departmentId: newId,
        departmentCode: code
      });
      
      console.log(`✓ Updated: ${dept.name} → ${newId}`);
      totalUpdated++;
    }
  }

  console.log(`\n✅ Department migration complete. Updated: ${totalUpdated}`);
}

/**
 * Migrate Team IDs
 */
async function migrateTeamIds() {
  console.log("\n=== Migrating Team IDs ===");
  
  // Find teams without proper teamId
  const teamsWithoutId = await Team.find({
    $or: [
      { teamId: { $exists: false } },
      { teamId: null },
      { teamId: "" },
      { teamId: { $not: /^TEAM-[A-Z]{3}-\d{3}$/ } }
    ]
  });

  console.log(`Found ${teamsWithoutId.length} teams without proper IDs`);

  if (teamsWithoutId.length === 0) {
    console.log("All teams already have proper IDs");
    return;
  }

  // Group by department
  const teamGroups = {};
  for (const team of teamsWithoutId) {
    const deptId = team.department?.toString();
    if (!deptId) {
      console.warn(`⚠️  Team "${team.name}" has no department. Skipping.`);
      continue;
    }
    if (!teamGroups[deptId]) {
      teamGroups[deptId] = [];
    }
    teamGroups[deptId].push(team);
  }

  let totalUpdated = 0;
  for (const [deptId, teams] of Object.entries(teamGroups)) {
    const department = await Department.findById(deptId);
    if (!department) {
      console.warn(`⚠️  Department ${deptId} not found. Skipping ${teams.length} teams.`);
      continue;
    }

    const code = getDeptCode(department.name);
    console.log(`\nProcessing teams for department: ${department.name} (${teams.length} teams)`);
    
    // Find all existing teams with this department code (including deleted ones)
    // This ensures we never reuse sequence numbers
    const pattern = new RegExp(`^TEAM-${code}-(\\d{3})$`);
    const existingTeams = await Team.find({
      teamId: pattern
    }).sort({ createdAt: -1 });
    
    let startSequence = 1;
    if (existingTeams.length > 0) {
      const lastTeam = existingTeams[0];
      const match = lastTeam.teamId.match(pattern);
      if (match) {
        const lastSequence = parseInt(match[1], 10);
        startSequence = lastSequence + 1;
      }
    }
    
    console.log(`Starting sequence: ${startSequence}`);

    for (let i = 0; i < teams.length; i++) {
      const team = teams[i];
      const sequence = startSequence + i;
      const paddedSequence = String(sequence).padStart(3, "0");
      const newId = `TEAM-${code}-${paddedSequence}`;

      // Check if ID already exists
      const existing = await Team.findOne({ teamId: newId });
      if (existing) {
        console.warn(`⚠️  ID ${newId} already exists. Skipping: ${team.name}`);
        continue;
      }

      await Team.findByIdAndUpdate(team._id, { teamId: newId });
      
      console.log(`✓ Updated: ${team.name} → ${newId}`);
      totalUpdated++;
    }
  }

  console.log(`\n✅ Team migration complete. Updated: ${totalUpdated}`);
}

/**
 * Main migration function
 */
async function migrateUnifiedIds() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("Connected successfully");

    // Migrate Department IDs
    await migrateDepartmentIds();

    // Migrate Team IDs
    await migrateTeamIds();

    // Summary
    const totalDepts = await Department.countDocuments();
    const deptsWithId = await Department.countDocuments({
      departmentId: { $regex: /^DEP-[A-Z]{3}-\d{3}$/ }
    });
    
    const totalTeams = await Team.countDocuments();
    const teamsWithId = await Team.countDocuments({
      teamId: { $regex: /^TEAM-[A-Z]{3}-\d{3}$/ }
    });

    console.log("\n=== Migration Summary ===");
    console.log(`Departments: ${deptsWithId}/${totalDepts} have proper IDs`);
    console.log(`Teams: ${teamsWithId}/${totalTeams} have proper IDs`);
    console.log("\n✅ Migration completed successfully!");

  } catch (error) {
    console.error("❌ Migration failed:", error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("\nDisconnected from MongoDB");
    process.exit(0);
  }
}

// Run the migration
if (require.main === module) {
  migrateUnifiedIds();
}

module.exports = { migrateUnifiedIds };