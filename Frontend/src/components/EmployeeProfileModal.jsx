import { useState, useEffect } from "react";
import axios from "axios";
import {
  FiUser,
  FiBriefcase,
  FiMapPin,
  FiPhoneCall,
  FiFileText,
  FiTrash2,
  FiEye,
  FiLoader,
  FiMail,
  FiCalendar,
  FiShield,
  FiX,
  FiUpload,
} from "react-icons/fi";

import UploadDocumentModal from "./UploadDocumentModal";
import config from "../config";

const InfoCard = ({ icon, label, value }) => (
  <div className="group rounded-2xl border border-gray-200 bg-gradient-to-br from-white to-gray-50 p-5 shadow-sm transition-all duration-300 hover:shadow-md hover:border-blue-300">
    <div className="flex items-start gap-4">
      <div className="flex-shrink-0 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 p-3 text-white shadow-md">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">{label}</p>
        <p className="text-base font-semibold text-gray-800 truncate">{value || "Not Available"}</p>
      </div>
    </div>
  </div>
);

const TABS = [
  { key: "overview", label: "Overview", icon: <FiUser size={16} /> },
  { key: "employment", label: "Employment", icon: <FiBriefcase size={16} /> },
  { key: "documents", label: "Documents", icon: <FiFileText size={16} /> },
  { key: "emergency", label: "Emergency", icon: <FiPhoneCall size={16} /> },
];

const EmployeeProfileModal = ({ show, employee, onClose, toTitleCase }) => {
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [employeeData, setEmployeeData] = useState(employee);
  const [userRole, setUserRole] = useState("");
  const [userId, setUserId] = useState("");
  const [deletingDocumentId, setDeletingDocumentId] = useState(null);
  const [docError, setDocError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    const role = localStorage.getItem("userRole");
    const id = localStorage.getItem("userId");
    setUserRole(role);
    setUserId(id);
  }, []);

  useEffect(() => {
    setEmployeeData(employee);
  }, [employee]);

  useEffect(() => {
    if (!show) return;

    setActiveTab("overview");
    setDocError("");
    setEmployeeData(employee);
  }, [show, employee?._id]);

  useEffect(() => {
    if (!show || !employee?._id) return;

    const fetch = async () => {
      await fetchUpdatedEmployee();
    };
    fetch();
  }, [show, employee?._id]);

  useEffect(() => {
    if (!show) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [show, onClose]);

  const normalizeRole = (role) => {
    if (!role) return [];
    if (Array.isArray(role)) return role.map((r) => String(r).toLowerCase());
    return [String(role).toLowerCase()];
  };

  const roleList = normalizeRole(userRole);
  const isAdmin = roleList.includes("admin");
  const isHr = roleList.includes("hr");
  const isEmployee = roleList.includes("employee");

  const fetchUpdatedEmployee = async () => {
    if (!employee?._id) return;

    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${config.BACKEND_URL}/api/employees/${employee._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setEmployeeData(response.data.employee);
    } catch (err) {
      console.error("Failed to fetch updated employee data:", err);
      setDocError("Unable to refresh employee data.");
    }
  };

  const deleteDocument = async (documentId) => {
    if (!window.confirm("Are you sure you want to delete this document?")) {
      return;
    }

    try {
      setDocError("");
      setDeletingDocumentId(documentId);
      const token = localStorage.getItem("token");
      await axios.delete(
        `${config.BACKEND_URL}/api/documents/${employee.employeeId || employee._id}/${documentId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      await fetchUpdatedEmployee();
    } catch (err) {
      console.error("Failed to delete document:", err);
      setDocError(
        err.response?.data?.message ||
          "Failed to delete document. Please try again.",
      );
    } finally {
      setDeletingDocumentId(null);
    }
  };

  const canDeleteDocument = () => {
    if (isAdmin || isHr) return true;
    if (!employeeData?.user?._id) return false;
    return isEmployee && String(userId) === String(employeeData.user._id);
  };

  if (!show || !employeeData) return null;

  const statusStyles =
    employeeData?.status === "Active"
      ? "bg-green-100 text-green-700"
      : employeeData?.status === "Resigned"
        ? "bg-red-100 text-red-700"
        : "bg-yellow-100 text-yellow-700";

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <InfoCard
                label="Employee ID"
                value={employeeData.employeeId || "Not Available"}
                icon={<FiUser size={20} />}
              />
              <InfoCard
                label="Email"
                value={employeeData.user?.email || "Not Available"}
                icon={<FiMail size={20} />}
              />
              <InfoCard
                label="Phone"
                value={employeeData.user?.phone || "Not Available"}
                icon={<FiPhoneCall size={20} />}
              />
              <InfoCard
                label="Date of Birth"
                value={
                  employeeData.user?.date_of_birth
                    ? new Date(
                        employeeData.user.date_of_birth,
                      ).toLocaleDateString()
                    : "Not Available"
                }
                icon={<FiCalendar size={20} />}
              />
              <InfoCard
                label="Street"
                value={employeeData.user?.address?.street || "Not Available"}
                icon={<FiMapPin size={20} />}
              />
              <InfoCard
                label="City"
                value={employeeData.user?.address?.city || "Not Available"}
                icon={<FiMapPin size={20} />}
              />
              <InfoCard
                label="State"
                value={employeeData.user?.address?.state || "Not Available"}
                icon={<FiMapPin size={20} />}
              />
              <InfoCard
                label="Postal Code"
                value={employeeData.user?.address?.postal_code || "Not Available"}
                icon={<FiMapPin size={20} />}
              />
              <InfoCard
                label="Country"
                value={employeeData.user?.address?.country || "Not Available"}
                icon={<FiMapPin size={20} />}
              />
            </div>
          </div>
        );
      case "employment":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <InfoCard
                label="Department"
                value={toTitleCase(employeeData?.department?.name) || "Not Available"}
                icon={<FiBriefcase size={20} />}
              />
              <InfoCard
                label="Position"
                value={employeeData.user?.position || "Not Available"}
                icon={<FiBriefcase size={20} />}
              />
              <InfoCard
                label="Joining Date"
                value={
                  employeeData.date_of_joining
                    ? new Date(employeeData.date_of_joining).toLocaleDateString()
                    : "Not Available"
                }
                icon={<FiCalendar size={20} />}
              />
              <InfoCard
                label="Experience"
                value={`${employeeData.experience || 0} Years`}
                icon={<FiBriefcase size={20} />}
              />
              <InfoCard
                label="Shift"
                value={employeeData.shift || "Not Assigned"}
                icon={<FiBriefcase size={20} />}
              />
              <InfoCard
                label="Work Location"
                value={employeeData.work_location || "Not Assigned"}
                icon={<FiMapPin size={20} />}
              />
            </div>
          </div>
        );
      case "documents":
        return (
          <div className="space-y-4">
            {docError && (
              <div className="rounded-2xl bg-red-50 border border-red-200 px-5 py-4 text-sm text-red-700">
                {docError}
              </div>
            )}
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                {employeeData.documents?.length || 0} documents uploaded
              </p>
              <button
                onClick={() => setIsUploadModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:shadow-xl hover:scale-105"
              >
                <FiUpload size={16} />
                Upload Document
              </button>
            </div>
            {employeeData.documents?.length > 0 ? (
              <div className="grid gap-4">
                {employeeData.documents.map((doc) => (
                  <div
                    key={doc._id}
                    className="group flex items-center justify-between rounded-2xl border border-gray-200 bg-gradient-to-br from-white to-gray-50 p-5 shadow-sm transition-all duration-300 hover:shadow-md hover:border-blue-300"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex-shrink-0 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 p-3 text-white shadow-md">
                        <FiFileText size={20} />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{doc.documentType}</p>
                        <p className="text-sm text-gray-600">{doc.originalName}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Uploaded: {new Date(doc.uploadedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={`${config.BACKEND_URL}${doc.fileUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-blue-600 hover:shadow-md"
                      >
                        <FiEye size={16} />
                        View
                      </a>
                      {canDeleteDocument() && (
                        <button
                          onClick={() => deleteDocument(doc._id)}
                          className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-red-600 hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
                          disabled={deletingDocumentId === doc._id}
                        >
                          {deletingDocumentId === doc._id ? (
                            <FiLoader size={16} className="animate-spin" />
                          ) : (
                            <FiTrash2 size={16} />
                          )}
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 p-12 text-center">
                <FiFileText size={48} className="text-gray-400 mb-4" />
                <p className="text-lg font-medium text-gray-600">No documents uploaded</p>
                <p className="text-sm text-gray-500 mt-1">Upload documents to get started</p>
              </div>
            )}
          </div>
        );
      case "emergency":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <InfoCard
                label="Contact Name"
                value={employeeData.user?.emergency_contact?.name || "Not Available"}
                icon={<FiUser size={20} />}
              />
              <InfoCard
                label="Relationship"
                value={employeeData.user?.emergency_contact?.relation || "Not Available"}
                icon={<FiPhoneCall size={20} />}
              />
              <InfoCard
                label="Contact Number"
                value={employeeData.user?.emergency_contact?.contact_number || "Not Available"}
                icon={<FiPhoneCall size={20} />}
              />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[1000] px-4 py-8 animate-in fade-in duration-300">
      <div className="relative w-full max-w-6xl max-h-[90vh] overflow-hidden rounded-3xl bg-white shadow-2xl flex flex-col animate-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-blue-700">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-700 opacity-90"></div>
          <div className="absolute top-0 right-0 -mt-20 -mr-20 h-64 w-64 rounded-full bg-white opacity-10"></div>
          
          <div className="relative p-6 md:p-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-white">
                  Employee Profile
                </h2>
                <p className="mt-1 text-sm text-blue-100">
                  Detailed employee information and documents
                </p>
              </div>
              <button
                onClick={onClose}
                className="rounded-full bg-white/20 hover:bg-white/30 w-10 h-10 flex items-center justify-center text-xl font-semibold text-white transition backdrop-blur-sm"
                aria-label="Close profile modal"
              >
                <FiX size={24} />
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          <div className="grid gap-6 xl:grid-cols-[320px_minmax(560px,1fr)]">
            {/* Sidebar */}
            <aside className="space-y-6 rounded-3xl border border-gray-200 bg-gradient-to-br from-gray-50 to-white p-6 shadow-sm">
              <div className="flex flex-col items-center text-center gap-4">
                <div className="relative group">
                  <div className="relative w-28 h-28">
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 shadow-lg"></div>
                    {employeeData?.user?.profile_image ? (
                      <img
                        src={`${config.BACKEND_URL}${employeeData.user.profile_image}`}
                        alt={employeeData.user.name}
                        className="relative w-full h-full rounded-full object-cover border-4 border-white shadow-xl"
                      />
                    ) : (
                      <div className="relative w-full h-full rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center border-4 border-white shadow-xl">
                        <span className="text-4xl font-bold text-blue-600">
                          {employeeData?.user?.name?.charAt(0).toUpperCase() || "U"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-semibold text-gray-900 capitalize">
                    {employeeData?.user?.name || "Unknown"}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {employeeData?.user?.position || "Position not assigned"}
                  </p>
                </div>
                <div className="space-y-2 w-full">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Department:</span>
                    <span className="font-medium text-gray-800">
                      {toTitleCase(employeeData?.department?.name) || "Not Assigned"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Employee ID:</span>
                    <span className="font-medium text-gray-800">
                      {employeeData?.employeeId || "Not Available"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Status:</span>
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles}`}
                    >
                      {employeeData?.status || "Unknown"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <InfoCard
                  label="Email"
                  value={employeeData?.user?.email || "Not Available"}
                  icon={<FiMail size={20} />}
                />
                <InfoCard
                  label="Phone"
                  value={employeeData?.user?.phone || "Not Available"}
                  icon={<FiPhoneCall size={20} />}
                />
                <InfoCard
                  label="Work Location"
                  value={employeeData?.work_location || "Not Assigned"}
                  icon={<FiMapPin size={20} />}
                />
              </div>
            </aside>

            {/* Main Content */}
            <section className="space-y-6">
              <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
                <div className="flex flex-wrap gap-2 bg-gradient-to-r from-gray-50 to-white p-3">
                  {TABS.map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-300 whitespace-nowrap ${
                        activeTab === tab.key
                          ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg scale-105"
                          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                      }`}
                      onClick={() => setActiveTab(tab.key)}
                    >
                      {tab.icon}
                      {tab.label}
                    </button>
                  ))}
                </div>
                <div className="p-6">
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {renderTabContent()}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      <UploadDocumentModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        employeeId={employee.employeeId || employee._id}
        onUploadSuccess={fetchUpdatedEmployee}
      />
    </div>
  );
};

export default EmployeeProfileModal;
