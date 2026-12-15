const Team = require("../models/team.model");
const Department = require("../models/department.model");
const User = require("../models/user.model");
const Employee = require("../models/employee.model");
const Notification = require("../models/notification.model");
const notificationController = require("./notification.controller");

// Helper function to create notifications
const createNotification = async (
  title,
  description,
  type = "team",
  audience = "All Employees",
) => {
  try {
    await Notification.create({
      title,
      description,
      type,
      audience,
    });
  } catch (error) {
    console.error("Error creating notification:", error);
  }
};

// Helper function to create activity log
const createActivityLog = async (action, description, userId, teamId) => {
  try {
    // For now, just log to console. In production, you'd create an ActivityLog model
    console.log(
      `Activity: ${action} - ${description} - User: ${userId} - Team: ${teamId}`,
    );
  } catch (error) {
    console.error("Error creating activity log:", error);
  }
};

const createTeam = async (req, res) => {
  try {
    console.log("=== Create Team Request ===");
    console.log("Request body:", req.body);
    console.log("User:", req.user);

    const {
      name,
      description,
      department,
      teamLead,
      members,
      projects,
      status,
      priority,
      startDate,
      endDate,
    } = req.body;
    const userId = req.user?._id;

    // Validation
    if (!name || !department || !teamLead) {
      console.log("Validation failed: Missing required fields");
      return res
        .status(400)
        .json({ message: "Name, Department, and Team Lead are required." });
    }

    if (description && description.length > 500) {
      console.log("Validation failed: Description too long");
      return res
        .status(400)
        .json({ message: "Description must be less than 500 characters." });
    }

    // Members validation - allow empty array, will default to team lead
    if (members && members.length > 25) {
      console.log("Validation failed: Too many members");
      return res
        .status(400)
        .json({ message: "Maximum 25 members allowed per team." });
    }

    console.log("Looking up department:", department);
    const dept = await Department.findById(department);
    if (!dept) {
      console.log("Department not found:", department);
      return res.status(400).json({ message: "Department not found." });
    }
    console.log("Department found:", dept.name);

    console.log("Looking up team lead:", teamLead);
    const lead = await Employee.findById(teamLead);
    if (!lead) {
      console.log("Team lead not found:", teamLead);
      return res.status(400).json({ message: "Team lead not found." });
    }
    console.log("Team lead found:", lead.user?.name);

    // Check for duplicate team name within department
    console.log("Checking for duplicate team name...");
    const existingTeam = await Team.findOne({
      name: name.trim(),
      department,
      isDeleted: false,
    });
    if (existingTeam) {
      console.log("Duplicate team name found:", existingTeam.name);
      return res
        .status(400)
        .json({
          message: "A team with this name already exists in this department.",
        });
    }

    // Ensure team lead is included in members
    // If members array is provided, merge with team lead and remove duplicates
    // If not provided, default to just the team lead
    const finalMembers =
      members && members.length > 0
        ? [...new Set([...members, teamLead])]
        : [teamLead];

    console.log("Final members:", finalMembers);

    console.log("Creating team document...");
    const newTeam = new Team({
      name: name.trim(),
      description,
      department,
      teamLead,
      members: finalMembers,
      projects: projects || [],
      status: status || "Active",
      priority: priority || "Medium",
      startDate: startDate || null,
      endDate: endDate || null,
      createdBy: userId,
      updatedBy: userId,
    });

    console.log("Saving team to database...");
    await newTeam.save();
    console.log("Team saved successfully. Generated teamId:", newTeam.teamId);

    await notificationController.createTaskNotification(
      userId,
      "team_created",
      "New Team Created",
      `Team "${newTeam.name}" was created by ${req.user?.name || "Admin"}.`,
      null,
      { teamId: newTeam._id, teamName: newTeam.name, department: dept.name },
    ).catch((error) => console.error("Could not notify admin about team creation:", error.message));

    // Create activity log (don't await - fire and forget)
    createActivityLog(
      "TEAM_CREATED",
      `Team "${name}" created by ${req.user?.name || "Admin"}`,
      userId,
      newTeam._id,
    );

    // Create notification for team creation (don't await - fire and forget)
    createNotification(
      `New Team Created: ${name}`,
      `Team "${name}" has been created in ${dept.name} department.`,
      "team",
      "All Employees",
    );

    // Create notification for team lead (don't await - fire and forget)
    createNotification(
      `You have been assigned as Team Lead`,
      `You have been assigned as the team lead for "${name}".`,
      "team",
      "Specific Employee",
    );

    // Create notifications for team members (don't await - fire and forget)
    if (finalMembers && finalMembers.length > 0) {
      createNotification(
        `Added to Team: ${name}`,
        `You have been added to the team "${name}".`,
        "team",
        "Specific Employee",
      );
    }

    console.log("Populating team...");
    const populatedTeam = await Team.findById(newTeam._id)
      .populate("department", "name")
      .populate({
        path: "teamLead",
        populate: { path: "user", select: "name email avatar employeeId" },
      })
      .populate({
        path: "members",
        populate: [
          { path: "user", select: "name email avatar employeeId" },
          { path: "department", select: "name" },
        ],
      })
      .populate({
        path: "projects",
        populate: { path: "client", select: "name" },
      })
      .populate("createdBy", "name")
      .populate("updatedBy", "name");

    console.log("Sending success response");
    res
      .status(201)
      .json({ message: "Team created successfully", team: populatedTeam });
  } catch (err) {
    console.error("=== Create Team Error ===");
    console.error("Error:", err);
    console.error("Error message:", err.message);
    console.error("Error name:", err.name);
    console.error("Error code:", err.code);

    if (err.code === 11000) {
      console.error("Duplicate key error");
      res
        .status(400)
        .json({
          message: "A team with this name already exists in this department.",
        });
    } else {
      res
        .status(500)
        .json({ message: "Error creating team", error: err.message });
    }
  }
};

const getAllTeams = async (req, res) => {
  try {
    const includeArchived = req.query.includeArchived === "true";
    const query = includeArchived ? {} : { isDeleted: false };

    const teams = await Team.find(query)
      .populate("department", "name")
      .populate({
        path: "teamLead",
        populate: { path: "user", select: "name email avatar employeeId" },
      })
      .populate({
        path: "members",
        populate: [
          { path: "user", select: "name email avatar employeeId" },
          { path: "department", select: "name" },
        ],
      })
      .populate({
        path: "projects",
        populate: { path: "client", select: "name" },
      })
      .populate("createdBy", "name")
      .populate("updatedBy", "name")
      .populate("deletedBy", "name")
      .populate("restoredBy", "name")
      .sort({ createdAt: -1 });

    res.json({ teams });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Error fetching teams", error: err.message });
  }
};

const getTeamById = async (req, res) => {
  try {
    const { id } = req.params;
    const team = await Team.findById(id)
      .populate("department", "name")
      .populate({
        path: "teamLead",
        populate: { path: "user", select: "name email avatar employeeId" },
      })
      .populate({
        path: "members",
        populate: [
          { path: "user", select: "name email avatar employeeId" },
          { path: "department", select: "name" },
        ],
      })
      .populate({
        path: "projects",
        populate: { path: "client", select: "name" },
      })
      .populate("createdBy", "name")
      .populate("updatedBy", "name")
      .populate("deletedBy", "name")
      .populate("restoredBy", "name");

    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    res.json({ team });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Error fetching team", error: err.message });
  }
};

const updateTeam = async (req, res) => {
  try {
    console.log("=== Update Team Request ===");
    console.log("Team ID:", req.params.id);
    console.log("Request body:", req.body);
    console.log("User:", req.user);

    const { id } = req.params;
    const {
      name,
      description,
      department,
      teamLead,
      members,
      projects,
      status,
      priority,
      startDate,
      endDate,
    } = req.body;
    const userId = req.user?._id;

    // Find existing team
    const existingTeam = await Team.findById(id);
    if (!existingTeam) {
      console.log("Team not found:", id);
      return res.status(404).json({ message: "Team not found" });
    }

    // Validation
    if (!name || !department || !teamLead) {
      console.log("Validation failed: Missing required fields");
      return res
        .status(400)
        .json({ message: "Name, Department, and Team Lead are required." });
    }

    if (description && description.length > 500) {
      console.log("Validation failed: Description too long");
      return res
        .status(400)
        .json({ message: "Description must be less than 500 characters." });
    }

    if (members && members.length > 25) {
      console.log("Validation failed: Too many members");
      return res
        .status(400)
        .json({ message: "Maximum 25 members allowed per team." });
    }

    if (members && members.length === 0) {
      console.log("Validation failed: At least one member required");
      return res
        .status(400)
        .json({ message: "At least one team member is required." });
    }

    console.log("Looking up department:", department);
    const dept = await Department.findById(department);
    if (!dept) {
      console.log("Department not found:", department);
      return res.status(400).json({ message: "Department not found." });
    }
    console.log("Department found:", dept.name);

    console.log("Looking up team lead:", teamLead);
    const lead = await Employee.findById(teamLead);
    if (!lead) {
      console.log("Team lead not found:", teamLead);
      return res.status(400).json({ message: "Team lead not found." });
    }
    console.log("Team lead found:", lead.user?.name);

    // Check for duplicate team name within department (excluding current team)
    if (name && name !== existingTeam.name) {
      console.log("Checking for duplicate team name...");
      const duplicateTeam = await Team.findOne({
        name: name.trim(),
        department,
        isDeleted: false,
        _id: { $ne: id },
      });
      if (duplicateTeam) {
        console.log("Duplicate team name found:", duplicateTeam.name);
        return res
          .status(400)
          .json({
            message: "A team with this name already exists in this department.",
          });
      }
    }

    // Ensure team lead is included in members
    const finalMembers =
      members && members.length > 0
        ? [...new Set([...members, teamLead])]
        : [teamLead];

    console.log("Final members:", finalMembers);

    // Build update object - only update editable fields
    const updateData = {
      name: name.trim(),
      description,
      department,
      teamLead,
      members: finalMembers,
      projects: projects || [],
      status: status || existingTeam.status,
      priority: priority || existingTeam.priority,
      startDate: startDate || null,
      endDate: endDate || null,
      updatedBy: userId,
    };

    // DO NOT update: teamId, createdAt, createdBy, deletedAt, deletedBy, restoredAt, restoredBy

    console.log("Updating team document...");
    const updatedTeam = await Team.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    console.log("Team updated successfully. Team ID:", updatedTeam._id);

    // Create activity log (fire and forget)
    createActivityLog(
      "TEAM_UPDATED",
      `Team "${name}" updated by ${req.user?.name || "Admin"}`,
      userId,
      id,
    );

    // Create notification for team lead change (fire and forget)
    if (teamLead && teamLead !== existingTeam.teamLead?.toString()) {
      createNotification(
        `Team Lead Changed: ${name}`,
        `The team lead for "${name}" has been changed.`,
        "team",
        "All Employees",
      );
    }

    // Create notification for member changes (fire and forget)
    if (members) {
      createNotification(
        `Team Members Updated: ${name}`,
        `Team members have been updated for "${name}".`,
        "team",
        "All Employees",
      );
    }

    console.log("Populating team...");
    const populatedTeam = await Team.findById(updatedTeam._id)
      .populate("department", "name")
      .populate({
        path: "teamLead",
        populate: { path: "user", select: "name email avatar employeeId" },
      })
      .populate({
        path: "members",
        populate: [
          { path: "user", select: "name email avatar employeeId" },
          { path: "department", select: "name" },
        ],
      })
      .populate({
        path: "projects",
        populate: { path: "client", select: "name" },
      })
      .populate("createdBy", "name")
      .populate("updatedBy", "name");

    console.log("Sending success response with status 200");
    console.log("Response data:", {
      message: "Team updated successfully",
      team: populatedTeam,
    });

    return res
      .status(200)
      .json({ message: "Team updated successfully", team: populatedTeam });
  } catch (err) {
    console.error("=== Update Team Error ===");
    console.error("Error:", err);
    console.error("Error message:", err.message);
    console.error("Error name:", err.name);
    console.error("Error code:", err.code);

    if (err.code === 11000) {
      console.error("Duplicate key error");
      return res
        .status(400)
        .json({
          message: "A team with this name already exists in this department.",
        });
    } else {
      return res
        .status(500)
        .json({ message: "Error updating team", error: err.message });
    }
  }
};

const archiveTeam = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    const team = await Team.findByIdAndUpdate(
      id,
      {
        isDeleted: true,
        deletedAt: new Date(),
        deletedBy: userId,
        status: "Archived",
      },
      { new: true },
    );

    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    // Create activity log
    await createActivityLog(
      "TEAM_ARCHIVED",
      `Team "${team.name}" archived by ${req.user?.name || "Admin"}`,
      userId,
      id,
    );

    // Create notification for team archiving
    await createNotification(
      `Team Archived: ${team.name}`,
      `Team "${team.name}" has been archived.`,
      "team",
      "All Employees",
    );

    res.json({ message: "Team archived successfully", team });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Error archiving team", error: err.message });
  }
};

const restoreTeam = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    const team = await Team.findByIdAndUpdate(
      id,
      {
        isDeleted: false,
        deletedAt: null,
        deletedBy: null,
        restoredAt: new Date(),
        restoredBy: userId,
        status: "Active",
      },
      { new: true },
    );

    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    // Create activity log
    await createActivityLog(
      "TEAM_RESTORED",
      `Team "${team.name}" restored by ${req.user?.name || "Admin"}`,
      userId,
      id,
    );

    // Create notification for team restoration
    await createNotification(
      `Team Restored: ${team.name}`,
      `Team "${team.name}" has been restored and is now active.`,
      "team",
      "All Employees",
    );

    res.json({ message: "Team restored successfully", team });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Error restoring team", error: err.message });
  }
};

const deleteTeam = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    const team = await Team.findById(id);
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    if (!team.isDeleted) {
      return res
        .status(400)
        .json({ message: "Team must be archived before permanent deletion" });
    }

    await Team.findByIdAndDelete(id);

    // Create activity log
    await createActivityLog(
      "TEAM_DELETED_PERMANENTLY",
      `Team "${team.name}" permanently deleted by ${req.user?.name || "Admin"}`,
      userId,
      id,
    );

    res.json({ message: "Team permanently deleted successfully" });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Error deleting team", error: err.message });
  }
};

const updateTeamStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reason } = req.body;
    const userId = req.user?._id;

    if (!["Active", "On Hold", "Completed", "Archived"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const updateData = {
      status,
      updatedBy: userId,
    };

    if (status === "Archived") {
      updateData.isDeleted = true;
      updateData.deletedAt = new Date();
      updateData.deletedBy = userId;
    } else if (
      status === "Active" ||
      status === "On Hold" ||
      status === "Completed"
    ) {
      updateData.isDeleted = false;
      updateData.deletedAt = null;
      updateData.deletedBy = null;
    }

    const team = await Team.findByIdAndUpdate(id, updateData, { new: true })
      .populate("department", "name")
      .populate({
        path: "teamLead",
        populate: { path: "user", select: "name email avatar employeeId" },
      })
      .populate({
        path: "members",
        populate: [
          { path: "user", select: "name email avatar employeeId" },
          { path: "department", select: "name" },
        ],
      })
      .populate({
        path: "projects",
        populate: { path: "client", select: "name" },
      });

    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    // Create activity log
    createActivityLog(
      "STATUS_CHANGED",
      `Status changed to ${status}${reason ? `. Reason: ${reason}` : ""}`,
      userId,
      id,
    );

    // Create notification
    createNotification(
      `Team Status Updated: ${team.name}`,
      `Team "${team.name}" status changed to ${status}.`,
      "team",
      "All Employees",
    );

    res.json({ message: "Status updated successfully", team });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Error updating status", error: err.message });
  }
};

module.exports = {
  createTeam,
  getAllTeams,
  getTeamById,
  updateTeam,
  updateTeamStatus,
  archiveTeam,
  restoreTeam,
  deleteTeam,
};
