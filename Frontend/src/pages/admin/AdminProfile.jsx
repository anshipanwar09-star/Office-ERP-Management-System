import React, { useState, useEffect, useRef } from "react";
import {
  Camera,
  Trash2,
  Save,
  X,
  Loader2,
  ShieldCheck,
  Mail,
  Phone,
  Building2,
  Copy,
  Check,
  Pencil,
  AlertCircle,
  CheckCircle2,
  Users,
  Briefcase,
  CalendarClock,
} from "lucide-react";
import config from "../../config";
import PageHeader from "../../components/ui/PageHeader";
import StatsCard from "../../components/ui/StatsCard";
import { PrimaryButton, SecondaryButton, DangerButton } from "../../components/ui/PrimaryButton";
import { PageLoading } from "../../components/ui/LoadingSpinner";

const AdminProfile = ({ user: propUser }) => {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", phone: "", position: "" });
  const [formErrors, setFormErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [profileImageTimestamp, setProfileImageTimestamp] = useState(Date.now());
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const fileInputRef = useRef(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${config.BACKEND_URL}/api/admin/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch profile");
      const data = await res.json();
      setProfile(data.profile);
      setStats(data.stats || {});
      setEditForm({
        name: data.profile.name || "",
        phone: data.profile.phone || "",
        position: data.profile.position || "",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const showSuccess = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(""), 3000);
  };

  const showError = (msg) => {
    setError(msg);
    setTimeout(() => setError(""), 4000);
  };

  const validateImage = (file) => {
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      return "Please upload a JPG, PNG, or WEBP image.";
    }
    if (file.size > 2 * 1024 * 1024) {
      return "Image must be smaller than 2MB.";
    }
    return null;
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validationError = validateImage(file);
    if (validationError) {
      showError(validationError);
      e.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("profileImage", file);

    setUploading(true);
    setError("");
    try {
      const res = await fetch(`${config.BACKEND_URL}/api/admin/profile/upload-image`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Upload failed");
      }
      const data = await res.json();
      setProfile(data.user);
      showSuccess("Profile photo updated");
      setImageError(false);
      setProfileImageTimestamp(Date.now());
    } catch (err) {
      showError(err.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDeleteImage = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
      return;
    }
    setConfirmDelete(false);
    setDeleting(true);
    setError("");
    try {
      const res = await fetch(`${config.BACKEND_URL}/api/admin/profile/delete-image`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Delete failed");
      }
      const data = await res.json();
      setProfile(data.user);
      showSuccess("Profile photo removed");
      setProfileImageTimestamp(Date.now());
    } catch (err) {
      showError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const validateForm = () => {
    const errs = {};
    if (!editForm.name.trim()) errs.name = "Name is required";
    if (editForm.phone && !/^[0-9+\-\s()]{7,15}$/.test(editForm.phone.trim())) {
      errs.phone = "Enter a valid phone number";
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSaveProfile = async () => {
    setError("");
    if (!validateForm()) return;

    setSaving(true);
    try {
      const res = await fetch(`${config.BACKEND_URL}/api/admin/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editForm),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Update failed");
      }
      const data = await res.json();
      setProfile(data.user);
      setEditing(false);
      setFormErrors({});
      showSuccess("Profile updated successfully");
    } catch (err) {
      showError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setFormErrors({});
    setEditForm({
      name: profile?.name || "",
      phone: profile?.phone || "",
      position: profile?.position || "",
    });
  };

  const handleCopyId = async (id) => {
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard not available — silently ignore
    }
  };

  if (loading) {
    return <PageLoading />;
  }

  const userData = profile || propUser;

  const profileImageUrl = userData?.profile_image
    ? `${config.BACKEND_URL}${userData.profile_image}?t=${profileImageTimestamp}`
    : null;

  const displayId = userData?.staffId || userData?._id || "N/A";

  return (
    <div className="page-container">
      {/* Toast Messages */}
      <div className="fixed top-4 right-4 z-[60] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm">
        {success && (
          <div className="px-4 py-3 bg-emerald-50 text-emerald-800 rounded-lg border border-emerald-200 flex items-center gap-2 shadow-lg animate-slide-down">
            <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
            <span className="text-sm font-medium">{success}</span>
          </div>
        )}
        {error && (
          <div className="px-4 py-3 bg-red-50 text-red-800 rounded-lg border border-red-200 flex items-center gap-2 shadow-lg animate-slide-down">
            <AlertCircle size={18} className="shrink-0 text-red-600" />
            <span className="text-sm font-medium">{error}</span>
          </div>
        )}
      </div>

      <PageHeader title="Admin Profile" subtitle="Manage your profile information and settings" />

      {/* Profile Section */}
      <div className="card-base p-6 mb-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left: Avatar + Name */}
          <div className="flex flex-col items-center text-center lg:flex-row lg:items-center lg:text-left lg:gap-6">
            {/* Profile Image */}
            <div className="relative group shrink-0">
              <div className="w-28 h-28 rounded-full border-2 border-gray-200 flex items-center justify-center bg-gray-50 overflow-hidden">
                {profileImageUrl && !imageError ? (
                  <img
                    src={profileImageUrl}
                    alt="Profile"
                    onError={() => setImageError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-3xl font-bold text-gray-400">
                    {userData?.name?.charAt(0)?.toUpperCase() || "A"}
                  </span>
                )}
              </div>

              {uploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full">
                  <Loader2 size={24} className="text-white animate-spin" />
                </div>
              )}

              {!uploading && (
                <label
                  htmlFor="profile-upload"
                  className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/30 rounded-full cursor-pointer transition-all"
                  title="Change profile photo"
                >
                  <Camera
                    size={24}
                    className="text-white opacity-0 group-hover:opacity-100 transition-all"
                  />
                </label>
              )}
              <input
                id="profile-upload"
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleImageUpload}
                className="hidden"
                disabled={uploading}
              />

              {userData?.profile_image && !uploading && (
                <button
                  onClick={handleDeleteImage}
                  disabled={deleting}
                  className={`absolute -top-1 -right-1 text-white p-1.5 rounded-full shadow transition-all disabled:opacity-60 ${
                    confirmDelete ? "bg-red-700 animate-pulse" : "bg-red-500 hover:bg-red-600"
                  }`}
                  title={confirmDelete ? "Click again to confirm removal" : "Remove profile photo"}
                >
                  {deleting ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                </button>
              )}
            </div>

            {/* Name & Role */}
            <div className="mt-4 lg:mt-0">
              {editing ? (
                <div className="space-y-3 text-left">
                  <div>
                    <input
                      type="text"
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      className={`input-base text-xl font-bold ${
                        formErrors.name ? "border-red-400 focus:ring-red-500" : ""
                      }`}
                      placeholder="Name"
                    />
                    {formErrors.name && (
                      <p className="text-xs text-red-500 mt-1">{formErrors.name}</p>
                    )}
                  </div>
                  <input
                    type="text"
                    value={editForm.position}
                    onChange={(e) => setEditForm({ ...editForm, position: e.target.value })}
                    className="input-base"
                    placeholder="Position"
                  />
                </div>
              ) : (
                <>
                  <h2 className="text-3xl font-bold text-gray-900 capitalize">
                    {userData?.name}
                  </h2>
                  <p className="text-sm font-semibold text-primary-600 uppercase tracking-wider mt-1">
                    {userData?.position || "Administrator"}
                  </p>
                  <span className="inline-flex items-center gap-1.5 mt-3 px-4 py-1.5 text-xs font-semibold bg-primary-50 text-primary-700 rounded-full border border-primary-100">
                    <ShieldCheck size={14} />
                    Admin Panel
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Right: Admin Details Card */}
          <div className="card-base p-5 w-full lg:max-w-sm lg:ml-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-900">Admin ID</span>
                <button
                  onClick={() => handleCopyId(displayId)}
                  className="flex items-center gap-1.5 font-mono text-xs bg-gray-100 hover:bg-gray-200 transition-colors px-2 py-1 rounded-lg"
                  title="Copy Admin ID"
                >
                  <span className="truncate max-w-[120px]">{displayId}</span>
                  {copied ? (
                    <Check size={12} className="text-emerald-600 shrink-0" />
                  ) : (
                    <Copy size={12} className="text-gray-400 shrink-0" />
                  )}
                </button>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-gray-100">
                <Building2 size={16} className="text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-gray-900">Department</p>
                  <p className="text-sm text-gray-600">
                    {userData?.department || "Administration"}
                    {userData?.departmentCode && (
                      <span className="ml-1 text-xs text-gray-400">
                        ({userData.departmentCode})
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail size={16} className="text-gray-400 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900">Email</p>
                  <p className="text-sm text-gray-600 truncate">{userData?.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone size={16} className="text-gray-400 mt-0.5 shrink-0" />
                <div className="w-full">
                  <p className="text-sm font-semibold text-gray-900">Phone</p>
                  {editing ? (
                    <div>
                      <input
                        type="text"
                        value={editForm.phone}
                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                        className={`input-base mt-1 ${
                          formErrors.phone ? "border-red-400 focus:ring-red-500" : ""
                        }`}
                        placeholder="Phone number"
                      />
                      {formErrors.phone && (
                        <p className="text-xs text-red-500 mt-1">{formErrors.phone}</p>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-600">{userData?.phone || "—"}</p>
                  )}
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t border-gray-100">
                {editing ? (
                  <>
                    <PrimaryButton onClick={handleSaveProfile} loading={saving} icon={Save} size="sm">
                      {saving ? "Saving..." : "Save"}
                    </PrimaryButton>
                    <SecondaryButton onClick={handleCancelEdit} disabled={saving} icon={X} size="sm">
                      Cancel
                    </SecondaryButton>
                  </>
                ) : (
                  <SecondaryButton onClick={() => setEditing(true)} icon={Pencil} size="sm">
                    Edit Profile
                  </SecondaryButton>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          label="Total Employees"
          value={stats.totalEmployees ?? 0}
          icon={Users}
          color="blue"
        />
        <StatsCard
          label="Projects"
          value={stats.totalProjects ?? 0}
          icon={Briefcase}
          color="purple"
        />
        <StatsCard
          label="Departments"
          value={stats.totalDepartments ?? 0}
          icon={Building2}
          color="green"
        />
        <StatsCard
          label="Leave Pending Approvals"
          value={stats.pendingLeaves ?? 0}
          icon={CalendarClock}
          color="amber"
        />
      </div>
    </div>
  );
};

export default AdminProfile;