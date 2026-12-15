const ActivityLog = require("../models/activityLog.model");

const getAllActivityLogs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search,
      role,
      module,
      action,
      startDate,
      endDate,
    } = req.query;

    const filter = {};

    // Search by user name or description
    if (search) {
      filter.$or = [
        { userName: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    // Filter by role
    if (role) {
      filter.role = role;
    }

    // Filter by module
    if (module) {
      filter.module = module;
    }

    // Filter by action
    if (action) {
      filter.action = action;
    }

    // Filter by date range
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.createdAt.$lte = new Date(endDate);
      }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const limitValue = parseInt(limit);

    const logs = await ActivityLog.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitValue)
      .populate("user", "name email profile_image");

    const total = await ActivityLog.countDocuments(filter);

    res.status(200).json({
      data: logs,
      pagination: {
        page: parseInt(page),
        limit: limitValue,
        total,
        pages: Math.ceil(total / limitValue),
      },
    });
  } catch (err) {
    console.error("Error in getAllActivityLogs:", err);
    res.status(500).json({ error: "Server error" });
  }
};

const getActivityLogById = async (req, res) => {
  try {
    const { id } = req.params;
    const log = await ActivityLog.findById(id).populate("user", "name email profile_image");

    if (!log) {
      return res.status(404).json({ error: "Activity log not found" });
    }

    res.status(200).json({ data: log });
  } catch (err) {
    console.error("Error in getActivityLogById:", err);
    res.status(500).json({ error: "Server error" });
  }
};

const getActivityStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const matchFilter = {};

    if (startDate || endDate) {
      matchFilter.createdAt = {};
      if (startDate) {
        matchFilter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        matchFilter.createdAt.$lte = new Date(endDate);
      }
    }

    const stats = await ActivityLog.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: null,
          totalLogs: { $sum: 1 },
          actionCounts: {
            $push: {
              action: "$action",
              count: 1,
            },
          },
          moduleCounts: {
            $push: {
              module: "$module",
              count: 1,
            },
          },
          roleCounts: {
            $push: {
              role: "$role",
              count: 1,
            },
          },
        },
      },
    ]);

    const actionStats = {};
    const moduleStats = {};
    const roleStats = {};

    if (stats.length > 0) {
      stats[0].actionCounts.forEach((item) => {
        actionStats[item.action] = (actionStats[item.action] || 0) + 1;
      });
      stats[0].moduleCounts.forEach((item) => {
        moduleStats[item.module] = (moduleStats[item.module] || 0) + 1;
      });
      stats[0].roleCounts.forEach((item) => {
        roleStats[item.role] = (roleStats[item.role] || 0) + 1;
      });
    }

    res.status(200).json({
      data: {
        totalLogs: stats.length > 0 ? stats[0].totalLogs : 0,
        actionStats,
        moduleStats,
        roleStats,
      },
    });
  } catch (err) {
    console.error("Error in getActivityStats:", err);
    res.status(500).json({ error: "Server error" });
  }
};

const deleteActivityLogs = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: "Invalid request: ids array required" });
    }

    const result = await ActivityLog.deleteMany({ _id: { $in: ids } });

    res.status(200).json({
      message: `Deleted ${result.deletedCount} activity logs`,
      deletedCount: result.deletedCount,
    });
  } catch (err) {
    console.error("Error in deleteActivityLogs:", err);
    res.status(500).json({ error: "Server error" });
  }
};

const deleteOldLogs = async (req, res) => {
  try {
    const { days } = req.query;
    const daysToDelete = parseInt(days) || 90; // Default 90 days

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToDelete);

    const result = await ActivityLog.deleteMany({
      createdAt: { $lt: cutoffDate },
    });

    res.status(200).json({
      message: `Deleted ${result.deletedCount} activity logs older than ${daysToDelete} days`,
      deletedCount: result.deletedCount,
    });
  } catch (err) {
    console.error("Error in deleteOldLogs:", err);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = {
  getAllActivityLogs,
  getActivityLogById,
  getActivityStats,
  deleteActivityLogs,
  deleteOldLogs,
};
