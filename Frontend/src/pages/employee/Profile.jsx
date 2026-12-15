import React, { useEffect, useState } from "react";
import config from "../../config";
import Alert from "../../components/Alert";
import Loader from "../../components/Loader";
import UploadDocumentModal from "../../components/UploadDocumentModal";
import { 
  FiFileText, 
  FiTrash2, 
  FiEye, 
  FiLoader, 
  FiUser, 
  FiBriefcase, 
  FiMapPin, 
  FiPhoneCall, 
  FiMail, 
  FiCalendar,
  FiShield,
  FiUpload
} from "react-icons/fi";
import axios from "axios";

const Profile = ({ user }) => {
  const [profileImage, setProfileImage] = useState(
    user.profile_image ? `${config.BACKEND_URL}${user.profile_image}` : null
  );
  const [employee, setEmployee] = useState({});
  const [members, setMembers] = useState([]);
  const [loader, setLoader] = useState(false);
  const [alert, setAlert] = useState({});
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [deletingDocumentId, setDeletingDocumentId] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  const TABS = [
    { key: "overview", label: "Overview", icon: <FiUser size={16} /> },
    { key: "employment", label: "Employment", icon: <FiBriefcase size={16} /> },
    { key: "documents", label: "Documents", icon: <FiFileText size={16} /> },
    { key: "contact", label: "Contact", icon: <FiPhoneCall size={16} /> },
  ];

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setAlert({
        type: "error",
        message: "Only image files (JPG, JPEG, PNG, GIF, WEBP) are allowed.",
      });
      return;
    }

    // Validate file size (2MB)
    if (file.size > 2 * 1024 * 1024) {
      setAlert({
        type: "error",
        message: "File size must be less than 2MB.",
      });
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    try {
      setLoader(true);
      const res = await fetch(
        `${config.BACKEND_URL}/api/users/upload-profile/${user._id}`,
        {
          method: "PUT",
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
          body: formData,
        },
      );
      const data = await res.json();

      if (res.ok) {
        const localURL = URL.createObjectURL(file);
        setProfileImage(localURL);
        setAlert({
          type: "success",
          message: data.message,
        });
      } else {
        setAlert({
          type: "error",
          message: data.message || "Failed to upload profile picture",
        });
      }
    } catch (error) {
      setAlert({
        type: "error",
        message: error.message || "Failed to upload profile picture",
      });
    } finally {
      setLoader(false);
    }
  };

  const fetchEmployee = async () => {
    try {
      const res = await fetch(
        `${config.BACKEND_URL}/api/employees/${user._id}`,
        {
          method: "GET",
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
        },
      );
      const data = await res.json();
      if (res.ok) {
        setEmployee(data.employee);
      }
    } catch (err) {
      console.log(err.message);
    }
  };

  const deleteDocument = async (documentId) => {
    if (!window.confirm("Are you sure you want to delete this document?")) {
      return;
    }

    try {
      setDeletingDocumentId(documentId);
      await axios.delete(
        `${config.BACKEND_URL}/api/documents/${employee.employeeId || employee._id}/${documentId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );

      await fetchEmployee();
      setAlert({
        type: "success",
        message: "Document deleted successfully.",
      });
    } catch (err) {
      console.error(err);
      setAlert({
        type: "error",
        message: "Failed to delete document.",
      });
    } finally {
      setDeletingDocumentId(null);
    }
  };

  useEffect(() => {
    fetchEmployee();
  }, []);

  useEffect(() => {
    if (employee?.tasks?.length > 0) {
      setMembers(employee?.tasks[0]?.team?.members);
    }
  }, [employee]);

  const StatCard = ({ icon, label, value, color = "blue" }) => {
    const colorClasses = {
      blue: "from-blue-500 to-blue-600",
      green: "from-green-500 to-green-600",
      purple: "from-purple-500 to-purple-600",
      orange: "from-orange-500 to-orange-600",
      red: "from-red-500 to-red-600",
    };

    return (
      <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 p-6 shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-105">
        <div className={`absolute top-0 right-0 -mt-4 -mr-4 h-20 w-20 rounded-full bg-gradient-to-br ${colorClasses[color]} opacity-10 transition-opacity group-hover:opacity-20`}></div>
        <div className="relative">
          <div className={`mb-3 inline-flex rounded-xl bg-gradient-to-br ${colorClasses[color]} p-3 text-white shadow-lg`}>
            {icon}
          </div>
          <p className="text-3xl font-bold text-gray-800">{value}</p>
          <p className="text-sm font-medium text-gray-500">{label}</p>
        </div>
      </div>
    );
  };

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

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <InfoCard 
                icon={<FiUser size={20} />} 
                label="Employee ID" 
                value={employee.employeeId || "N/A"} 
              />
              <InfoCard 
                icon={<FiMail size={20} />} 
                label="Email" 
                value={employee.user?.email || "N/A"} 
              />
              <InfoCard 
                icon={<FiPhoneCall size={20} />} 
                label="Phone" 
                value={employee.user?.phone || "N/A"} 
              />
              <InfoCard 
                icon={<FiCalendar size={20} />} 
                label="Date of Birth" 
                value={employee.user?.date_of_birth 
                  ? new Date(employee.user.date_of_birth).toLocaleDateString() 
                  : "N/A"} 
              />
              <InfoCard 
                icon={<FiShield size={20} />} 
                label="Status" 
                value={employee.status || "N/A"} 
              />
              <InfoCard 
                icon={<FiBriefcase size={20} />} 
                label="Position" 
                value={employee.user?.position || "N/A"} 
              />
            </div>
          </div>
        );

      case "employment":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <InfoCard 
                icon={<FiBriefcase size={20} />} 
                label="Department" 
                value={employee.department?.name || "N/A"} 
              />
              <InfoCard 
                icon={<FiCalendar size={20} />} 
                label="Joining Date" 
                value={employee.date_of_joining 
                  ? new Date(employee.date_of_joining).toLocaleDateString() 
                  : "N/A"} 
              />
              <InfoCard 
                icon={<FiBriefcase size={20} />} 
                label="Experience" 
                value={`${employee.experience || 0} Years`} 
              />
              <InfoCard 
                icon={<FiMapPin size={20} />} 
                label="Work Location" 
                value={employee.work_location || "Not Assigned"} 
              />
              <InfoCard 
                icon={<FiBriefcase size={20} />} 
                label="Shift" 
                value={employee.shift || "Not Assigned"} 
              />
              <InfoCard 
                icon={<FiUser size={20} />} 
                label="Employment Type" 
                value="Full-time" 
              />
            </div>
          </div>
        );

      case "documents":
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                {employee.documents?.length || 0} documents uploaded
              </p>
              <button
                onClick={() => setIsUploadModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:shadow-xl hover:scale-105"
              >
                <FiUpload size={16} />
                Upload Document
              </button>
            </div>
            
            {employee.documents?.length > 0 ? (
              <div className="grid gap-4">
                {employee.documents.map((doc) => (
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
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 p-12 text-center">
                <FiFileText size={48} className="text-gray-400 mb-4" />
                <p className="text-lg font-medium text-gray-600">No documents uploaded</p>
                <p className="text-sm text-gray-500 mt-1">Upload your first document to get started</p>
              </div>
            )}
          </div>
        );

      case "contact":
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-800">Contact Information</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <InfoCard 
                icon={<FiPhoneCall size={20} />} 
                label="Phone" 
                value={employee.user?.phone || "N/A"} 
              />
              <InfoCard 
                icon={<FiMail size={20} />} 
                label="Email" 
                value={employee.user?.email || "N/A"} 
              />
              <InfoCard 
                icon={<FiMapPin size={20} />} 
                label="City" 
                value={employee.user?.address?.city || "N/A"} 
              />
              <InfoCard 
                icon={<FiMapPin size={20} />} 
                label="State" 
                value={employee.user?.address?.state || "N/A"} 
              />
              <InfoCard 
                icon={<FiMapPin size={20} />} 
                label="Country" 
                value={employee.user?.address?.country || "N/A"} 
              />
              <InfoCard 
                icon={<FiMapPin size={20} />} 
                label="Postal Code" 
                value={employee.user?.address?.postal_code || "N/A"} 
              />
            </div>

            <div className="mt-8">
              <h4 className="text-md font-semibold text-gray-800 mb-4">Emergency Contact</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <InfoCard 
                  icon={<FiUser size={20} />} 
                  label="Contact Name" 
                  value={employee.user?.emergency_contact?.name || "N/A"} 
                />
                <InfoCard 
                  icon={<FiPhoneCall size={20} />} 
                  label="Relationship" 
                  value={employee.user?.emergency_contact?.relation || "N/A"} 
                />
                <InfoCard 
                  icon={<FiPhoneCall size={20} />} 
                  label="Contact Number" 
                  value={employee.user?.emergency_contact?.contact_number || "N/A"} 
                />
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      {loader && <Loader />}
      <Alert alert={alert} setAlert={setAlert} />
      
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Profile Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 to-blue-700 shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-700 opacity-90"></div>
          <div className="absolute top-0 right-0 -mt-20 -mr-20 h-64 w-64 rounded-full bg-white opacity-10"></div>
          <div className="absolute bottom-0 left-0 -mb-20 -ml-20 h-48 w-48 rounded-full bg-white opacity-10"></div>
          
          <div className="relative p-8 md:p-12">
            <div className="flex flex-col md:flex-row items-center gap-8">
              {/* Profile Image */}
              <div className="relative group">
                <div className="relative w-32 h-32 md:w-40 md:h-40">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white to-gray-200 shadow-xl"></div>
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="Profile"
                      className="relative w-full h-full rounded-full object-cover border-4 border-white shadow-xl"
                    />
                  ) : (
                    <div className="relative w-full h-full rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center border-4 border-white shadow-xl">
                      <span className="text-4xl font-bold text-gray-500">
                        {user.name?.charAt(0)?.toUpperCase() || "U"}
                      </span>
                    </div>
                  )}
                  <label htmlFor="profile-upload" className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer flex items-center justify-center">
                    <div className="text-center text-white">
                      <FiUpload size={24} className="mx-auto mb-1" />
                      <span className="text-xs font-medium">Change</span>
                    </div>
                  </label>
                  <input
                    id="profile-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </div>
              </div>

              {/* User Info */}
              <div className="flex-1 text-center md:text-left">
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                  {user.name || "Unknown"}
                </h1>
                <p className="text-xl text-blue-100 mb-4">
                  {employee.user?.position || "Position not assigned"}
                </p>
                <div className="flex flex-wrap justify-center md:justify-start gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm">
                    <FiBriefcase size={16} />
                    {employee.department?.name || "No Department"}
                  </span>
                  <span className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm ${
                    employee.status === "Active" ? "bg-green-500/30" : "bg-red-500/30"
                  }`}>
                    <FiShield size={16} />
                    {employee.status || "Unknown"}
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm">
                    <FiUser size={16} />
                    {employee.employeeId || "N/A"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard 
            icon={<FiBriefcase size={24} />} 
            label="Tasks Assigned" 
            value={employee.tasks?.length || 0} 
            color="blue"
          />
          <StatCard 
            icon={<FiUser size={24} />} 
            label="Team Members" 
            value={members.length || 0} 
            color="green"
          />
          <StatCard 
            icon={<FiCalendar size={24} />} 
            label="Joined Date" 
            value={employee.date_of_joining 
              ? new Date(employee.date_of_joining).toLocaleDateString() 
              : "N/A"} 
            color="purple"
          />
          <StatCard 
            icon={<FiShield size={24} />} 
            label="Status" 
            value={employee.status || "N/A"} 
            color={employee.status === "Active" ? "green" : "red"}
          />
        </div>

        {/* Main Content with Tabs */}
        <div className="rounded-3xl bg-white shadow-xl overflow-hidden">
          {/* Tab Navigation */}
          <div className="border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white p-2">
            <div className="flex gap-2 overflow-x-auto">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-300 whitespace-nowrap ${
                    activeTab === tab.key
                      ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg scale-105"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-6 md:p-8">
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              {renderTabContent()}
            </div>
          </div>
        </div>

        {/* Current Projects Section */}
        {activeTab === "overview" && employee.tasks?.length > 0 && (
          <div className="rounded-3xl bg-white shadow-xl overflow-hidden">
            <div className="border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white p-6">
              <h3 className="text-xl font-semibold text-gray-800">Current Projects</h3>
            </div>
            <div className="p-6">
              <div className="grid gap-4">
                {employee.tasks.map((task, idx) => (
                  <div
                    key={idx}
                    className="group flex items-center justify-between rounded-2xl border border-gray-200 bg-gradient-to-br from-white to-gray-50 p-5 shadow-sm transition-all duration-300 hover:shadow-md hover:border-blue-300"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`flex-shrink-0 rounded-xl p-3 text-white shadow-md ${
                        task.status === "pending" 
                          ? "bg-gradient-to-br from-orange-500 to-orange-600" 
                          : "bg-gradient-to-br from-green-500 to-green-600"
                      }`}>
                        <FiBriefcase size={20} />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800 capitalize">{task.title}</p>
                        <p className="text-sm text-gray-600">
                          Due: {task.deadline ? new Date(task.deadline).toLocaleDateString() : "No deadline"}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${
                        task.status === "pending"
                          ? "bg-orange-100 text-orange-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {task.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <UploadDocumentModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        employeeId={employee.employeeId || employee._id}
        onUploadSuccess={fetchEmployee}
      />
    </div>
  );
};

export default Profile;
