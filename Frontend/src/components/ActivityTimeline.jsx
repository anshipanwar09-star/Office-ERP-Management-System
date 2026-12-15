import React from "react";
import {
  Clock,
  User,
  CheckCircle2,
  AlertCircle,
  Play,
  Send,
  MessageSquare,
  Paperclip,
  Edit3,
  Plus,
  Eye,
} from "lucide-react";

const ActivityTimeline = ({ activities = [], currentUser }) => {
  const getActionIcon = (action) => {
    switch (action) {
      case "Task Created":
        return <Plus className="w-4 h-4 text-blue-600" />;
      case "Task Accepted":
        return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case "Task Started":
        return <Play className="w-4 h-4 text-purple-600" />;
      case "Progress Updated":
        return <Edit3 className="w-4 h-4 text-orange-600" />;
      case "Task Submitted for Review":
        return <Send className="w-4 h-4 text-indigo-600" />;
      case "Task Approved":
        return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case "Task Rejected":
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      case "Status Updated":
        return <Edit3 className="w-4 h-4 text-gray-600" />;
      case "Comment Added":
        return <MessageSquare className="w-4 h-4 text-blue-600" />;
      case "Attachment Added":
        return <Paperclip className="w-4 h-4 text-orange-600" />;
      case "Checklist Updated":
        return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case "Task Updated":
        return <Edit3 className="w-4 h-4 text-gray-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getActionColor = (action) => {
    switch (action) {
      case "Task Created":
        return "bg-blue-50 border-blue-200";
      case "Task Accepted":
        return "bg-green-50 border-green-200";
      case "Task Started":
        return "bg-purple-50 border-purple-200";
      case "Progress Updated":
        return "bg-orange-50 border-orange-200";
      case "Task Submitted for Review":
        return "bg-indigo-50 border-indigo-200";
      case "Task Approved":
        return "bg-green-50 border-green-200";
      case "Task Rejected":
        return "bg-red-50 border-red-200";
      case "Status Updated":
        return "bg-gray-50 border-gray-200";
      case "Comment Added":
        return "bg-blue-50 border-blue-200";
      case "Attachment Added":
        return "bg-orange-50 border-orange-200";
      case "Checklist Updated":
        return "bg-green-50 border-green-200";
      case "Task Updated":
        return "bg-gray-50 border-gray-200";
      default:
        return "bg-gray-50 border-gray-200";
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
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? "s" : ""} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
    
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
  };

  const getActivityDescription = (activity) => {
    const { action, user, details } = activity;
    const userName = user?.name || user?.email || "Unknown user";

    switch (action) {
      case "Task Created":
        return `created this task`;
      case "Task Accepted":
        return `accepted this task`;
      case "Task Started":
        return `started working on this task`;
      case "Progress Updated":
        const prevProgress = details?.previousProgress || 0;
        const newProgress = details?.newProgress || 0;
        return `updated progress from ${prevProgress}% to ${newProgress}%`;
      case "Task Submitted for Review":
        return `submitted this task for review`;
      case "Task Approved":
        return `approved this task`;
      case "Task Rejected":
        return `rejected this task${details?.rejectionComments ? ` with comments: "${details.rejectionComments}"` : ""}`;
      case "Status Updated":
        const fromStatus = details?.previousStatus || "unknown";
        const toStatus = details?.newStatus || "unknown";
        return `changed status from "${fromStatus}" to "${toStatus}"`;
      case "Comment Added":
        return `added a comment${details?.comment ? `: "${details.comment}"` : ""}`;
      case "Attachment Added":
        return `uploaded an attachment${details?.fileName ? `: ${details.fileName}` : ""}`;
      case "Checklist Updated":
        const completedItems = details?.completedItems || 0;
        const totalItems = details?.totalItems || 0;
        return `updated checklist (${completedItems}/${totalItems} items completed)`;
      case "Task Updated":
        const updatedFields = details?.updatedFields || [];
        return `updated task fields: ${updatedFields.join(", ")}`;
      default:
        return `performed action: ${action}`;
    }
  };

  if (!activities || activities.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Clock className="w-8 h-8 mx-auto mb-2 text-gray-400" />
        <p>No activity recorded yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Timeline</h3>
      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>

        {/* Activity items */}
        <div className="space-y-4">
          {activities.map((activity, index) => (
            <div key={index} className="relative pl-10">
              {/* Icon */}
              <div className={`absolute left-2 top-0 w-5 h-5 rounded-full border-2 bg-white flex items-center justify-center ${getActionColor(activity.action)}`}>
                {getActionIcon(activity.action)}
              </div>

              {/* Content */}
              <div className={`p-3 rounded-lg border ${getActionColor(activity.action)}`}>
                <div className="flex items-start justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-600" />
                    <span className="font-medium text-gray-900">
                      {activity.user?.name || activity.user?.email || "Unknown user"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    <span>{formatTimestamp(activity.timestamp)}</span>
                  </div>
                </div>
                <p className="text-sm text-gray-700">
                  {getActivityDescription(activity)}
                </p>
                {activity.details && activity.details.comment && (
                  <div className="mt-2 p-2 bg-white rounded border border-gray-200">
                    <p className="text-sm text-gray-600 italic">"{activity.details.comment}"</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ActivityTimeline;