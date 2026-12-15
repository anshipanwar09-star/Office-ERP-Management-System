const Comment = require("../models/comment.model");
const Task = require("../models/task.model");
const User = require("../models/user.model");

/**
 * ============================================================================
 * COMMENT CONTROLLER
 * ============================================================================
 * Handle all comment-related operations including CRUD operations,
 * replies, and activity logging
 * ============================================================================
 */

/**
 * Get all comments for a specific task
 */
const getTaskComments = async (req, res) => {
  try {
    const { taskId } = req.params;

    const comments = await Comment.find({ task: taskId, parentComment: null })
      .populate("user", "name email profile_image position")
      .populate("replies")
      .sort({ createdAt: -1 });

    res.status(200).json({ comments });
  } catch (err) {
    console.error("Error fetching comments:", err);
    res.status(500).json({ message: "Error fetching comments", error: err.message });
  }
};

/**
 * Get a single comment by ID
 */
const getCommentById = async (req, res) => {
  try {
    const { id } = req.params;

    const comment = await Comment.findById(id)
      .populate("user", "name email profile_image position")
      .populate("replies")
      .populate("parentComment");

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    res.status(200).json({ comment });
  } catch (err) {
    console.error("Error fetching comment:", err);
    res.status(500).json({ message: "Error fetching comment", error: err.message });
  }
};

/**
 * Create a new comment
 */
const createComment = async (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { taskId } = req.params;
    const { content, parentCommentId } = req.body;

    // Validate required fields
    if (!content || content.trim().length === 0) {
      return res.status(400).json({ message: "Comment content is required" });
    }

    // Verify task exists
    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Create comment
    const commentData = {
      content: content.trim(),
      user: req.user._id,
      task: taskId,
    };

    // If it's a reply, add parent comment reference
    if (parentCommentId) {
      const parentComment = await Comment.findById(parentCommentId);
      if (!parentComment) {
        return res.status(404).json({ message: "Parent comment not found" });
      }
      commentData.parentComment = parentCommentId;
    }

    const newComment = new Comment(commentData);
    const savedComment = await newComment.save();

    // Populate user details
    const populatedComment = await Comment.findById(savedComment._id)
      .populate("user", "name email profile_image position")
      .populate("replies")
      .populate("parentComment");

    // Add comment to task's comments array
    await Task.findByIdAndUpdate(
      taskId,
      { $push: { comments: savedComment._id } },
      { new: true }
    );

    // If it's a reply, add to parent's replies array
    if (parentCommentId) {
      await Comment.findByIdAndUpdate(
        parentCommentId,
        { $push: { replies: savedComment._id } },
        { new: true }
      );
    }

    res.status(201).json({ comment: populatedComment });
  } catch (err) {
    console.error("Error creating comment:", err);
    res.status(500).json({ message: "Error creating comment", error: err.message });
  }
};

/**
 * Update an existing comment
 */
const updateComment = async (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { id } = req.params;
    const { content } = req.body;

    // Validate content
    if (!content || content.trim().length === 0) {
      return res.status(400).json({ message: "Comment content is required" });
    }

    const comment = await Comment.findById(id);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    // Check if user owns the comment or is admin
    if (comment.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "You don't have permission to edit this comment" });
    }

    // Update comment
    comment.content = content.trim();
    comment.edited = true;
    comment.editedAt = new Date();
    await comment.save();

    // Populate user details
    const updatedComment = await Comment.findById(id)
      .populate("user", "name email profile_image position")
      .populate("replies")
      .populate("parentComment");

    res.status(200).json({ comment: updatedComment });
  } catch (err) {
    console.error("Error updating comment:", err);
    res.status(500).json({ message: "Error updating comment", error: err.message });
  }
};

/**
 * Delete a comment
 */
const deleteComment = async (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { id } = req.params;

    const comment = await Comment.findById(id);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    // Check if user owns the comment or is admin
    if (comment.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "You don't have permission to delete this comment" });
    }

    // Remove comment from task's comments array
    await Task.findByIdAndUpdate(
      comment.task,
      { $pull: { comments: id } },
      { new: true }
    );

    // If it's a reply, remove from parent's replies array
    if (comment.parentComment) {
      await Comment.findByIdAndUpdate(
        comment.parentComment,
        { $pull: { replies: id } },
        { new: true }
      );
    }

    // Delete all replies to this comment
    await Comment.deleteMany({ parentComment: id });

    // Delete the comment
    await Comment.findByIdAndDelete(id);

    res.status(200).json({ message: "Comment deleted successfully" });
  } catch (err) {
    console.error("Error deleting comment:", err);
    res.status(500).json({ message: "Error deleting comment", error: err.message });
  }
};

/**
 * Get comments by user
 */
const getUserComments = async (req, res) => {
  try {
    const { userId } = req.params;

    const comments = await Comment.find({ user: userId })
      .populate("task", "title taskId")
      .populate("replies")
      .sort({ createdAt: -1 });

    res.status(200).json({ comments });
  } catch (err) {
    console.error("Error fetching user comments:", err);
    res.status(500).json({ message: "Error fetching user comments", error: err.message });
  }
};

module.exports = {
  getTaskComments,
  getCommentById,
  createComment,
  updateComment,
  deleteComment,
  getUserComments,
};