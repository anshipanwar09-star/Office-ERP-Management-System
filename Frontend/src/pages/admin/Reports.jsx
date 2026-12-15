import React, { useEffect, useState } from "react";
import {
  Download,
  FileText,
  TrendingUp,
  Users,
  Calendar,
  BarChart3,
  PieChart,
} from "lucide-react";
import config from "../../config";
import Alert from "../../components/Alert";
import PageHeader from "../../components/ui/PageHeader";
import SectionCard from "../../components/ui/SectionCard";
import { PrimaryButton, SecondaryButton } from "../../components/ui/PrimaryButton";
import StatsCard from "../../components/ui/StatsCard";

const REPORT_ICONS = {
  employees: Users,
  attendance: Calendar,
  leaves: FileText,
  payroll: TrendingUp,
  departments: BarChart3,
  performance: PieChart,
};

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState("");
  const [downloadCount, setDownloadCount] = useState(0);
  const [alert, setAlert] = useState({});
  const [selectedPeriod, setSelectedPeriod] = useState("month");

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await fetch(`${config.BACKEND_URL}/api/reports`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Could not load reports");
        setReports(data.reports || []);
      } catch (error) {
        setAlert({ type: "error", message: error.message || "Could not load reports" });
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const downloadReport = async (type) => {
    const requestKey = type;
    try {
      setDownloading(requestKey);
      const res = await fetch(
        `${config.BACKEND_URL}/api/reports/download/${type}?period=${selectedPeriod}`,
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Report download failed");
      }

      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const disposition = res.headers.get("Content-Disposition") || "";
      const filename = disposition.match(/filename="?([^";]+)"?/i)?.[1] || `${type}-report-${selectedPeriod}.csv`;
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
      setDownloadCount((count) => count + 1);
      setAlert({ type: "success", message: `${filename} downloaded` });
    } catch (error) {
      setAlert({ type: "error", message: error.message || "Report download failed" });
    } finally {
      setDownloading("");
    }
  };

  const periodLabel = {
    week: "Last 7 days",
    month: "Last 30 days",
    quarter: "Last 3 months",
    year: "Last 12 months",
    all: "All time",
  }[selectedPeriod];

  return (
    <div className="page-container">
      <Alert alert={alert} setAlert={setAlert} />

      <PageHeader title="Reports" subtitle="Generate and download organizational reports">
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Report period"
            value={selectedPeriod}
            onChange={(event) => setSelectedPeriod(event.target.value)}
            className="input-base min-w-[160px]"
          >
            <option value="week">Last 7 days</option>
            <option value="month">Last 30 days</option>
            <option value="quarter">Last 3 months</option>
            <option value="year">Last 12 months</option>
            <option value="all">All time</option>
          </select>
          <SecondaryButton
            icon={Download}
            onClick={() => downloadReport("all")}
            disabled={!!downloading || loading || reports.length === 0}
          >
            {downloading === "all" ? "Preparing…" : "Export All"}
          </SecondaryButton>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <StatsCard label="Available Reports" value={loading ? "…" : reports.length} icon={FileText} color="blue" />
        <StatsCard label="Downloads This Session" value={downloadCount} icon={Download} color="green" />
        <StatsCard label="Selected Period" value={periodLabel} icon={Calendar} color="purple" />
      </div>

      <SectionCard title="Available Reports" subtitle="Generate a CSV or use the download button for the selected period">
        {loading ? (
          <div className="py-12 text-center text-gray-500">Loading reports…</div>
        ) : reports.length === 0 ? (
          <div className="py-12 text-center text-gray-500">No reports are available.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {reports.map((report) => {
              const Icon = REPORT_ICONS[report.id] || FileText;
              const isDownloading = downloading === report.id;
              return (
                <div key={report.id} className="p-5 border border-gray-200 rounded-xl hover:border-primary-300 hover:shadow-sm transition-all">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-primary-50 text-primary-600 rounded-lg">
                      <Icon size={24} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{report.name}</h3>
                      <p className="text-xs text-gray-500 mt-1">{report.description}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <PrimaryButton
                      size="sm"
                      className="flex-1"
                      onClick={() => downloadReport(report.id)}
                      loading={isDownloading}
                      disabled={!!downloading}
                    >
                      Generate CSV
                    </PrimaryButton>
                    <button
                      type="button"
                      onClick={() => downloadReport(report.id)}
                      disabled={!!downloading}
                      aria-label={`Download ${report.name}`}
                      title={`Download ${report.name}`}
                      className="inline-flex items-center justify-center px-3 py-1.5 text-xs bg-white text-gray-700 rounded-lg border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Download size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>
    </div>
  );
};

export default Reports;
