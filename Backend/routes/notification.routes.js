const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");

const {
  createNotification,
  getNotifications,
  deleteNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  deleteUserNotification,
} = require("../controllers/notification.controller");

const router = express.Router();

// Legacy announcement routes
router.post("/", authMiddleware.verifyHrOrAdmin, createNotification);
router.get("/", authMiddleware.verifyHrOrAdmin, getNotifications);
router.delete("/:id", authMiddleware.verifyHrOrAdmin, deleteNotification);

// New task notification routes
router.get("/mine", getUserNotifications);
router.get("/user/:userId", getUserNotifications);
router.put("/:id/read", markAsRead);
router.put("/read-all", markAllAsRead);
router.put("/user/:userId/read-all", markAllAsRead);
router.delete("/user/:userId/:id", deleteUserNotification);

module.exports = router;
