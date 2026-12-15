import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Briefcase, Eye, Plus, Users, X, MapPin, DollarSign, CalendarDays, Building2 } from "lucide-react";
import { format } from "date-fns";
import { createPortal } from "react-dom";
import config from "../../config";

export default function HRRecruitment() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showPostJobModal, setShowPostJobModal] = useState(false);
  const [applicants, setApplicants] = useState([]);
  const [showApplicantsModal, setShowApplicantsModal] = useState(false);
  const [newJobTitle, setNewJobTitle] = useState("");
  const [newJobDept, setNewJobDept] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newExperience, setNewExperience] = useState("");
  const [newSalary, setNewSalary] = useState("");
  const [newVacancies, setNewVacancies] = useState(1);
  const [newDescription, setNewDescription] = useState("");
  const [newLastDate, setNewLastDate] = useState("");
  const [newStatus, setNewStatus] = useState("Open");
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [savingJob, setSavingJob] = useState(false);
  const [jobFormError, setJobFormError] = useState("");

  useEffect(() => {
    fetchRecruitments();
  }, []);

  const fetchApplicants = async (recruitmentId) => {
    try {
      const res = await fetch(
        `${config.BACKEND_URL}/api/applicants/recruitment/${recruitmentId}`,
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
    }
  };

  const handleViewApplicants = (job) => {
    setSelectedJob(job);
    fetchApplicants(job._id);
    setShowApplicantsModal(true);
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
        setJobs(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const createJob = async () => {
    if (!isJobFormValid()) return;

    try {
      setSavingJob(true);
      setJobFormError("");
      const res = await fetch(`${config.BACKEND_URL}/api/recruitments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          jobTitle: newJobTitle,
          department: newJobDept,
          location: newLocation,
          experience: newExperience,
          salary: newSalary,
          vacancies: Number(newVacancies),
          description: newDescription,
          lastDate: newLastDate,
          status: newStatus,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) throw new Error(data.message || "Could not post this job.");
      await fetchRecruitments();
      closeJobModal();
    } catch (err) {
      console.error(err);
      setJobFormError(err.message || "Could not post this job. Please try again.");
    } finally {
      setSavingJob(false);
    }
  };

  const isJobFormValid = () => {
    if (!newJobTitle.trim() || !newJobDept.trim() || !newLocation.trim() ||
        !newExperience.trim() || !newSalary.trim() || !newDescription.trim() ||
        !newLastDate || Number(newVacancies) < 1) {
      setJobFormError("Please complete all required fields. Vacancies must be at least 1.");
      return false;
    }
    setJobFormError("");
    return true;
  };

  const resetJobForm = () => {
    setNewJobTitle("");
    setNewJobDept("");
    setNewLocation("");
    setNewExperience("");
    setNewSalary("");
    setNewVacancies(1);
    setNewDescription("");
    setNewLastDate("");
    setNewStatus("Open");
  };

  const closeJobModal = () => {
    setShowPostJobModal(false);
    setIsEditing(false);
    setEditingId(null);
    setJobFormError("");
    resetJobForm();
  };


  const handleDelete = async (id) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this recruitment?"
  );

  if (!confirmDelete) return;

  try {
    const res = await fetch(
      `${config.BACKEND_URL}/api/recruitments/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    const data = await res.json();

    if (data.success) {
      fetchRecruitments();
      alert("Recruitment deleted successfully!");
    }
  } catch (err) {
    console.error(err);
  }
};

const handleEdit = (job) => {
  setJobFormError("");
  setIsEditing(true);
  setEditingId(job._id);

  setNewJobTitle(job.jobTitle);
  setNewJobDept(job.department);
  setNewLocation(job.location);
  setNewExperience(job.experience);
  setNewSalary(job.salary);
  setNewVacancies(job.vacancies);
  setNewDescription(job.description);
  setNewLastDate(job.lastDate?.split("T")[0] || "");
  setNewStatus(job.status);

  setShowPostJobModal(true);
};

const updateJob = async () => {
  if (!isJobFormValid()) return;
  try {
    setSavingJob(true);
    setJobFormError("");
    const res = await fetch(
      `${config.BACKEND_URL}/api/recruitments/${editingId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          jobTitle: newJobTitle,
          department: newJobDept,
          location: newLocation,
          experience: newExperience,
          salary: newSalary,
          vacancies: Number(newVacancies),
          description: newDescription,
          lastDate: newLastDate,
          status: newStatus,
        }),
      }
    );

    const data = await res.json();

    if (!res.ok || !data.success) throw new Error(data.message || "Could not update this job.");
    await fetchRecruitments();
    closeJobModal();
  } catch (err) {
    console.error(err);
    setJobFormError(err.message || "Could not update this job. Please try again.");
  } finally {
    setSavingJob(false);
  }
};

  return (
    <div className="p-4">
      {" "}
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-3xl font-bold text-gray-800 mb-6"
      >
        Recruitment{" "}
      </motion.h1>{" "}
      <div className="mb-6 flex justify-end">
        {" "}
        <button
          onClick={() => setShowPostJobModal(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4" /> Post New Job{" "}
        </button>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {" "}
        {jobs.map((job, index) => (
          <motion.div
            key={job._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl shadow border p-4"
          >
            {" "}
            <h2 className="text-lg font-semibold text-gray-800 mb-1 flex gap-2 items-center">
              <Briefcase className="w-5 h-5 text-blue-500" />{" "}
              {job.jobTitle}{" "}
            </h2>{" "}
            <p className="text-sm text-gray-700 mb-1">
              Department: {job.department}
            </p>{" "}
            <p className="text-sm text-gray-600 mb-2">
              Posted On: {format(new Date(job.createdAt), "dd MMM yyyy")}
            </p>{" "}
            <p className="text-sm text-gray-500 mb-2">Status: {job.status}</p> {" "}
            <p className="text-sm font-medium text-gray-800">
              Vacancies: {job.vacancies}
            </p>{" "}
            <div className="mt-3 flex gap-2">
  <button
    onClick={() => handleViewApplicants(job)}
    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg"
  >
    <Users className="inline w-4 h-4 mr-1" />
    Applicants
  </button>

  <button
    onClick={() => handleEdit(job)}
    className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white py-2 rounded-lg"
  >
    Edit
  </button>

  <button
    onClick={() => handleDelete(job._id)}
    className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg"
  >
    Delete
  </button>
</div>
          </motion.div>
        ))}{" "}
      </div>
      {/* Applicants Modal */}{" "}
      {showApplicantsModal && selectedJob && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center overflow-y-auto bg-slate-950/45 p-4 backdrop-blur-sm sm:p-6">
          {" "}
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            {" "}
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">
                Applicants for {selectedJob.jobTitle}{" "}
              </h2>
              <button
                onClick={() => {
                  setShowApplicantsModal(false);
                  setSelectedJob(null);
                  setApplicants([]);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            {applicants.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-slate-500">No applicants yet. Candidates can apply from the public Careers page, and submitted applications will appear here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {applicants.map((applicant) => (
                  <div
                    key={applicant._id}
                    className="border rounded-lg p-4 hover:bg-gray-50"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-gray-800">
                          {applicant.firstName} {applicant.lastName}
                        </h3>
                        <p className="text-sm text-gray-600">{applicant.email}</p>
                        <p className="text-sm text-gray-600">{applicant.phone}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          Applied: {format(new Date(applicant.appliedDate), "dd MMM yyyy")}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`px-3 py-1 rounded-full text-sm ${
                          applicant.status === "Applied" ? "bg-blue-100 text-blue-800" :
                          applicant.status === "Screening" ? "bg-yellow-100 text-yellow-800" :
                          applicant.status === "Shortlisted" ? "bg-green-100 text-green-800" :
                          applicant.status === "Interview Scheduled" ? "bg-purple-100 text-purple-800" :
                          applicant.status === "Interview Completed" ? "bg-indigo-100 text-indigo-800" :
                          applicant.status === "Offer Extended" ? "bg-orange-100 text-orange-800" :
                          applicant.status === "Hired" ? "bg-green-200 text-green-900" :
                          applicant.status === "Rejected" ? "bg-red-100 text-red-800" :
                          "bg-gray-100 text-gray-800"
                        }`}>
                          {applicant.status}
                        </span>
                        <p className="text-sm text-gray-500 mt-2">
                          {applicant.experience} years experience
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>{" "}
        </div>
      )}

      {/* Post Job Modal */}
      {showPostJobModal && createPortal(
        <div
          className="fixed inset-0 z-[1200] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeJobModal();
          }}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="job-modal-title"
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.18 }}
            className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5"
          >
            <header className="flex items-start justify-between border-b border-slate-200 px-6 py-5 sm:px-8">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                  <Briefcase className="h-5 w-5" />
                </div>
                <div>
                  <h2 id="job-modal-title" className="text-xl font-semibold text-slate-900">
                    {isEditing ? "Edit job posting" : "Post a new job"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">Add the role details candidates need to apply.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeJobModal}
                aria-label="Close job form"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                isEditing ? updateJob() : createJob();
              }}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="grid gap-5 overflow-y-auto px-6 py-6 sm:grid-cols-2 sm:px-8">
                <label className="sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Job title <span className="text-red-500">*</span></span>
                  <input required value={newJobTitle} onChange={(e) => setNewJobTitle(e.target.value)} placeholder="e.g. Senior Product Designer" className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Department <span className="text-red-500">*</span></span>
                  <span className="relative block"><Building2 className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" /><input required value={newJobDept} onChange={(e) => setNewJobDept(e.target.value)} placeholder="e.g. Design" className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100" /></span>
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Location <span className="text-red-500">*</span></span>
                  <span className="relative block"><MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" /><input required value={newLocation} onChange={(e) => setNewLocation(e.target.value)} placeholder="City or Remote" className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100" /></span>
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Experience <span className="text-red-500">*</span></span>
                  <input required value={newExperience} onChange={(e) => setNewExperience(e.target.value)} placeholder="e.g. 3+ years" className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Salary <span className="text-red-500">*</span></span>
                  <span className="relative block"><DollarSign className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" /><input required value={newSalary} onChange={(e) => setNewSalary(e.target.value)} placeholder="e.g. ₹8–12 LPA" className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100" /></span>
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Open positions <span className="text-red-500">*</span></span>
                  <input required type="number" min="1" value={newVacancies} onChange={(e) => setNewVacancies(e.target.value === "" ? "" : Number(e.target.value))} className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Last date to apply <span className="text-red-500">*</span></span>
                  <span className="relative block"><CalendarDays className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" /><input required type="date" value={newLastDate} onChange={(e) => setNewLastDate(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100" /></span>
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Posting status</span>
                  <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100">
                    <option value="Open">Open</option>
                    <option value="Closed">Closed</option>
                  </select>
                </label>
                <label className="sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Job description <span className="text-red-500">*</span></span>
                  <textarea required rows={5} value={newDescription} onChange={(e) => setNewDescription(e.target.value)} placeholder="Describe the role, responsibilities, and qualifications..." className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
                </label>
                {jobFormError && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2">{jobFormError}</p>}
              </div>

              <footer className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 sm:px-8">
                <button type="button" onClick={closeJobModal} disabled={savingJob} className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50">Cancel</button>
                <button type="submit" disabled={savingJob} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-60">
                  <Plus className="h-4 w-4" />{savingJob ? "Saving…" : isEditing ? "Save changes" : "Post job"}
                </button>
              </footer>
            </form>
          </motion.section>
        </div>,
        document.body,
      )}
    </div>
  );
}
