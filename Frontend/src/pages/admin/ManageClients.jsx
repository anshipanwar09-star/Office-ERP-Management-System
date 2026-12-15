import React, { useEffect, useState } from "react";
import {
  Users,
  DollarSign,
  Briefcase,
  Search,
  Plus,
  Edit,
  Trash2,
  X,
  MapPin,
  Mail,
  Phone,
  Building,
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
import AddClientModal from "../../components/AddClientModal";
import EditClientModal from "../../components/EditClientModal";

const ManageClients = () => {
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [industryFilter, setIndustryFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [loader, setLoader] = useState(false);
  const [alert, setAlert] = useState({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    fetchClients();
    fetchEmployees();
  }, []);

  const fetchClients = async () => {
    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/clients`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      setClients(data.clients || []);
    } catch (err) {
      console.error("Error fetching clients", err);
    } finally {
      setLoader(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await fetch(`${config.BACKEND_URL}/api/employees`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      setEmployees(data.employees || []);
    } catch (err) {
      console.error("Error fetching employees", err);
    }
  };

  const filteredClients = clients.filter((client) => {
    const matchesSearch =
      client.clientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.contactPerson?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "All" || client.status === statusFilter;
    const matchesIndustry =
      industryFilter === "All" || client.industry === industryFilter;
    const matchesPayment =
      paymentFilter === "All" || client.paymentStatus === paymentFilter;
    return matchesSearch && matchesStatus && matchesIndustry && matchesPayment;
  });

  const totalClients = clients.length;
  const activeClients = clients.filter((c) => c.status === "Active").length;
  const inProgressClients = clients.filter((c) => c.status === "In Progress").length;
  const completedClients = clients.filter((c) => c.status === "Completed").length;

  const handleDelete = async (client) => {
    const confirmed = confirm(`Are you sure you want to delete ${client.clientName}?`);
    if (!confirmed) return;

    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/clients/${client._id}`, {
        method: "DELETE",
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });
      const data = await res.json();
      if (res.ok) {
        setAlert({ type: "success", message: data.message });
        fetchClients();
      } else {
        setAlert({ type: "error", message: data.message });
      }
    } catch (err) {
      setAlert({ type: "error", message: err.message });
    } finally {
      setLoader(false);
    }
  };

  const handleEdit = (client) => {
    setSelectedClient(client);
    setShowEditModal(true);
  };

  const handleView = (client) => {
    setSelectedClient(client);
    setShowViewModal(true);
  };

  // Get unique industries for filter
  const industries = [...new Set(clients.map(c => c.industry).filter(Boolean))];

  return (
    <div className="page-container">
      {loader && <Loader />}
      <Alert alert={alert} setAlert={setAlert} />

      <PageHeader
        title="Manage Clients"
        subtitle="Manage client relationships and partnerships"
      >
        <PrimaryButton onClick={() => setShowAddModal(true)} icon={Plus}>
          Add Client
        </PrimaryButton>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="card-base p-4">
          <p className="text-xs text-gray-500">Total Clients</p>
          <p className="text-xl font-bold text-gray-900 mt-1">{totalClients}</p>
        </div>
        <div className="card-base p-4">
          <p className="text-xs text-gray-500">Active</p>
          <p className="text-xl font-bold text-emerald-600 mt-1">{activeClients}</p>
        </div>
        <div className="card-base p-4">
          <p className="text-xs text-gray-500">In Progress</p>
          <p className="text-xl font-bold text-blue-600 mt-1">{inProgressClients}</p>
        </div>
        <div className="card-base p-4">
          <p className="text-xs text-gray-500">Completed</p>
          <p className="text-xl font-bold text-gray-600 mt-1">{completedClients}</p>
        </div>
      </div>

      {/* Search & Filter */}
      <SectionCard className="mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by client name, company, or email..."
              className="input-base pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
            <select
              className="input-base min-w-[140px]"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option>All Status</option>
              <option>Active</option>
              <option>In Progress</option>
              <option>On Hold</option>
              <option>Completed</option>
              <option>Inactive</option>
            </select>
            <select
              className="input-base min-w-[140px]"
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
            >
              <option>All Industries</option>
              {industries.map((industry) => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </select>
            <select
              className="input-base min-w-[140px]"
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
            >
              <option>All Payment</option>
              <option>Paid</option>
              <option>Pending</option>
              <option>Overdue</option>
            </select>
          </div>
        </div>
      </SectionCard>

      {/* Clients Table */}
      <TableContainer title="All Clients" subtitle={`${filteredClients.length} clients found`}>
        <TableHead>
          <tr>
            <TableHeaderCell>Client ID</TableHeaderCell>
            <TableHeaderCell>Client Name</TableHeaderCell>
            <TableHeaderCell>Company</TableHeaderCell>
            <TableHeaderCell>Industry</TableHeaderCell>
            <TableHeaderCell>Contact Person</TableHeaderCell>
            <TableHeaderCell>Email</TableHeaderCell>
            <TableHeaderCell>Phone</TableHeaderCell>
            <TableHeaderCell>Project Name</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell>Priority</TableHeaderCell>
            <TableHeaderCell>Payment</TableHeaderCell>
            <TableHeaderCell>Created</TableHeaderCell>
            <TableHeaderCell className="text-right">Actions</TableHeaderCell>
          </tr>
        </TableHead>
        <TableBody>
          {filteredClients.length === 0 ? (
            <tr>
              <td colSpan={13}>
                <EmptyState
                  title="No clients found"
                  description="Add your first client to get started."
                  icon={Users}
                />
              </td>
            </tr>
          ) : (
            filteredClients.map((client) => (
              <TableRow key={client._id}>
                <TableCell>
                  <span className="text-xs font-mono text-primary-600 bg-primary-50 px-1.5 py-0.5 rounded">
                    {client.clientId || "N/A"}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600 font-semibold text-sm">
                      {client.clientName?.charAt(0)?.toUpperCase() || "C"}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{client.clientName || "N/A"}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-700">{client.companyName || "N/A"}</span>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-700">{client.industry || "N/A"}</span>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-700">{client.contactPerson?.name || "N/A"}</span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5 text-sm text-gray-600">
                    <Mail size={14} className="text-gray-400" />
                    {client.contactPerson?.email || "N/A"}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5 text-sm text-gray-600">
                    <Phone size={14} className="text-gray-400" />
                    {client.contactPerson?.phone || "N/A"}
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-gray-700">{client.projectDetails?.projectName || "N/A"}</span>
                </TableCell>
                <TableCell>
                  <StatusBadge status={client.status || "Active"} />
                </TableCell>
                <TableCell>
                  <span className={`text-sm font-medium ${
                    client.priority === "High" ? "text-red-600" :
                    client.priority === "Medium" ? "text-amber-600" :
                    "text-gray-600"
                  }`}>
                    {client.priority || "Medium"}
                  </span>
                </TableCell>
                <TableCell>
                  <span className={`text-sm font-medium ${
                    client.paymentStatus === "Paid" ? "text-emerald-600" :
                    client.paymentStatus === "Overdue" ? "text-red-600" :
                    "text-amber-600"
                  }`}>
                    {client.paymentStatus || "Pending"}
                  </span>
                </TableCell>
                <TableCell className="text-sm text-gray-500">
                  {client.createdAt ? new Date(client.createdAt).toLocaleDateString() : "N/A"}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <IconButton
                      onClick={() => handleView(client)}
                      title="View Details"
                    >
                      <Eye size={16} className="text-gray-500" />
                    </IconButton>
                    <IconButton
                      onClick={() => handleEdit(client)}
                      title="Edit"
                    >
                      <Edit size={16} className="text-primary-600" />
                    </IconButton>
                    <IconButton
                      onClick={() => handleDelete(client)}
                      title="Delete"
                    >
                      <Trash2 size={16} className="text-red-500" />
                    </IconButton>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </TableContainer>

      {/* View Client Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title={selectedClient?.clientName || "Client Details"}
        size="lg"
      >
        {selectedClient && (
          <div className="space-y-6">
            {/* Basic Information */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Basic Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Client ID</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.clientId || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Client Name</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.clientName || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Company Name</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.companyName || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Industry</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.industry || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Website</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.website || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Status</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.status || "N/A"}</p>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Contact Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Contact Person</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.contactPerson?.name || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Designation</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.contactPerson?.designation || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.contactPerson?.email || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.contactPerson?.phone || "N/A"}</p>
                </div>
              </div>
            </div>

            {/* Address */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Address</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Country</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.address?.country || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">State</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.address?.state || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">City</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.address?.city || "N/A"}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-gray-500">Full Address</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.address?.fullAddress || "N/A"}</p>
                </div>
              </div>
            </div>

            {/* Project Details */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Project Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Project Name</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.projectDetails?.projectName || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Project Manager</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.projectDetails?.assignedProjectManager?.user?.name || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Team Size</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.projectDetails?.teamSize || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Contract Start</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.projectDetails?.contractStartDate ? new Date(selectedClient.projectDetails.contractStartDate).toLocaleDateString() : "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Contract End</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.projectDetails?.contractEndDate ? new Date(selectedClient.projectDetails.contractEndDate).toLocaleDateString() : "N/A"}</p>
                </div>
              </div>
            </div>

            {/* Business Information */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Business Information</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Priority</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.priority || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Payment Status</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.paymentStatus || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Created Date</p>
                  <p className="text-sm font-medium text-gray-900">{selectedClient.createdAt ? new Date(selectedClient.createdAt).toLocaleDateString() : "N/A"}</p>
                </div>
              </div>
              {selectedClient.notes && (
                <div className="mt-4">
                  <p className="text-xs text-gray-500">Notes</p>
                  <p className="text-sm font-medium text-gray-900 mt-1">{selectedClient.notes}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Add Client Modal */}
      <AddClientModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={() => {
          fetchClients();
          setAlert({ type: "success", message: "Client created successfully!" });
        }}
        employees={employees}
      />

      {/* Edit Client Modal */}
      <EditClientModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedClient(null);
        }}
        onSuccess={() => {
          fetchClients();
          setAlert({ type: "success", message: "Client updated successfully!" });
        }}
        employees={employees}
        client={selectedClient}
      />
    </div>
  );
};

export default ManageClients;