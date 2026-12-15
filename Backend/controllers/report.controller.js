const Employee = require("../models/employee.model");
const Attendance = require("../models/attendance.model");
const Leave = require("../models/leave.model");
const Salary = require("../models/salary.model");
const Department = require("../models/department.model");
const Task = require("../models/task.model");

const reportDefinitions = [
  { id: "employees", name: "Employee Report", description: "Employee directory, department, and employment status" },
  { id: "attendance", name: "Attendance Report", description: "Attendance records for the selected period" },
  { id: "leaves", name: "Leave Report", description: "Leave requests and their approval status" },
  { id: "payroll", name: "Payroll Report", description: "Salary and payment details for the selected period" },
  { id: "departments", name: "Department Report", description: "Department headcount and project totals" },
  { id: "performance", name: "Performance Report", description: "Task progress and completion status" },
];

const getPeriodStart = (period) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  if (period === "week") start.setDate(start.getDate() - 6);
  else if (period === "month") start.setMonth(start.getMonth() - 1);
  else if (period === "quarter") start.setMonth(start.getMonth() - 3);
  else if (period === "year") start.setFullYear(start.getFullYear() - 1);
  else return null;
  return start;
};

const quoteCsv = (value) => {
  if (value === null || value === undefined) return "";
  let text = value instanceof Date ? value.toISOString() : String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

const rowsToCsv = (rows) => {
  if (!rows.length) return "No records for this report and period.\r\n";
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  return [headers.map(quoteCsv).join(","), ...rows.map((row) => headers.map((key) => quoteCsv(row[key])).join(","))].join("\r\n") + "\r\n";
};

const loadReport = async (type, period) => {
  const periodStart = getPeriodStart(period);
  if (type === "employees") {
    const filter = periodStart ? { date_of_joining: { $gte: periodStart } } : {};
    const items = await Employee.find(filter).populate("user", "name email phone").populate("department", "name").lean();
    return items.map((item) => ({
      employeeId: item.employeeId,
      name: item.user?.name,
      email: item.user?.email,
      phone: item.user?.phone,
      department: item.department?.name,
      status: item.status,
      dateOfJoining: item.date_of_joining,
      workLocation: item.work_location,
    }));
  }
  if (type === "attendance") {
    const filter = periodStart ? { date: { $gte: periodStart } } : {};
    const items = await Attendance.find(filter).populate("employee", "name email").sort({ date: -1 }).lean();
    return items.map((item) => ({
      employee: item.employee?.name,
      email: item.employee?.email,
      date: item.date,
      status: item.status,
      checkIn: item.checkIn,
      checkOut: item.checkOut,
      workingHours: item.workingHours,
    }));
  }
  if (type === "leaves") {
    const filter = periodStart ? { startDateTime: { $gte: periodStart } } : {};
    const items = await Leave.find(filter).populate({ path: "employee", populate: { path: "user", select: "name email" } }).sort({ startDateTime: -1 }).lean();
    return items.map((item) => ({
      employee: item.employee?.user?.name,
      email: item.employee?.user?.email,
      type: item.type,
      startDate: item.startDateTime,
      endDate: item.endDateTime,
      duration: item.duration,
      status: item.status,
      reason: item.reason,
      hrRemarks: item.hrRemarks,
    }));
  }
  if (type === "payroll") {
    const filter = {};
    if (periodStart) {
      filter.$or = [
        { year: { $gt: periodStart.getFullYear() } },
        { year: periodStart.getFullYear(), month: { $gte: periodStart.getMonth() + 1 } },
      ];
    }
    const items = await Salary.find(filter).populate("user", "name email").populate("employee", "employeeId").sort({ year: -1, month: -1 }).lean();
    return items.map((item) => ({
      employeeId: item.employee?.employeeId,
      employee: item.user?.name,
      email: item.user?.email,
      salaryMonth: item.salaryMonth,
      grossSalary: item.grossSalary,
      totalDeductions: item.totalDeductions,
      netSalary: item.netSalary,
      paymentStatus: item.paymentStatus,
      paymentDate: item.paymentDate,
      paymentMethod: item.paymentMethod,
    }));
  }
  if (type === "departments") {
    const items = await Department.find().populate({ path: "head", populate: { path: "user", select: "name email" } }).populate("projects", "title name").lean();
    return items.map((item) => ({
      departmentId: item.departmentId,
      department: item.name,
      departmentCode: item.departmentCode,
      head: item.head?.user?.name,
      employeeCount: item.employees?.length || 0,
      projectCount: item.projects?.length || 0,
      active: item.status,
    }));
  }
  if (type === "performance") {
    const filter = periodStart ? { updatedAt: { $gte: periodStart } } : {};
    const items = await Task.find(filter).populate("team", "name").sort({ updatedAt: -1 }).lean();
    return items.map((item) => ({
      taskId: item.taskId,
      task: item.title,
      team: item.team?.name,
      status: item.status,
      priority: item.priority,
      progressPercent: item.progress,
      deadline: item.deadline || item.dueDate,
      completedAt: item.completed_at,
      lastUpdated: item.updatedAt,
    }));
  }
  throw new Error("Unknown report type");
};

exports.getReports = (req, res) => res.json({ reports: reportDefinitions });

exports.downloadReport = async (req, res) => {
  try {
    const { type } = req.params;
    const period = ["week", "month", "quarter", "year", "all"].includes(req.query.period) ? req.query.period : "month";
    let csv;
    let filename;

    if (type === "all") {
      const sections = await Promise.all(reportDefinitions.map(async (report) => {
        const rows = await loadReport(report.id, period);
        return `${quoteCsv(report.name)}\r\n${rowsToCsv(rows)}`;
      }));
      csv = sections.join("\r\n");
      filename = `all-reports-${period}`;
    } else {
      if (!reportDefinitions.some((report) => report.id === type)) {
        return res.status(404).json({ message: "Report not found" });
      }
      csv = rowsToCsv(await loadReport(type, period));
      filename = `${type}-report-${period}`;
    }

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}.csv"`);
    res.send(`\uFEFF${csv}`);
  } catch (error) {
    console.error("Report generation failed:", error);
    res.status(500).json({ message: "Could not generate this report" });
  }
};
