const Leave = require("../models/leave.model");
const Employee = require("../models/employee.model");
const { logActivity } = require("../utils/activityLogger.util");

const applyLeave = async (req, res) => {
  try {
    const {
      employee,
      startDateTime,
      endDateTime,
      type,
      duration,
      reason,
    } = req.body;

    if (!employee || !startDateTime || !endDateTime || !reason) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    const leave = await Leave.create({
      employee,
      startDateTime,
      endDateTime,
      type,
      duration,
      reason,
    });

    // Log activity
    await logActivity({
      user: req.user._id,
      userName: req.user.name,
      role: req.user.roles[0],
      department: req.user.department || "",
      action: "Apply",
      module: "Leaves",
      description: `Applied for ${type} leave from ${new Date(startDateTime).toLocaleDateString()} to ${new Date(endDateTime).toLocaleDateString()}`,
      metadata: { leaveId: leave._id, employeeId: employee, type },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || "",
    });

    res.status(201).json({
      success: true,
      message: "Leave applied successfully",
      leave,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const getMyLeaves = async (req, res) => {
  try {
    const { employeeId } = req.params;

    const leaves = await Leave.find({
      employee: employeeId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: leaves.length,
      leaves,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const getAllLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find()
      .populate({
        path: "employee",
        populate: [
          { 
            path: "user", 
            select: "name email phone" 
          },
          { 
            path: "department", 
            select: "name" 
          }
        ]
      })
      .sort({ createdAt: -1 });
    
    res.json({ leaves });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const approveRequest = async (req, res) => {
  try {
    const leave_id = req.params.id;
    const { hrRemarks } = req.body;
    const leave = await Leave.findByIdAndUpdate(
      leave_id,
      {
        $set: { status: "Approved",
          hrRemarks: hrRemarks || "",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    // Log activity
    await logActivity({
      user: req.user._id,
      userName: req.user.name,
      role: req.user.roles[0],
      department: req.user.department || "",
      action: "Approve",
      module: "Leaves",
      description: `Approved leave request for employee ID: ${leave.employee}`,
      metadata: { leaveId: leave_id, employeeId: leave.employee },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || "",
    });

    res.json({ message: "Leave Approved Successfully", status: leave.status });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const rejectRequest = async (req, res) => {
  try {
    const leave_id = req.params.id;
    const { hrRemarks } = req.body;
    const leave = await Leave.findByIdAndUpdate(
      leave_id,
      {
        $set: { status: "Rejected", hrRemarks: hrRemarks || "" },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    // Log activity
    await logActivity({
      user: req.user._id,
      userName: req.user.name,
      role: req.user.roles[0],
      department: req.user.department || "",
      action: "Reject",
      module: "Leaves",
      description: `Rejected leave request for employee ID: ${leave.employee}`,
      metadata: { leaveId: leave_id, employeeId: leave.employee },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || "",
    });

    res.json({ message: "Leave Rejected Successfully", status: leave.status });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  approveRequest,
  rejectRequest,
};
