import React, { useState, useEffect } from "react";
import {
  Search,
  Download,
  DollarSign,
  TrendingUp,
  CreditCard,
  Wallet,
  Eye,
  Filter,
} from "lucide-react";
import config from "../../../config";
import Loader from "../../../components/Loader";
import Alert from "../../../components/Alert";
import PageHeader from "../../../components/ui/PageHeader";
import SectionCard from "../../../components/ui/SectionCard";
import {
  PrimaryButton,
  SecondaryButton,
  IconButton,
} from "../../../components/ui/PrimaryButton";
import StatusBadge from "../../../components/ui/StatusBadge";
import {
  TableContainer,
  TableHead,
  TableHeaderCell,
  TableBody,
  TableRow,
  TableCell,
} from "../../../components/ui/TableContainer";
import EmptyState from "../../../components/ui/EmptyState";
import Modal from "../../../components/ui/Modal";

const Accounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [loader, setLoader] = useState(false);
  const [alert, setAlert] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/accounts`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      setAccounts(data.accounts || []);
    } catch (err) {
      console.error("Error fetching accounts", err);
    } finally {
      setLoader(false);
    }
  };

  const filteredAccounts = accounts.filter((account) => {
    const matchesSearch =
      account.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.accountNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "All" || account.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const totalBalance = accounts.reduce((sum, a) => sum + (a.balance || 0), 0);
  const totalIncome = accounts.reduce((sum, a) => sum + (a.income || 0), 0);
  const totalExpenses = accounts.reduce((sum, a) => sum + (a.expenses || 0), 0);

  return (
    <div className="page-container">
      {loader && <Loader />}
      <Alert alert={alert} setAlert={setAlert} />

      <PageHeader
        title="Accounts"
        subtitle="Manage financial accounts and transactions"
      >
        <SecondaryButton icon={Download}>Export Statement</SecondaryButton>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Total Balance</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">${totalBalance.toLocaleString()}</p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Total Income</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">${totalIncome.toLocaleString()}</p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Total Expenses</p>
          <p className="text-2xl font-bold text-red-600 mt-1">${totalExpenses.toLocaleString()}</p>
        </div>
        <div className="card-base p-5">
          <p className="text-sm text-gray-500">Accounts</p>
          <p className="text-2xl font-bold text-primary-600 mt-1">{accounts.length}</p>
        </div>
      </div>

      {/* Search & Filter */}
      <SectionCard className="mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search accounts by name or number..."
              className="input-base pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="sm:w-48">
            <select
              className="input-base"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option>All Types</option>
              <option>Savings</option>
              <option>Current</option>
              <option>Credit</option>
            </select>
          </div>
        </div>
      </SectionCard>

      {/* Accounts Table */}
      <TableContainer title="All Accounts" subtitle={`${filteredAccounts.length} accounts found`}>
        <TableHead>
          <tr>
            <TableHeaderCell>Account Name</TableHeaderCell>
            <TableHeaderCell>Account Number</TableHeaderCell>
            <TableHeaderCell>Type</TableHeaderCell>
            <TableHeaderCell>Balance</TableHeaderCell>
            <TableHeaderCell>Income</TableHeaderCell>
            <TableHeaderCell>Expenses</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell className="text-right">Actions</TableHeaderCell>
          </tr>
        </TableHead>
        <TableBody>
          {filteredAccounts.length === 0 ? (
            <tr>
              <td colSpan={8}>
                <EmptyState
                  title="No accounts found"
                  description="Add your first account to get started."
                  icon={Wallet}
                />
              </td>
            </tr>
          ) : (
            filteredAccounts.map((account) => (
              <TableRow key={account._id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600">
                      <Wallet size={20} />
                    </div>
                    <span className="font-medium text-gray-900">{account.name || "N/A"}</span>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-gray-600 font-mono">
                  {account.accountNumber || "N/A"}
                </TableCell>
                <TableCell className="text-sm text-gray-700">{account.type || "N/A"}</TableCell>
                <TableCell className="text-sm font-medium text-gray-900">
                  ${(account.balance || 0).toLocaleString()}
                </TableCell>
                <TableCell className="text-sm text-emerald-600">
                  ${(account.income || 0).toLocaleString()}
                </TableCell>
                <TableCell className="text-sm text-red-600">
                  ${(account.expenses || 0).toLocaleString()}
                </TableCell>
                <TableCell>
                  <StatusBadge status={account.status || "Active"} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <IconButton
                      onClick={() => {
                        setSelectedAccount(account);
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

      {/* View Account Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title={selectedAccount?.name || "Account Details"}
        size="lg"
      >
        {selectedAccount && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Account Number</p>
                <p className="text-sm text-gray-900 mt-1 font-mono">{selectedAccount.accountNumber}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Type</p>
                <p className="text-sm text-gray-900 mt-1">{selectedAccount.type}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Balance</p>
                <p className="text-sm font-bold text-gray-900 mt-1">${(selectedAccount.balance || 0).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase">Status</p>
                <div className="mt-1">
                  <StatusBadge status={selectedAccount.status || "Active"} />
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Accounts;