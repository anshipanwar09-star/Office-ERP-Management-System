import React, { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  DollarSign,
  Download,
  Printer,
  Calendar,
  TrendingUp,
  ArrowDown,
  ArrowUp,
  FileText,
  CheckCircle,
  Clock,
  AlertCircle,
} from "lucide-react";
import config from "../../config";
import Loader from "../../components/Loader";
import Alert from "../../components/Alert";

const SalarySlip = ({ user }) => {
  const [salaries, setSalaries] = useState([]);
  const [selectedSalary, setSelectedSalary] = useState(null);
  const [overview, setOverview] = useState(null);
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [loader, setLoader] = useState(false);
  const [alert, setAlert] = useState({});
  const [showPayslipModal, setShowPayslipModal] = useState(false);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  // Fetch salary overview
  const fetchSalaryOverview = async () => {
    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/salary/overview`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      const data = await res.json();
      if (res.ok) {
        setOverview(data.overview);
      }
    } catch (err) {
      console.error("Error fetching salary overview:", err);
    } finally {
      setLoader(false);
    }
  };

  // Fetch all salaries
  const fetchSalaries = async () => {
    try {
      setLoader(true);
      const res = await fetch(
        `${config.BACKEND_URL}/api/salary/my-salaries?year=${selectedYear}&month=${selectedMonth}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      const data = await res.json();
      if (res.ok) {
        setSalaries(data.salaries);
        if (data.salaries.length > 0 && !selectedSalary) {
          setSelectedSalary(data.salaries[0]);
        }
      }
    } catch (err) {
      console.error("Error fetching salaries:", err);
      setAlert({
        type: "error",
        message: "Failed to fetch salary records",
      });
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    fetchSalaryOverview();
    fetchSalaries();
  }, [selectedYear, selectedMonth]);

  const handleSelect = (salaryId) => {
    const salary = salaries.find((s) => s._id === salaryId);
    setSelectedSalary(salary);
  };

  const handleViewPayslip = (salary) => {
    setSelectedSalary(salary);
    setShowPayslipModal(true);
  };

  const handleDownloadPDF = async (salary) => {
    try {
      setLoader(true);
      const monthIndex = monthNames.indexOf(salary.salaryMonth.split(" ")[0]);
      const year = parseInt(salary.salaryMonth.split(" ")[1]);
      
      const res = await fetch(
        `${config.BACKEND_URL}/api/salary/slip-pdf/${salary._id}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (!res.ok) throw new Error("Failed to download salary slip");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `SalarySlip-${salary.salaryMonth.replace(" ", "-")}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setAlert({
        type: "success",
        message: "Salary slip downloaded successfully",
      });
    } catch (err) {
      console.error("Error downloading salary slip:", err);
      setAlert({
        type: "error",
        message: "Failed to download salary slip",
      });
    } finally {
      setLoader(false);
    }
  };

  const handlePrint = () => {
    const printContent = document.getElementById("payslip-content");
    if (printContent) {
      const originalContents = document.body.innerHTML;
      const printContents = printContent.innerHTML;
      
      document.body.innerHTML = printContents;
      window.print();
      document.body.innerHTML = originalContents;
      window.location.reload();
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case "Credited":
        return "bg-green-100 text-green-800";
      case "Pending":
        return "bg-yellow-100 text-yellow-800";
      case "Failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPaymentStatusIcon = (status) => {
    switch (status) {
      case "Credited":
        return <CheckCircle size={16} />;
      case "Pending":
        return <Clock size={16} />;
      case "Failed":
        return <AlertCircle size={16} />;
      default:
        return null;
    }
  };

  if (loader && !overview) return <Loader />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6 pt-10">
      {loader && <Loader />}
      <Alert alert={alert} setAlert={setAlert} />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Salary Management</h1>
          <p className="text-gray-600">View and manage your salary slips and payment history</p>
        </div>

        {/* Salary Overview Cards */}
        {overview && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Current Month Salary</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ₹{overview.currentMonthSalary?.toLocaleString() || 0}
                  </p>
                </div>
                <DollarSign className="w-8 h-8 text-blue-500" />
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Net Salary</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ₹{overview.netSalary?.toLocaleString() || 0}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-500" />
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-purple-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Payment Status</p>
                  <p className="text-lg font-bold text-gray-900">
                    {overview.paymentStatus}
                  </p>
                </div>
                {getPaymentStatusIcon(overview.paymentStatus)}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-orange-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Records</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {overview.totalSalaryRecords}
                  </p>
                </div>
                <FileText className="w-8 h-8 text-orange-500" />
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Salary History */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-900">Salary History</h2>
                  <div className="flex gap-2">
                    <select
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                    >
                      {monthNames.map((month, index) => (
                        <option key={index} value={index + 1}>
                          {month}
                        </option>
                      ))}
                    </select>
                    <select
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                    >
                      {[2024, 2025, 2026, 2027, 2028].map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="p-6">
                {salaries.length > 0 ? (
                  <div className="space-y-4">
                    {salaries.map((salary) => (
                      <div
                        key={salary._id}
                        className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                        onClick={() => handleViewPayslip(salary)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="bg-blue-100 p-3 rounded-lg">
                              <Calendar className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-900">
                                {salary.salaryMonth}
                              </h3>
                              <p className="text-sm text-gray-600">
                                {salary.payPeriod}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-gray-900">
                              ₹{salary.netSalary?.toLocaleString() || 0}
                            </p>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(
                                salary.paymentStatus
                              )}`}
                            >
                              {getPaymentStatusIcon(salary.paymentStatus)}
                              {salary.paymentStatus}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                    <p>No salary records found for this period</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Calendar */}
          <div className="bg-white rounded-xl shadow-sm p-6 h-fit">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Calendar</h3>
            <DatePicker
              selected={calendarDate}
              onChange={(date) => setCalendarDate(date)}
              inline
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Payslip Modal */}
      {showPayslipModal && selectedSalary && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                Payslip Details - {selectedSalary.salaryMonth}
              </h2>
              <button
                onClick={() => setShowPayslipModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <ArrowUp size={24} />
              </button>
            </div>

            <div id="payslip-content" className="p-6">
              {/* Employee Information */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Employee Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Employee Name</p>
                    <p className="font-medium">{user.name}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Employee ID</p>
                    <p className="font-medium">{user.employeeId || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Department</p>
                    <p className="font-medium">{user.department || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Position</p>
                    <p className="font-medium">{user.position || "N/A"}</p>
                  </div>
                </div>
              </div>

              {/* Payment Information */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Payment Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Salary Month</p>
                    <p className="font-medium">{selectedSalary.salaryMonth}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Pay Period</p>
                    <p className="font-medium">{selectedSalary.payPeriod}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Payment Date</p>
                    <p className="font-medium">
                      {selectedSalary.paymentDate
                        ? new Date(selectedSalary.paymentDate).toLocaleDateString()
                        : "Not processed"}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Payment Status</p>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(
                        selectedSalary.paymentStatus
                      )}`}
                    >
                      {getPaymentStatusIcon(selectedSalary.paymentStatus)}
                      {selectedSalary.paymentStatus}
                    </span>
                  </div>
                  <div>
                    <p className="text-gray-600">Payment Method</p>
                    <p className="font-medium">{selectedSalary.paymentMethod}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Transaction Reference</p>
                    <p className="font-medium">
                      {selectedSalary.transactionReference || "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Earnings */}
              <div className="bg-green-50 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <ArrowDown className="w-5 h-5 text-green-600" />
                  Earnings
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Basic Salary</span>
                    <span className="font-medium">
                      ₹{selectedSalary.earnings?.basicSalary?.toLocaleString() || 0}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">House Rent Allowance</span>
                    <span className="font-medium">
                      ₹{selectedSalary.earnings?.houseRentAllowance?.toLocaleString() || 0}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Special Allowance</span>
                    <span className="font-medium">
                      ₹{selectedSalary.earnings?.specialAllowance?.toLocaleString() || 0}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Conveyance Allowance</span>
                    <span className="font-medium">
                      ₹{selectedSalary.earnings?.conveyanceAllowance?.toLocaleString() || 0}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Medical Allowance</span>
                    <span className="font-medium">
                      ₹{selectedSalary.earnings?.medicalAllowance?.toLocaleString() || 0}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Performance Bonus</span>
                    <span className="font-medium">
                      ₹{selectedSalary.earnings?.performanceBonus?.toLocaleString() || 0}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Other Allowances</span>
                    <span className="font-medium">
                      ₹{selectedSalary.earnings?.otherAllowances?.toLocaleString() || 0}
                    </span>
                  </div>
                  <div className="border-t border-green-200 pt-2 flex justify-between font-semibold">
                    <span className="text-gray-900">Gross Salary</span>
                    <span className="text-green-700">
                      ₹{selectedSalary.grossSalary?.toLocaleString() || 0}
                    </span>
                  </div>
                </div>
              </div>

              {/* Deductions */}
              <div className="bg-red-50 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <ArrowUp className="w-5 h-5 text-red-600" />
                  Deductions
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Provident Fund</span>
                    <span className="font-medium text-red-700">
                      -₹{selectedSalary.deductions?.providentFund?.toLocaleString() || 0}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Professional Tax</span>
                    <span className="font-medium text-red-700">
                      -₹{selectedSalary.deductions?.professionalTax?.toLocaleString() || 0}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Income Tax</span>
                    <span className="font-medium text-red-700">
                      -₹{selectedSalary.deductions?.incomeTax?.toLocaleString() || 0}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Leave Deduction</span>
                    <span className="font-medium text-red-700">
                      -₹{selectedSalary.deductions?.leaveDeduction?.toLocaleString() || 0}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Late Attendance Deduction</span>
                    <span className="font-medium text-red-700">
                      -₹{selectedSalary.deductions?.lateAttendanceDeduction?.toLocaleString() || 0}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Other Deductions</span>
                    <span className="font-medium text-red-700">
                      -₹{selectedSalary.deductions?.otherDeductions?.toLocaleString() || 0}
                    </span>
                  </div>
                  <div className="border-t border-red-200 pt-2 flex justify-between font-semibold">
                    <span className="text-gray-900">Total Deductions</span>
                    <span className="text-red-700">
                      -₹{selectedSalary.totalDeductions?.toLocaleString() || 0}
                    </span>
                  </div>
                </div>
              </div>

              {/* Net Salary */}
              <div className="bg-blue-100 rounded-lg p-4 mb-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-gray-900">Net Salary</h3>
                    <p className="text-sm text-gray-600">Take-home pay</p>
                  </div>
                  <p className="text-3xl font-bold text-blue-700">
                    ₹{selectedSalary.netSalary?.toLocaleString() || 0}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 flex gap-3 justify-end">
              <button
                onClick={() => handleDownloadPDF(selectedSalary)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Download size={18} />
                Download PDF
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <Printer size={18} />
                Print
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalarySlip;
