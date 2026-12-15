const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const Role = require("../models/role.model");

exports.verifyToken = (excludedPaths = []) => {
  return async (req, res, next) => {
    // Skip auth for CORS preflight requests
    if (req.method === "OPTIONS") {
      return next();
    }

    // Check for exact path matches
    if (excludedPaths.includes(req.path)) {
      return next();
    }

    // Check for path prefix matches
    if (excludedPaths.some((path) => req.path.startsWith(path))) {
      return next();
    }

    // Check for method + path combinations (e.g., "POST /api/applicants")
    const methodPath = `${req.method} ${req.path}`;
    if (excludedPaths.includes(methodPath)) {
      return next();
    }

    const authHeader = req.headers["authorization"];

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Missing or invalid token" });
    }

    const token = authHeader.split(" ")[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId);

      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }

      req.user = user;
      next();
    } catch (err) {
      return res.status(403).json({ message: "Invalid or expired token" });
    }
  };
};

exports.verifyAdmin = (req, res, next) => {
  if (!req.user?.roles.includes("admin")) {
    return res.status(403).json({ message: "Access denied: Admins only" });
  }
  next();
};

exports.verifyHrOrAdmin = (req, res, next) => {
  if (!req.user?.roles.includes("admin") && !req.user?.roles.includes("hr")) {
    return res.status(403).json({ message: "Access denied" });
  }
  next();
};

/**
 * Check if user has specific permission for a module
 * @param {String} module - Module name (e.g., 'employees', 'departments')
 * @param {String} action - Action type (e.g., 'view', 'create', 'edit', 'delete')
 */
exports.checkPermission = (module, action) => {
  return async (req, res, next) => {
    try {
      // Admin has all permissions
      if (req.user?.roles.includes("admin")) {
        return next();
      }

      // Get user's primary role
      const userRole = req.user?.roles[0];
      if (!userRole) {
        return res.status(403).json({ message: "Access denied: No role assigned" });
      }

      // Find role configuration
      const roleName = {
        admin: "Admin",
        hr: "HR",
        manager: "Manager",
        employee: "Employee",
        ceo: "CEO",
      }[userRole.toLowerCase()] || userRole;
      const roleConfig = await Role.findOne({ name: roleName });
      if (!roleConfig) {
        return res.status(403).json({ message: "Access denied: Role configuration not found" });
      }

      // Check if role is active
      if (roleConfig.status !== "Active") {
        return res.status(403).json({ message: "Access denied: Role is inactive" });
      }

      // Check permission for the module
      const modulePermissions = roleConfig.permissions[module];
      if (!modulePermissions || !modulePermissions[action]) {
        return res.status(403).json({
          message: `Access denied: You don't have ${action} permission for ${module}`,
        });
      }

      next();
    } catch (err) {
      console.error("Permission check error:", err);
      res.status(500).json({ message: "Error checking permissions" });
    }
  };
};

/**
 * Check if user has any of the specified roles
 */
exports.hasRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.roles) {
      return res.status(403).json({ message: "Access denied: No roles assigned" });
    }

    const hasAllowedRole = req.user.roles.some(role => allowedRoles.includes(role));
    if (!hasAllowedRole) {
      return res.status(403).json({
        message: `Access denied: Required roles: ${allowedRoles.join(", ")}`,
      });
    }

    next();
  };
};
