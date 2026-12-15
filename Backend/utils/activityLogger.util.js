const ActivityLog = require("../models/activityLog.model");

/**
 * Log user activity
 * @param {Object} options - Logging options
 * @param {String} options.user - User ID
 * @param {String} options.userName - User name
 * @param {String} options.role - User role
 * @param {String} options.department - User department
 * @param {String} options.action - Action performed (Login, Logout, Create, Edit, Delete, etc.)
 * @param {String} options.module - Module where action occurred
 * @param {String} options.description - Description of the action
 * @param {Object} options.metadata - Additional metadata
 * @param {String} options.ipAddress - IP address
 * @param {String} options.userAgent - User agent string
 */
const logActivity = async (options) => {
  try {
    const {
      user,
      userName,
      role,
      department = "",
      action,
      module,
      description,
      metadata = {},
      ipAddress = "",
      userAgent = "",
    } = options;

    if (!user || !action || !module || !description) {
      console.warn("Missing required fields for activity logging");
      return;
    }

    await ActivityLog.create({
      user,
      userName,
      role,
      department,
      action,
      module,
      description,
      metadata,
      ipAddress,
      userAgent,
    });
  } catch (error) {
    console.error("Error logging activity:", error);
    // Don't throw error to avoid breaking main flow
  }
};

/**
 * Express middleware to automatically log requests
 */
const activityLogMiddleware = (action, module) => {
  return async (req, res, next) => {
    // Store original res.json
    const originalJson = res.json;

    // Override res.json to intercept response
    res.json = function (data) {
      // Only log successful operations
      if (res.statusCode >= 200 && res.statusCode < 300 && req.user) {
        logActivity({
          user: req.user._id,
          userName: req.user.name,
          role: req.user.roles[0],
          department: req.user.department || "",
          action,
          module,
          description: `${action} ${module.toLowerCase()} ${req.params.id ? `with ID: ${req.params.id}` : ""}`,
          metadata: {
            method: req.method,
            path: req.path,
            params: req.params,
          },
          ipAddress: req.ip,
          userAgent: req.headers["user-agent"] || "",
        }).catch((err) => console.error("Activity logging error:", err));
      }

      // Call original json
      originalJson.call(this, data);
    };

    next();
  };
};

module.exports = {
  logActivity,
  activityLogMiddleware,
};
