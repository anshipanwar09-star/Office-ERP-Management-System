import React, { useState, useEffect } from "react";
import {
  MessageSquare,
  Send,
  Edit3,
  Trash2,
  User,
  Clock,
  MoreHorizontal,
  X,
} from "lucide-react";
import config from "../config";
import Alert from "./Alert";
import Loader from "./Loader";

const TaskComments = ({ taskId, currentUser }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [editingComment, setEditingComment] = useState(null);
  const [editText, setEditText] = useState("");
  const [loader, setLoader] = useState(false);
  const [alert, setAlert] = useState({});

  const fetchComments = async () => {
    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/tasks/${taskId}`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      if (res.ok) {
        setComments(data.task?.comments || []);
      }
    } catch (err) {
      console.error("Error fetching comments:", err);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    if (taskId) {
      fetchComments();
    }
  }, [taskId]);

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/tasks/${taskId}/comments`, {
        method: "POST",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: newComment }),
      });
      const data = await res.json();
      if (res.ok) {
        setNewComment("");
        setAlert({ type: "success", message: "Comment added successfully!" });
        fetchComments();
      } else {
        setAlert({ type: "error", message: data.message || "Failed to add comment" });
      }
    } catch (err) {
      console.error("Error adding comment:", err);
      setAlert({ type: "error", message: "Failed to add comment" });
    } finally {
      setLoader(false);
    }
  };

  const handleEditComment = async (commentId) => {
    if (!editText.trim()) return;

    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/comments/${commentId}`, {
        method: "PUT",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: editText }),
      });
      const data = await res.json();
      if (res.ok) {
        setEditingComment(null);
        setEditText("");
        setAlert({ type: "success", message: "Comment updated successfully!" });
        fetchComments();
      } else {
        setAlert({ type: "error", message: data.message || "Failed to update comment" });
      }
    } catch (err) {
      console.error("Error editing comment:", err);
      setAlert({ type: "error", message: "Failed to update comment" });
    } finally {
      setLoader(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!confirm("Are you sure you want to delete this comment?")) return;

    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/comments/${commentId}`, {
        method: "DELETE",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      if (res.ok) {
        setAlert({ type: "success", message: "Comment deleted successfully!" });
        fetchComments();
      } else {
        setAlert({ type: "error", message: data.message || "Failed to delete comment" });
      }
    } catch (err) {
      console.error("Error deleting comment:", err);
      setAlert({ type: "error", message: "Failed to delete comment" });
    } finally {
      setLoader(false);
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
  };

  const canEditOrDelete = (comment) => {
    return comment.user?._id === currentUser?._id || currentUser?.role === "admin";
  };

  return (
    <div className="space-y-4">
      {loader && <Loader />}
      <Alert alert={alert} setAlert={setAlert} />

      <h3 className="text-lg font-semibold text-gray-900 mb-4">Comments</h3>

      {/* Add Comment Form */}
      <div className="flex gap-3">
        <div className="flex-1">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
          />
        </div>
        <button
          onClick={handleAddComment}
          disabled={!newComment.trim() || loader}
          className="self-end px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <Send className="w-4 h-4" />
          <span>Send</span>
        </button>
      </div>

      {/* Comments List */}
      <div className="space-y-4 mt-6">
        {comments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            <p>No comments yet. Be the first to comment!</p>
          </div>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-medium">
                    {(comment.user?.name || comment.user?.email || "U")?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{comment.user?.name || comment.user?.email || "Unknown"}</p>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock className="w-3 h-3" />
                      <span>{formatTimestamp(comment.createdAt)}</span>
                    </div>
                  </div>
                </div>
                {canEditOrDelete(comment) && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingComment(comment._id);
                        setEditText(comment.content);
                      }}
                      className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                      title="Edit"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteComment(comment._id)}
                      className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {editingComment === comment._id ? (
                <div className="space-y-2">
                  <textarea
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditComment(comment._id)}
                      disabled={!editText.trim() || loader}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm transition-colors disabled:opacity-50"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setEditingComment(null);
                        setEditText("");
                      }}
                      className="px-3 py-1 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded text-sm transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-gray-700 whitespace-pre-wrap">{comment.content}</p>
              )}

              {/* Replies section (placeholder for future implementation) */}
              {comment.replies && comment.replies.length > 0 && (
                <div className="mt-3 ml-4 space-y-2 border-l-2 border-gray-200 pl-3">
                  {comment.replies.map((reply) => (
                    <div key={reply._id} className="text-sm">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900">{reply.user?.name || "Unknown"}</span>
                        <span className="text-xs text-gray-500">{formatTimestamp(reply.createdAt)}</span>
                      </div>
                      <p className="text-gray-600">{reply.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TaskComments;