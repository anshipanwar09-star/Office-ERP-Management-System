const User = require("../models/user.model");
const Employee = require("../models/employee.model");
const Task = require("../models/task.model");
const Department = require("../models/department.model");
const Leave = require("../models/leave.model");

const getDashboardStats = async (req, res) => {
  try {
    // Get all user IDs that have Employee records
    const employeeUserIds = await Employee.distinct("user");

    // Get total active employees (from Employee model with Active status)
    const activeEmployees = await Employee.countDocuments({
      status: "Active"
    });

    // Get HR users who don't have Employee records (to avoid double counting)
    const hrUsersWithoutEmployee = await User.countDocuments({
      roles: "hr",
      _id: { $nin: employeeUserIds }
    });

    const totalEmployees = activeEmployees + hrUsersWithoutEmployee;

    // Get active projects/tasks
    const activeProjects = await Task.countDocuments({
      status: { $in: ["in progress", "pending"] }
    });

    // Get total departments (active only)
    const totalDepartments = await Department.countDocuments({
      status: true
    });

    // Get pending leaves
    const pendingLeaves = await Leave.countDocuments({
      status: "Pending"
    });

    res.json({
      totalEmployees,
      activeProjects,
      totalDepartments,
      pendingLeaves
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    res.status(500).json({ message: "Error fetching dashboard statistics" });
  }
};

module.exports = {
  getDashboardStats
};
