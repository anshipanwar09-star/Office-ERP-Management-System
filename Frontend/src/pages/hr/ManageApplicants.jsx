import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Users, Search, Filter, Download, Eye, Calendar, Briefcase, MapPin, Mail, Phone, FileText, Clock, CheckCircle, XCircle, AlertCircle, ChevronDown, ChevronUp, MessageSquare, Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import config from "../../config";
import Modal from "../../components/ui/Modal";

const NEXT_STATUS_BY_STATUS = {
  Applied: ["Screening", "Shortlisted", "Approved", "Rejected", "On Hold"],
  Screening: ["Shortlisted", "Approved", "Rejected", "On Hold"],
  Shortlisted: ["Interview Scheduled", "Approved", "Rejected", "On Hold"],
  "Interview Scheduled": ["Interview Completed", "Approved", "Rejected", "On Hold"],
  "Interview Completed": ["Approved", "Offer Extended", "Rejected", "On Hold"],
  Approved: ["Offer Extended", "Hired", "Rejected", "On Hold"],
  "Offer Extended": ["Offer Accepted", "Offer Declined"],
  "Offer Accepted": ["Hired"],
  "Offer Declined": ["Rejected"],
  "On Hold": ["Screening", "Shortlisted", "Approved", "Rejected"],
  Hired: [],
  Rejected: [],
};

export default function ManageApplicants() {
  const [applicants, setApplicants] = useState([]);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [recruitmentFilter, setRecruitmentFilter] = useState("all");
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [stats, setStats] = useState(null);
  const [recruitments, setRecruitments] = useState([]);
  const [newStatus, setNewStatus] = useState("");
  const [statusNotes, setStatusNotes] = useState("");
  const [interviewData, setInterviewData] = useState({
    type: "Technical",
    date: "",
    time: "",
    interviewer: "",
    location: "",
    meetingLink: "",
  });
  const [commentText, setCommentText] = useState("");
  const [expandedApplicant, setExpandedApplicant] = useState(null);
  const [actionNotice, setActionNotice] = useState(null);

  useEffect(() => {
    fetchApplicants();
    fetchStats();
    fetchRecruitments();
  }, []);

  const fetchApplicants = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (recruitmentFilter !== "all") params.append("recruitment", recruitmentFilter);

      const res = await fetch(
        `${config.BACKEND_URL}/api/applicants?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const data = await res.json();

      if (data.success) {
        setApplicants(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch(`${config.BACKEND_URL}/api/applicants/dashboard/stats`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = await res.json();

      if (data.success) {
        setStats(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRecruitments = async () => {
    try {
      const res = await fetch(`${config.BACKEND_URL}/api/recruitments`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = await res.json();

      if (data.success) {
        setRecruitments(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusUpdate = async () => {
    try {
      const res = await fetch(
        `${config.BACKEND_URL}/api/applicants/${selectedApplicant._id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({
            status: newStatus,
            notes: statusNotes,
          }),
        }
      );

      const data = await res.json();

      if (data.success) {
        await Promise.all([fetchApplicants(), fetchStats()]);
        setShowStatusModal(false);
        setSelectedApplicant(null);
        setNewStatus("");
        setStatusNotes("");
        setActionNotice({ type: "success", message: "Applicant status updated." });
      } else {
        setActionNotice({ type: "error", message: data.message || "Could not update applicant status." });
      }
    } catch (err) {
      setActionNotice({ type: "error", message: err.message || "Could not update applicant status." });
    }
  };

  const closeStatusModal = () => {
    setShowStatusModal(false);
    setSelectedApplicant(null);
    setNewStatus("");
    setStatusNotes("");
  };

  const closeInterviewModal = () => {
    setShowInterviewModal(false);
    setSelectedApplicant(null);
    setInterviewData({
      type: "Technical",
      date: "",
      time: "",
      interviewer: "",
      location: "",
      meetingLink: "",
    });
  };

  const closeCommentModal = () => {
    setShowCommentModal(false);
    setSelectedApplicant(null);
    setCommentText("");
  };

  const handleApproveApplicant = async (applicant) => {
    try {
      const res = await fetch(`${config.BACKEND_URL}/api/applicants/${applicant._id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ status: "Approved", notes: "Approved by admin" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Could not approve applicant.");
      await Promise.all([fetchApplicants(), fetchStats()]);
      setActionNotice({ type: "success", message: `${applicant.firstName} ${applicant.lastName} approved.` });
    } catch (err) {
      setActionNotice({ type: "error", message: err.message || "Could not approve applicant." });
    }
  };

  const handleScheduleInterview = async () => {
    try {
      const res = await fetch(
        `${config.BACKEND_URL}/api/applicants/${selectedApplicant._id}/interview`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify(interviewData),
        }
      );

      const data = await res.json();

      if (data.success) {
        fetchApplicants();
        fetchStats();
        setShowInterviewModal(false);
        setSelectedApplicant(null);
        setInterviewData({
          type: "Technical",
          date: "",
          time: "",
          interviewer: "",
          location: "",
          meetingLink: "",
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = async () => {
    try {
      const res = await fetch(
        `${config.BACKEND_URL}/api/applicants/${selectedApplicant._id}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({
            text: commentText,
          }),
        }
      );

      const data = await res.json();

      if (data.success) {
        fetchApplicants();
        setShowCommentModal(false);
        setSelectedApplicant(null);
        setCommentText("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownloadResume = async (applicant) => {
    try {
      const res = await fetch(
        `${config.BACKEND_URL}/api/applicants/${applicant._id}/download/resume`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Resume could not be downloaded.");
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = applicant.resume?.fileName || "applicant-resume";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setActionNotice({ type: "error", message: err.message || "Resume could not be downloaded." });
    }
  };

  const handleViewResume = async (applicant) => {
    const previewWindow = window.open("about:blank", "_blank");
    try {
      const res = await fetch(`${config.BACKEND_URL}/api/applicants/${applicant._id}/resume`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Resume could not be opened.");
      }
      const url = window.URL.createObjectURL(await res.blob());
      if (previewWindow) previewWindow.location.href = url;
      else {
        const link = document.createElement("a");
        link.href = url;
        link.download = applicant.resume?.fileName || "applicant-resume";
        link.click();
      }
      window.setTimeout(() => window.URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      previewWindow?.close();
      setActionNotice({ type: "error", message: err.message || "Resume could not be opened." });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Applied":
        return "bg-blue-100 text-blue-800";
      case "Screening":
        return "bg-yellow-100 text-yellow-800";
      case "Shortlisted":
        return "bg-green-100 text-green-800";
      case "Interview Scheduled":
        return "bg-purple-100 text-purple-800";
      case "Interview Completed":
        return "bg-indigo-100 text-indigo-800";
      case "Approved":
        return "bg-emerald-100 text-emerald-800";
      case "Offer Extended":
        return "bg-orange-100 text-orange-800";
      case "Offer Accepted":
        return "bg-teal-100 text-teal-800";
      case "Offer Declined":
        return "bg-red-100 text-red-800";
      case "Hired":
        return "bg-green-200 text-green-900";
      case "Rejected":
        return "bg-red-100 text-red-800";
      case "On Hold":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Applied":
        return <AlertCircle className="w-4 h-4" />;
      case "Screening":
        return <Search className="w-4 h-4" />;
      case "Shortlisted":
        return <CheckCircle className="w-4 h-4" />;
      case "Interview Scheduled":
        return <Calendar className="w-4 h-4" />;
      case "Interview Completed":
        return <CheckCircle className="w-4 h-4" />;
      case "Approved":
        return <CheckCircle className="w-4 h-4" />;
      case "Offer Extended":
        return <Briefcase className="w-4 h-4" />;
      case "Offer Accepted":
        return <CheckCircle className="w-4 h-4" />;
      case "Offer Declined":
        return <XCircle className="w-4 h-4" />;
      case "Hired":
        return <CheckCircle className="w-4 h-4" />;
      case "Rejected":
        return <XCircle className="w-4 h-4" />;
      case "On Hold":
        return <Clock className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  useEffect(() => {
    fetchApplicants();
  }, [searchTerm, statusFilter, recruitmentFilter]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-3xl font-bold text-gray-800 mb-6"
      >
        Applicant Management
      </motion.h1>

      {actionNotice && (
        <div role="status" className={`mb-5 rounded-lg border px-4 py-3 text-sm ${actionNotice.type === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}>
          <div className="flex items-center justify-between gap-3">
            <span>{actionNotice.message}</span>
            <button type="button" onClick={() => setActionNotice(null)} aria-label="Dismiss message"><XCircle className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      {/* Dashboard Statistics */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Applied</p>
                <p className="text-2xl font-bold text-blue-600">{stats.applied}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-blue-500" />
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Screening</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.screening}</p>
              </div>
              <Search className="w-8 h-8 text-yellow-500" />
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Interview</p>
                <p className="text-2xl font-bold text-purple-600">
                  {stats.interviewScheduled + stats.interviewCompleted}
                </p>
              </div>
              <Calendar className="w-8 h-8 text-purple-500" />
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Offer</p>
                <p className="text-2xl font-bold text-orange-600">{stats.offerExtended}</p>
              </div>
              <Briefcase className="w-8 h-8 text-orange-500" />
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Hired</p>
                <p className="text-2xl font-bold text-green-600">{stats.hired}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg p-4 shadow-sm border mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search applicants..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Statuses</option>
              <option value="Applied">Applied</option>
              <option value="Screening">Screening</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Interview Scheduled">Interview Scheduled</option>
              <option value="Interview Completed">Interview Completed</option>
              <option value="Approved">Approved</option>
              <option value="Offer Extended">Offer Extended</option>
              <option value="Hired">Hired</option>
              <option value="Rejected">Rejected</option>
              <option value="On Hold">On Hold</option>
            </select>
          </div>
          <div>
            <select
              value={recruitmentFilter}
              onChange={(e) => setRecruitmentFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Positions</option>
              {recruitments.map((rec) => (
                <option key={rec._id} value={rec._id}>
                  {rec.jobTitle}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <span className="text-sm text-gray-600">
              {applicants.length} applicants found
            </span>
          </div>
        </div>
      </div>

      {/* Applicants List */}
      <div className="space-y-4">
        {applicants.length === 0 ? (
          <div className="bg-white rounded-lg p-12 text-center shadow-sm border">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No applicants found</p>
          </div>
        ) : (
          applicants.map((applicant, index) => (
            <motion.div
              key={applicant._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow"
            >
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-800">
                        {applicant.firstName} {applicant.lastName}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(applicant.status)}`}>
                        {getStatusIcon(applicant.status)}
                        {applicant.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        {applicant.email}
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        {applicant.phone}
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {applicant.currentLocation}
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-4 h-4" />
                        {applicant.experience} years experience
                      </div>
                      <div className="flex items-center gap-2">
                        <CalendarIcon className="w-4 h-4" />
                        Applied: {format(new Date(applicant.appliedDate), "dd MMM yyyy")}
                      </div>
                      {applicant.recruitment && (
                        <div className="flex items-center gap-2">
                          <Briefcase className="w-4 h-4" />
                          {applicant.recruitment.jobTitle}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap justify-end gap-2">
                    <button
                      onClick={() => {
                        setSelectedApplicant(applicant);
                        setShowDetailsModal(true);
                      }}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                      title="View Details"
                    >
                      <FileText className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleViewResume(applicant)}
                      disabled={!applicant.resume?.filePath}
                      className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
                      title={applicant.resume?.filePath ? "View Resume" : "No resume uploaded"}
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDownloadResume(applicant)}
                      disabled={!applicant.resume?.filePath}
                      className="rounded-lg p-2 text-green-600 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-40"
                      title={applicant.resume?.filePath ? "Download Resume" : "No resume uploaded"}
                    >
                      <Download className="w-5 h-5" />
                    </button>
                    {NEXT_STATUS_BY_STATUS[applicant.status]?.includes("Approved") && (
                      <button
                        onClick={() => handleApproveApplicant(applicant)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100"
                        title="Approve Applicant"
                      >
                        <CheckCircle className="h-4 w-4" /><span>Approve</span>
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setSelectedApplicant(applicant);
                        setShowStatusModal(true);
                      }}
                      className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg"
                      title="Update Status"
                    >
                      <CheckCircle className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedApplicant(applicant);
                        setShowInterviewModal(true);
                      }}
                      className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg"
                      title="Schedule Interview"
                    >
                      <Calendar className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedApplicant(applicant);
                        setShowCommentModal(true);
                      }}
                      className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg"
                      title="Add Comment"
                    >
                      <MessageSquare className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Expandable Details */}
                {expandedApplicant === applicant._id && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium text-gray-800 mb-2">Skills</h4>
                        <div className="flex flex-wrap gap-2">
                          {applicant.skills.map((skill, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-sm"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800 mb-2">Education</h4>
                        {applicant.education && applicant.education.length > 0 ? (
                          <div className="space-y-1">
                            {applicant.education.map((edu, idx) => (
                              <div key={idx} className="text-sm text-gray-600">
                                {edu.degree} from {edu.institution}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500">No education details</p>
                        )}
                      </div>
                    </div>
                    {applicant.comments && applicant.comments.length > 0 && (
                      <div className="mt-4">
                        <h4 className="font-medium text-gray-800 mb-2">Comments</h4>
                        <div className="space-y-2">
                          {applicant.comments.map((comment, idx) => (
                            <div key={idx} className="bg-gray-50 p-2 rounded text-sm">
                              <p className="text-gray-700">{comment.text}</p>
                              <p className="text-xs text-gray-500 mt-1">
                                {comment.addedBy} - {format(new Date(comment.addedAt), "dd MMM yyyy HH:mm")}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Expand Button */}
                <button
                  onClick={() =>
                    setExpandedApplicant(
                      expandedApplicant === applicant._id ? null : applicant._id
                    )
                  }
                  className="mt-2 text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  {expandedApplicant === applicant._id ? (
                    <>
                      <ChevronUp className="w-4 h-4" />
                      Show Less
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      Show More
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedApplicant && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center overflow-y-auto p-6 z-50">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-2xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-xl"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                {selectedApplicant.firstName} {selectedApplicant.lastName}
              </h2>
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  setSelectedApplicant(null);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-900">Resume</h3>
                    <p className="mt-1 text-sm text-slate-500">{selectedApplicant.resume?.fileName || "No resume was uploaded."}</p>
                  </div>
                  {selectedApplicant.resume?.filePath && (
                    <div className="flex gap-2">
                      <button type="button" onClick={() => handleViewResume(selectedApplicant)} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"><Eye className="h-4 w-4" />View</button>
                      <button type="button" onClick={() => handleDownloadResume(selectedApplicant)} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"><Download className="h-4 w-4" />Download</button>
                    </div>
                  )}
                </div>
              </div>

              {/* Personal Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-medium">{selectedApplicant.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Phone</p>
                    <p className="font-medium">{selectedApplicant.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Location</p>
                    <p className="font-medium">{selectedApplicant.currentLocation}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Experience</p>
                    <p className="font-medium">{selectedApplicant.experience} years</p>
                  </div>
                </div>
              </div>

              {/* Professional Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Professional Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Current Company</p>
                    <p className="font-medium">{selectedApplicant.currentCompany || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Current Designation</p>
                    <p className="font-medium">{selectedApplicant.currentDesignation || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Current Salary</p>
                    <p className="font-medium">{selectedApplicant.currentSalary || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Expected Salary</p>
                    <p className="font-medium">{selectedApplicant.expectedSalary || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Notice Period</p>
                    <p className="font-medium">{selectedApplicant.noticePeriod}</p>
                  </div>
                </div>
              </div>

              {/* Skills */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedApplicant.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Cover Letter */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Cover Letter</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{selectedApplicant.coverLetter}</p>
              </div>

              {/* Social Links */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Social Links</h3>
                <div className="space-y-2">
                  {selectedApplicant.linkedinUrl && (
                    <a
                      href={selectedApplicant.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      LinkedIn Profile
                    </a>
                  )}
                  {selectedApplicant.githubUrl && (
                    <a
                      href={selectedApplicant.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline block"
                    >
                      GitHub Profile
                    </a>
                  )}
                  {selectedApplicant.portfolioUrl && (
                    <a
                      href={selectedApplicant.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline block"
                    >
                      Portfolio
                    </a>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Status Update Modal */}
      {showStatusModal && selectedApplicant && (
        <Modal
          isOpen={showStatusModal}
          title="Update Status"
          onClose={closeStatusModal}
          size="md"
        >
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  New Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Status</option>
                  {(NEXT_STATUS_BY_STATUS[selectedApplicant.status] || []).map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes
                </label>
                <textarea
                  value={statusNotes}
                  onChange={(e) => setStatusNotes(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Add any notes about this status change..."
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={closeStatusModal}
                  className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  onClick={handleStatusUpdate}
                  disabled={!newStatus}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Update Status
                </button>
              </div>
            </div>
        </Modal>
      )}

      {/* Interview Schedule Modal */}
      {showInterviewModal && selectedApplicant && (
        <Modal
          isOpen={showInterviewModal}
          title="Schedule Interview"
          onClose={closeInterviewModal}
          size="md"
        >
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Interview Type
                </label>
                <select
                  value={interviewData.type}
                  onChange={(e) =>
                    setInterviewData({ ...interviewData, type: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="Technical">Technical</option>
                  <option value="HR">HR</option>
                  <option value="Managerial">Managerial</option>
                  <option value="Final">Final</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date
                </label>
                <input
                  type="date"
                  value={interviewData.date}
                  onChange={(e) =>
                    setInterviewData({ ...interviewData, date: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time
                </label>
                <input
                  type="time"
                  value={interviewData.time}
                  onChange={(e) =>
                    setInterviewData({ ...interviewData, time: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Interviewer
                </label>
                <input
                  type="text"
                  value={interviewData.interviewer}
                  onChange={(e) =>
                    setInterviewData({ ...interviewData, interviewer: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location
                </label>
                <input
                  type="text"
                  value={interviewData.location}
                  onChange={(e) =>
                    setInterviewData({ ...interviewData, location: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meeting Link (optional)
                </label>
                <input
                  type="text"
                  value={interviewData.meetingLink}
                  onChange={(e) =>
                    setInterviewData({ ...interviewData, meetingLink: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={closeInterviewModal}
                  className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  onClick={handleScheduleInterview}
                  disabled={!interviewData.date || !interviewData.time}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Schedule Interview
                </button>
              </div>
            </div>
        </Modal>
      )}

      {/* Comment Modal */}
      {showCommentModal && selectedApplicant && (
        <Modal
          isOpen={showCommentModal}
          title="Add Comment"
          onClose={closeCommentModal}
          size="md"
        >
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Comment
                </label>
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Add your comment..."
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={closeCommentModal}
                  className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddComment}
                  disabled={!commentText}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add Comment
                </button>
              </div>
            </div>
        </Modal>
      )}
    </div>
  );
}
