import React, { useState, useEffect } from "react";
import {
  Search,
  Download,
  DollarSign,
  TrendingUp,
  Calendar,
  Filter,
  Eye,
} from "lucide-react";
import config from "../../config";
import Loader from "../../components/Loader";
import Alert from "../../components/Alert";
import PageHeader from "../../components/ui/PageHeader";
import SectionCard from "../../components/ui/SectionCard";
import {
  PrimaryButton,
  SecondaryButton,
  IconButton,
} from "../../components/ui/PrimaryButton";
import StatusBadge from "../../components/ui/StatusBadge";
import {
  TableContainer,
  TableHead,
  TableHeaderCell,
  TableBody,
  TableRow,
  TableCell,
} from "../../components/ui/TableContainer";
import EmptyState from "../../components/ui/EmptyState";
import Modal from "../../components/ui/Modal";

const SalaryDetails = () => {
  const [salaries, setSalaries] = useState([]);
  const [loader, setLoader] = useState(false);
  const [alert, setAlert] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [selectedSalary, setSelectedSalary] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);

  useEffect(() => {
    fetchSalaries();
  }, []);

  const fetchSalaries = async () => {
    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/salaries`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      setSalaries(data.salaries || []);
    } catch (err) {
      console.error("Error fetching salaries", err);
    } finally {
      setLoader(false);
    }
  };

  const filteredSalaries = salaries.filter((salary) => {
    const matchesSearch =
      salary.employee?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      salary.employee?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept =
      departmentFilter === "All" || salary.employee?.department?.name === departmentFilter;
    return matchesSearch && matchesDept;
  });

  const totalSalary = salaries.reduce((sum, s) => sum + (s.netSalary || 0), 0);
  const avgSalary = salaries.length > 0 ? totalSalary / salaries.length : 0;

  return (
    <div className="page-container">
      {loader && <Loader />}
      <Alert alert={alert} setAlert={setAlert} />

      <PageHeader
        title="Salary Details"
        subtitle="View and manage employee salary information"
      >
        <SecondaryButton icon={Download}>Export Report</SecondaryButton>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Total Payroll</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">${totalSalary.toLocaleString()}</p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Average Salary</p>
          <p className="text-2xl font-bold text-primary-600 mt-1">${avgSalary.toLocaleString()}</p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Total Employees</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{salaries.length}</p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">This Month</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">${totalSalary.toLocaleString()}</p>
        </div>
      </div>

      {/* Search & Filter */}
      <SectionCard className="mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by employee name or email..."
              className="input-base pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="sm:w-48">
            <select
              className="input-base"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option>All Departments</option>
            </select>
          </div>
        </div>
      </SectionCard>

      {/* Salaries Table */}
      <TableContainer title="Salary Details" subtitle={`${filteredSalaries.length} records found`}>
        <TableHead>
          <tr>
            <TableHeaderCell>Employee</TableHeaderCell>
            <TableHeaderCell>Department</TableHeaderCell>
            <TableHeaderCell>Basic Salary</TableHeaderCell>
            <TableHeaderCell>Allowances</TableHeaderCell>
            <TableHeaderCell>Deductions</TableHeaderCell>
            <TableHeaderCell>Net Salary</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell className="text-right">Actions</TableHeaderCell>
          </tr>
        </TableHead>
        <TableBody>
          {filteredSalaries.length === 0 ? (
            <tr>
              <td colSpan={8}>
                <EmptyState
                  title="No salary records found"
                  description="Salary details will appear here once available."
                  icon={DollarSign}
                />
              </td>
            </tr>
          ) : (
            filteredSalaries.map((salary) => (
              <TableRow key={salary._id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600 font-semibold text-sm">
                      {salary.employee?.name?.charAt(0)?.toUpperCase() || "E"}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{salary.employee?.name || "N/A"}</p>
                      <p className="text-xs text-gray-500">{salary.employee?.email || ""}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-gray-700">{salary.employee?.department?.name || "N/A"}</TableCell>
                <TableCell className="text-sm text-gray-900 font-medium">
                  ${(salary.basicSalary || 0).toLocaleString()}
                </TableCell>
                <TableCell className="text-sm text-emerald-600">
                  +${(salary.allowances || 0).toLocaleString()}
                </TableCell>
                <TableCell className="text-sm text-red-600">
                  -${(salary.deductions || 0).toLocaleString()}
                </TableCell>
                <TableCell className="text-sm font-bold text-gray-900">
                  ${(salary.netSalary || 0).toLocaleString()}
                </TableCell>
                <TableCell>
                  <StatusBadge status={salary.status || "Paid"} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <IconButton
                      onClick={() => {
                        setSelectedSalary(salary);
                        setShowViewModal(true);
                      }}
                      title="View Details"
                    >
                      <Eye size={16} className="text-gray-500" />
                    </IconButton>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </TableContainer>

      {/* View Salary Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Salary Details"
        size="lg"
      >
        {selectedSalary && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Employee</p>
                <p className="text-sm text-gray-900 mt-1">{selectedSalary.employee?.name}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Department</p>
                <p className="text-sm text-gray-900 mt-1">{selectedSalary.employee?.department?.name}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Basic Salary</p>
                <p className="text-sm text-gray-900 mt-1">${(selectedSalary.basicSalary || 0).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Allowances</p>
                <p className="text-sm text-emerald-600 mt-1">${(selectedSalary.allowances || 0).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Deductions</p>
                <p className="text-sm text-red-600 mt-1">${(selectedSalary.deductions || 0).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Net Salary</p>
                <p className="text-sm font-bold text-gray-900 mt-1">${(selectedSalary.netSalary || 0).toLocaleString()}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default SalaryDetails;