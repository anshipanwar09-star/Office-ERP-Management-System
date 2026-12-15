/**
 * Migration Script: Generate Team IDs for Existing Teams
 * 
 * This script will:
 * 1. Find all teams without a teamId
 * 2. Generate proper Team IDs using the new format: TEAM-{DEPARTMENT_CODE}-{SEQUENCE_NUMBER}
 * 3. Update each team with the generated ID
 * 4. Ensure sequence numbers are correct per department
 * 
 * Usage:
 * node Backend/scripts/migrateTeamIds.js
 */

const mongoose = require("mongoose");
const Team = require("../models/team.model");
const Department = require("../models/department.model");
const { getDepartmentCode } = require("../utils/departmentCodes");

// MongoDB connection string - update this to match your config
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/office-erp";

/**
 * Get the next available sequence number for a department
 * Counts both existing teams with proper IDs and teams without IDs
 * Returns the next sequence number (starts from 1 if no teams exist)
 */
async function getNextSequenceForDepartment(departmentId) {
  // Find all teams for this department (including those without proper IDs)
  const allTeams = await Team.find({ department: departmentId });
  
  // Extract sequence numbers from existing proper team IDs
  const existingSequences = allTeams
    .filter(team => team.teamId && team.teamId.match(/^TEAM-[A-Z]{3}-\d{3}$/))
    .map(team => {
      const match = team.teamId.match(/^TEAM-[A-Z]{3}-(\d{3})$/);
      return match ? parseInt(match[1], 10) : 0;
    });
  
  // Find the maximum sequence number, or 0 if none exist
  const maxSequence = existingSequences.length > 0 ? Math.max(...existingSequences) : 0;
  
  // Return next sequence (1 if no teams, otherwise max + 1)
  return maxSequence + 1;
}

/**
 * Generate a unique Team ID for a team
 */
async function generateTeamIdForTeam(team, sequenceNumber) {
  try {
    const department = await Department.findById(team.department);
    if (!department) {
      console.error(`Department not found for team: ${team.name}`);
      return null;
    }

    const deptCode = getDepartmentCode(department.name);
    const paddedSequence = String(sequenceNumber).padStart(3, "0");
    
    return `TEAM-${deptCode}-${paddedSequence}`;
  } catch (error) {
    console.error(`Error generating Team ID for team ${team.name}:`, error);
    return null;
  }
}

/**
 * Main migration function
 */
async function migrateTeamIds() {
  try {
    // Connect to MongoDB
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("Connected successfully");

    // Find all teams without a teamId or with invalid teamId format
    const teamsWithoutId = await Team.find({
      $or: [
        { teamId: { $exists: false } },
        { teamId: null },
        { teamId: "" },
        { teamId: { $not: /^TEAM-[A-Z]{3}-\d{3}$/ } }
      ]
    });

    console.log(`Found ${teamsWithoutId.length} teams without proper Team IDs`);

    if (teamsWithoutId.length === 0) {
      console.log("No teams need migration. All teams already have proper Team IDs.");
      return;
    }

    // Group teams by department
    const teamsByDepartment = {};
    for (const team of teamsWithoutId) {
      const deptId = team.department.toString();
      if (!teamsByDepartment[deptId]) {
        teamsByDepartment[deptId] = [];
      }
      teamsByDepartment[deptId].push(team);
    }

    console.log(`Teams to migrate across ${Object.keys(teamsByDepartment).length} departments`);

    // Process each department
    let totalUpdated = 0;
    for (const [deptId, teams] of Object.entries(teamsByDepartment)) {
      console.log(`\nProcessing department: ${deptId} (${teams.length} teams)`);
      
      // Get starting sequence number for this department
      const startSequence = await getNextSequenceForDepartment(deptId);
      console.log(`Starting sequence number: ${startSequence}`);

      // Generate and update Team IDs
      for (let i = 0; i < teams.length; i++) {
        const team = teams[i];
        const sequenceNumber = startSequence + i;
        const newTeamId = await generateTeamIdForTeam(team, sequenceNumber);

        if (newTeamId) {
          // Check if the generated ID already exists (shouldn't happen, but safety check)
          const existingTeam = await Team.findOne({ teamId: newTeamId });
          if (existingTeam) {
            console.warn(`⚠️  Team ID ${newTeamId} already exists. Skipping team: ${team.name}`);
            continue;
          }

          // Update the team
          await Team.findByIdAndUpdate(team._id, { teamId: newTeamId });
          console.log(`✓ Updated team "${team.name}" with ID: ${newTeamId}`);
          totalUpdated++;
        } else {
          console.error(`✗ Failed to generate ID for team: ${team.name}`);
        }
      }
    }

    console.log(`\n✅ Migration completed successfully!`);
    console.log(`Total teams updated: ${totalUpdated}`);

    // Summary report
    const allTeams = await Team.find();
    const teamsWithProperId = allTeams.filter(t => t.teamId && t.teamId.match(/^TEAM-[A-Z]{3}-\d{3}$/));
    console.log(`Total teams in database: ${allTeams.length}`);
    console.log(`Teams with proper Team IDs: ${teamsWithProperId.length}`);

  } catch (error) {
    console.error("❌ Migration failed:", error);
    process.exit(1);
  } finally {
    // Close MongoDB connection
    await mongoose.disconnect();
    console.log("\nDisconnected from MongoDB");
    process.exit(0);
  }
}

// Run the migration
if (require.main === module) {
  migrateTeamIds();
}

module.exports = { migrateTeamIds };