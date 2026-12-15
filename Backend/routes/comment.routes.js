const express = require("express");
const commentController = require("../controllers/comment.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

// Get comments for a task
router.get("/task/:taskId", commentController.getTaskComments);

// Get a single comment
router.get("/:id", commentController.getCommentById);

// Create a new comment
router.post("/task/:taskId", authMiddleware.verifyToken, commentController.createComment);

// Update a comment
router.put("/:id", authMiddleware.verifyToken, commentController.updateComment);

// Delete a comment
router.delete("/:id", authMiddleware.verifyToken, commentController.deleteComment);

// Get comments by user
router.get("/user/:userId", commentController.getUserComments);

module.exports = router;