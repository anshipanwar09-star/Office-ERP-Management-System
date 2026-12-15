const express = require("express");
const taskController = require("../controllers/task.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

// Employee-specific routes (must come before /:id)
router.get("/employee/:employeeId", taskController.getEmployeeTasks);
router.get("/department/:departmentId", taskController.getDepartmentTasks);

// Core CRUD routes
router.post("/add", authMiddleware.verifyHrOrAdmin, taskController.addTask);
router.get("/", authMiddleware.verifyHrOrAdmin, taskController.getAllTasks);
router.get("/:id", taskController.getTaskById);
router.put("/:id", authMiddleware.verifyHrOrAdmin, taskController.updateTask);
router.delete("/:id", authMiddleware.verifyHrOrAdmin, taskController.deleteTask);

// Workflow routes
router.put("/:id/accept", taskController.acceptTask);
router.put("/:id/start", taskController.startTask);
router.put("/:id/progress", taskController.updateProgress);
router.put("/:id/submit", taskController.submitForReview);
router.put("/:id/approve", authMiddleware.verifyHrOrAdmin, taskController.approveTask);
router.put("/:id/reject", authMiddleware.verifyHrOrAdmin, taskController.rejectTask);
router.put("/:id/status", taskController.updateStatus);

// Additional features routes
router.post("/:id/comments", taskController.addComment);
router.post("/:id/attachments", authMiddleware.verifyToken, taskController.upload.single("file"), taskController.addAttachment);
router.delete("/:id/attachments", authMiddleware.verifyToken, taskController.deleteAttachment);
router.get("/:id/download/:filename", taskController.downloadAttachment);
router.put("/:id/checklist", taskController.updateChecklist);

module.exports = router;
