const express = require("express");
const router = express.Router();
const activityLogController = require("../controllers/activityLog.controller");
const authMiddleware = require("../middlewares/auth.middleware");

// All routes require authentication
router.use(authMiddleware.verifyToken());

// Admin only routes
router.use(authMiddleware.verifyAdmin);

router.get("/", activityLogController.getAllActivityLogs);
router.get("/stats", activityLogController.getActivityStats);
router.get("/:id", activityLogController.getActivityLogById);
router.delete("/", activityLogController.deleteActivityLogs);
router.delete("/old", activityLogController.deleteOldLogs);

module.exports = router;
