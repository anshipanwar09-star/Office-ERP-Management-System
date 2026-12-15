import React, { useState, useEffect } from "react";
import {
  Paperclip,
  Upload,
  Download,
  Trash2,
  FileText,
  X,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import config from "../config";
import Alert from "./Alert";
import Loader from "./Loader";

const TaskAttachments = ({ taskId, currentUser }) => {
  const [attachments, setAttachments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loader, setLoader] = useState(false);
  const [alert, setAlert] = useState({});
  const [previewFile, setPreviewFile] = useState(null);

  const fetchAttachments = async () => {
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
        setAttachments(data.task?.attachments || []);
      }
    } catch (err) {
      console.error("Error fetching attachments:", err);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    if (taskId) {
      fetchAttachments();
    }
  }, [taskId]);

  const handleFileUpload = async (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;

    // Validate file types
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "text/plain",
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "application/zip",
      "application/x-zip-compressed",
    ];

    const invalidFiles = files.filter(file => !allowedTypes.includes(file.type));
    if (invalidFiles.length > 0) {
      setAlert({
        type: "error",
        message: `Invalid file types: ${invalidFiles.map(f => f.name).join(", ")}. Allowed types: PDF, DOC, DOCX, TXT, Images, ZIP`,
      });
      return;
    }

    // Validate file sizes (max 10MB)
    const maxSize = 10 * 1024 * 1024;
    const oversizedFiles = files.filter(file => file.size > maxSize);
    if (oversizedFiles.length > 0) {
      setAlert({
        type: "error",
        message: `Files too large: ${oversizedFiles.map(f => f.name).join(", ")}. Maximum size: 10MB`,
      });
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      files.forEach(file => {
        formData.append("attachments", file);
      });

      const res = await fetch(`${config.BACKEND_URL}/api/tasks/${taskId}/attachments`, {
        method: "POST",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setAlert({ type: "success", message: "Files uploaded successfully!" });
        fetchAttachments();
      } else {
        setAlert({ type: "error", message: data.message || "Failed to upload files" });
      }
    } catch (err) {
      console.error("Error uploading files:", err);
      setAlert({ type: "error", message: "Failed to upload files" });
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteAttachment = async (attachmentPath) => {
    if (!confirm("Are you sure you want to delete this attachment?")) return;

    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/tasks/${taskId}/attachments`, {
        method: "DELETE",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ attachmentPath }),
      });
      const data = await res.json();
      if (res.ok) {
        setAlert({ type: "success", message: "Attachment deleted successfully!" });
        fetchAttachments();
      } else {
        setAlert({ type: "error", message: data.message || "Failed to delete attachment" });
      }
    } catch (err) {
      console.error("Error deleting attachment:", err);
      setAlert({ type: "error", message: "Failed to delete attachment" });
    } finally {
      setLoader(false);
    }
  };

  const handleDownload = async (attachmentPath, fileName) => {
    try {
      const res = await fetch(`${config.BACKEND_URL}/api/tasks/${taskId}/download/${encodeURIComponent(attachmentPath)}`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });

      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName || attachmentPath.split("/").pop();
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        setAlert({ type: "error", message: "Failed to download file" });
      }
    } catch (err) {
      console.error("Error downloading file:", err);
      setAlert({ type: "error", message: "Failed to download file" });
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getFileIcon = (fileName) => {
    const ext = fileName?.split(".").pop().toLowerCase();
    switch (ext) {
      case "pdf":
        return <FileText className="w-5 h-5 text-red-600" />;
      case "doc":
      case "docx":
        return <FileText className="w-5 h-5 text-blue-600" />;
      case "xls":
      case "xlsx":
        return <FileText className="w-5 h-5 text-green-600" />;
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
        return <FileText className="w-5 h-5 text-purple-600" />;
      case "zip":
      case "rar":
        return <FileText className="w-5 h-5 text-orange-600" />;
      default:
        return <FileText className="w-5 h-5 text-gray-600" />;
    }
  };

  const canDelete = () => {
    return currentUser?.role === "admin" || currentUser?.role === "hr";
  };

  return (
    <div className="space-y-4">
      {loader && <Loader />}
      <Alert alert={alert} setAlert={setAlert} />

      <h3 className="text-lg font-semibold text-gray-900 mb-4">Attachments</h3>

      {/* Upload Area */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
        <input
          type="file"
          multiple
          onChange={handleFileUpload}
          disabled={uploading}
          className="hidden"
          id="file-upload"
          accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.zip,.rar"
        />
        <label htmlFor="file-upload" className="cursor-pointer">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
              {uploading ? (
                <div className="animate-spin">
                  <Upload className="w-6 h-6 text-gray-400" />
                </div>
              ) : (
                <Upload className="w-6 h-6 text-gray-400" />
              )}
            </div>
            <p className="text-sm text-gray-600 mb-1">
              <span className="font-medium text-blue-600">
                {uploading ? "Uploading..." : "Click to upload"}
              </span>{" "}
              or drag and drop
            </p>
            <p className="text-xs text-gray-500">
              PDF, DOC, DOCX, TXT, JPG, PNG, GIF, ZIP (max 10MB each)
            </p>
          </div>
        </label>
      </div>

      {/* Attachments List */}
      <div className="space-y-2 mt-6">
        {attachments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Paperclip className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            <p>No attachments yet</p>
          </div>
        ) : (
          attachments.map((attachment, index) => {
            const fileName = typeof attachment === "string" 
              ? attachment.split("/").pop() 
              : attachment.name || `File ${index + 1}`;
            const fileSize = typeof attachment === "string" 
              ? null 
              : attachment.size;
            const filePath = typeof attachment === "string" 
              ? attachment 
              : attachment.path;

            return (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="flex-shrink-0">
                    {getFileIcon(fileName)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{fileName}</p>
                    {fileSize && (
                      <p className="text-xs text-gray-500">{formatFileSize(fileSize)}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleDownload(filePath, fileName)}
                    className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                    title="Download"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  {canDelete() && (
                    <button
                      onClick={() => handleDeleteAttachment(filePath)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* File Preview Modal */}
      {previewFile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-4 max-w-4xl max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">File Preview</h3>
              <button
                onClick={() => setPreviewFile(null)}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            {/* Preview content would go here based on file type */}
            <div className="text-center text-gray-500">
              <FileText className="w-16 h-16 mx-auto mb-4" />
              <p>Preview not available for this file type</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskAttachments;