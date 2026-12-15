const User = require("../models/user.model");
const Employee = require("../models/employee.model");
const Department = require("../models/department.model");
const Leave = require("../models/leave.model");
const Project = require("../models/project.model");
const Task = require("../models/task.model");
const fs = require("fs");
const path = require("path");
const { generateStaffId } = require("../utils/idGenerator");

const buildRecentActivity = async () => {
  const activities = [];

  const [recentLeaves, recentEmployees, recentDepartments, recentTasks] =
    await Promise.all([
      Leave.find()
        .sort({ updatedAt: -1 })
        .limit(5)
        .populate({
          path: "employee",
          populate: { path: "user", select: "name" },
        }),
      Employee.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("user", "name"),
      Department.find().sort({ createdAt: -1 }).limit(3),
      Task.find().sort({ updatedAt: -1 }).limit(3),
    ]);

  recentLeaves.forEach((leave) => {
    const employeeName = leave.employee?.user?.name || "Employee";
    activities.push({
      message: `${leave.status} leave request from ${employeeName}`,
      timestamp: leave.updatedAt,
      type: "leave",
      link: "/manage-leaves",
    });
  });

  recentEmployees.forEach((emp) => {
    activities.push({
      message: `Added employee: ${emp.user?.name || "Unknown"}`,
      timestamp: emp.createdAt,
      type: "employee",
      link: "/manage-employees",
    });
  });

  recentDepartments.forEach((dept) => {
    activities.push({
      message: `Department "${dept.name}" registered`,
      timestamp: dept.createdAt,
      type: "department",
      link: "/manage-departments",
    });
  });

  recentTasks.forEach((task) => {
    activities.push({
      message: `Task "${task.title}" updated (${task.status})`,
      timestamp: task.updatedAt,
      type: "task",
      link: "/manage-tasks",
    });
  });

  return activities
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 8);
};

const getAdminProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password").lean();
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!user.staffId && user.roles?.includes("admin")) {
      user.staffId = await generateStaffId("ADM");
      await User.findByIdAndUpdate(user._id, {
        staffId: user.staffId,
        department: user.department || "Administration",
        departmentCode: user.departmentCode || "DEPT-ADM-001",
      });
      user.department = user.department || "Administration";
      user.departmentCode = user.departmentCode || "DEPT-ADM-001";
    }

    const [
      totalEmployees,
      activeEmployees,
      totalDepartments,
      totalProjects,
      pendingLeaves,
      totalTasks,
      recentActivity,
    ] = await Promise.all([
      Employee.countDocuments(),
      Employee.countDocuments({ status: "Active" }),
      Department.countDocuments(),
      Project.countDocuments(),
      Leave.countDocuments({ status: "Pending" }),
      Task.countDocuments(),
      buildRecentActivity(),
    ]);

    res.status(200).json({
      profile: user,
      stats: {
        totalEmployees,
        activeEmployees,
        totalDepartments,
        totalProjects,
        pendingLeaves,
        totalTasks,
      },
      recentActivity,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateAdminProfile = async (req, res) => {
  try {
    const { name, phone, position } = req.body;
    const updates = {};

    if (name?.trim()) updates.name = name.trim();
    if (phone?.trim()) updates.phone = phone.trim();
    if (position?.trim()) updates.position = position.trim();

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No valid fields to update" });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true, projection: { password: 0 } }
    );

    res.status(200).json({
      message: "Profile updated successfully",
      user,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      console.log(req.file);
      return res.status(400).json({ message: "No file uploaded" });
    }

    const profileImagePath = `/profiles/${req.file.filename}`;

    // Delete old profile image if exists
    const currentUser = await User.findById(req.user._id);
    if (currentUser.profile_image) {
      const oldFilename = currentUser.profile_image.replace("/profiles/", "");
      const oldFilePath = path.join(__dirname, "..", "profiles", oldFilename);
      try {
        if (fs.existsSync(oldFilePath) && oldFilename) {
          fs.unlinkSync(oldFilePath);
        }
      } catch (fileErr) {
        console.error("Error deleting old profile image:", fileErr);
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { profile_image: profileImagePath } },
      { new: true, projection: { password: 0 } }
    );

    res.status(200).json({
      message: "Profile image uploaded successfully",
      user,
    });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ message: err.message });
  }
};

const getProfileImage = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user?.profile_image) return res.status(404).end();

    const filename = user.profile_image.replace("/profiles/", "");
    const filePath = path.join(__dirname, "..", "profiles", filename);
    
    if (!fs.existsSync(filePath)) return res.status(404).end();

    // Let sendFile auto-detect Content-Type from file extension
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    res.sendFile(filePath);
  } catch (err) {
    res.status(500).end();
  }
};

const deleteProfileImage = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Delete the file from disk if it exists
    if (user.profile_image) {
      const filename = user.profile_image.replace("/profiles/", "");
      const filePath = path.join(__dirname, "..", "profiles", filename);
      try {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (fileErr) {
        console.error("Error deleting file:", fileErr);
      }
    }

    user.profile_image = null;
    await user.save();

    res.status(200).json({
      message: "Profile image removed successfully",
      user: { ...user.toObject(), password: undefined },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAdminProfile, updateAdminProfile, uploadProfileImage, getProfileImage, deleteProfileImage };
