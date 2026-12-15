import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Briefcase, CalendarDays, MapPin, Users } from "lucide-react";
import config from "../config";
import ApplicationForm from "../components/ApplicationForm";

export default function Careers() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submittedApplication, setSubmittedApplication] = useState(null);

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const response = await fetch(`${config.BACKEND_URL}/api/recruitments`);
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.message || "Could not load open positions.");
        }
        const today = new Date().toISOString().slice(0, 10);
        setJobs((data.data || []).filter((job) =>
          job.status === "Open" && (!job.lastDate || job.lastDate.slice(0, 10) >= today)
        ));
      } catch (loadError) {
        setError(loadError.message || "Could not load open positions.");
      } finally {
        setLoading(false);
      }
    };

    loadJobs();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/careers" className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <span className="rounded-lg bg-blue-600 p-2 text-white"><Briefcase className="h-5 w-5" /></span>
            Office ERP Careers
          </Link>
          <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-blue-700">Staff sign in</Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <section className="mb-10 rounded-3xl bg-gradient-to-br from-blue-700 to-indigo-800 px-6 py-10 text-white shadow-lg sm:px-10">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-100">Join our team</p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Find your next opportunity</h1>
          <p className="mt-3 max-w-2xl text-blue-100">Explore open roles and send your application directly to our hiring team.</p>
        </section>

        {submittedApplication && (
          <div role="status" className="mb-8 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
            Your application has been submitted successfully{submittedApplication.applicationId ? ` (ID: ${submittedApplication.applicationId})` : ""}. Our hiring team will review it.
          </div>
        )}

        {error && <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>}

        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Open positions</h2>
            <p className="mt-1 text-sm text-slate-500">{jobs.length} role{jobs.length === 1 ? "" : "s"} available</p>
          </div>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">Loading open positions…</div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <Briefcase className="mx-auto h-9 w-9 text-slate-300" />
            <h3 className="mt-3 font-semibold text-slate-800">No open positions right now</h3>
            <p className="mt-1 text-sm text-slate-500">Please check again later.</p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {jobs.map((job, index) => (
              <motion.article
                key={job._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.04, 0.24) }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-blue-700">{job.department}</p>
                    <h3 className="mt-1 text-xl font-bold text-slate-900">{job.jobTitle}</h3>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Hiring</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-slate-400" />{job.location}</span>
                  <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4 text-slate-400" />{job.vacancies} opening{job.vacancies === 1 ? "" : "s"}</span>
                  {job.lastDate && <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-slate-400" />Apply by {new Date(job.lastDate).toLocaleDateString()}</span>}
                </div>
                <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-slate-600">
                  {job.experience && <span className="rounded-full bg-slate-100 px-3 py-1">{job.experience} experience</span>}
                  {job.salary && <span className="rounded-full bg-slate-100 px-3 py-1">{job.salary}</span>}
                </div>
                <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-600">{job.description}</p>
                <button
                  type="button"
                  onClick={() => { setSubmittedApplication(null); setSelectedJob(job); }}
                  className="mt-6 w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200"
                >
                  Apply for this role
                </button>
              </motion.article>
            ))}
          </div>
        )}
      </main>

      {selectedJob && (
        <ApplicationForm
          recruitment={selectedJob}
          onClose={() => setSelectedJob(null)}
          onSuccess={(application) => {
            setSubmittedApplication(application);
            setSelectedJob(null);
          }}
        />
      )}
    </div>
  );
}
