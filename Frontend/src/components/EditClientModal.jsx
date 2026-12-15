import React, { useState, useEffect } from "react";
import Loader from "../components/Loader";
import Alert from "../components/Alert";
import config from "../config";

const EditClientModal = ({ isOpen, onClose, onSuccess, employees, client }) => {
  const [loader, setLoader] = useState(false);
  const [alert, setAlert] = useState({});
  const [activeTab, setActiveTab] = useState("basic");

  // Basic Information
  const [clientName, setClientName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("");
  const [website, setWebsite] = useState("");
  const [clientLogo, setClientLogo] = useState("");

  // Contact Information
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactDesignation, setContactDesignation] = useState("");

  // Address
  const [country, setCountry] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [fullAddress, setFullAddress] = useState("");

  // Project Details
  const [projectName, setProjectName] = useState("");
  const [assignedProjectManager, setAssignedProjectManager] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [contractStartDate, setContractStartDate] = useState("");
  const [contractEndDate, setContractEndDate] = useState("");

  // Business Information
  const [status, setStatus] = useState("Active");
  const [priority, setPriority] = useState("Medium");
  const [paymentStatus, setPaymentStatus] = useState("Pending");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (client) {
      setClientName(client.clientName || "");
      setCompanyName(client.companyName || "");
      setIndustry(client.industry || "");
      setWebsite(client.website || "");
      setClientLogo(client.clientLogo || "");
      setContactName(client.contactPerson?.name || "");
      setContactEmail(client.contactPerson?.email || "");
      setContactPhone(client.contactPerson?.phone || "");
      setContactDesignation(client.contactPerson?.designation || "");
      setCountry(client.address?.country || "");
      setState(client.address?.state || "");
      setCity(client.address?.city || "");
      setFullAddress(client.address?.fullAddress || "");
      setProjectName(client.projectDetails?.projectName || "");
      setAssignedProjectManager(client.projectDetails?.assignedProjectManager?._id || "");
      setTeamSize(client.projectDetails?.teamSize || "");
      setContractStartDate(client.projectDetails?.contractStartDate?.split('T')[0] || "");
      setContractEndDate(client.projectDetails?.contractEndDate?.split('T')[0] || "");
      setStatus(client.status || "Active");
      setPriority(client.priority || "Medium");
      setPaymentStatus(client.paymentStatus || "Pending");
      setNotes(client.notes || "");
    }
  }, [client]);

  const validateForm = () => {
    if (!clientName.trim()) {
      setAlert({ type: "error", message: "Client Name is required" });
      return false;
    }
    if (!companyName.trim()) {
      setAlert({ type: "error", message: "Company Name is required" });
      return false;
    }
    if (!contactName.trim()) {
      setAlert({ type: "error", message: "Contact Person Name is required" });
      return false;
    }
    if (!contactEmail.trim()) {
      setAlert({ type: "error", message: "Contact Person Email is required" });
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactEmail)) {
      setAlert({ type: "error", message: "Invalid email format" });
      return false;
    }
    if (!contactPhone.trim()) {
      setAlert({ type: "error", message: "Contact Person Phone is required" });
      return false;
    }
    const phoneRegex = /^[+]?[\d\s\-()]+$/;
    if (!phoneRegex.test(contactPhone) || contactPhone.replace(/\D/g, '').length < 10) {
      setAlert({ type: "error", message: "Invalid phone number format" });
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setLoader(true);
      const res = await fetch(`${config.BACKEND_URL}/api/clients/${client._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: JSON.stringify({
          clientName,
          companyName,
          industry,
          website,
          clientLogo,
          contactPerson: {
            name: contactName,
            email: contactEmail,
            phone: contactPhone,
            designation: contactDesignation,
          },
          address: {
            country,
            state,
            city,
            fullAddress,
          },
          projectDetails: {
            projectName,
            assignedProjectManager,
            teamSize,
            contractStartDate,
            contractEndDate,
          },
          status,
          priority,
          paymentStatus,
          notes,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        onSuccess();
        onClose();
      } else {
        setAlert({ type: "error", message: data.message });
      }
    } catch (err) {
      setAlert({ type: "error", message: err.message });
    } finally {
      setLoader(false);
    }
  };

  if (!isOpen) return null;

  const tabs = [
    { id: "basic", label: "Basic Info" },
    { id: "contact", label: "Contact" },
    { id: "address", label: "Address" },
    { id: "project", label: "Project" },
    { id: "business", label: "Business" },
  ];

  return (
    <div className="fixed inset-0 backdrop-blur-sm bg-black/10 flex items-center justify-center z-[1000]">
      {loader && <Loader />}
      <div className="bg-white rounded-xl w-full max-w-4xl shadow-lg relative max-h-[90vh] overflow-hidden flex flex-col">
        <Alert alert={alert} setAlert={setAlert} />
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Edit Client</h2>
            <button
              className="text-gray-400 hover:text-gray-600 text-2xl"
              onClick={onClose}
            >
              ×
            </button>
          </div>
          
          {/* Tabs */}
          <div className="flex gap-2 mt-4 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${
                  activeTab === tab.id
                    ? "bg-black text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === "basic" && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Client Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="input-base"
                    placeholder="Enter client name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Company Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="input-base"
                    placeholder="Enter company name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Industry
                  </label>
                  <input
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="input-base"
                    placeholder="Enter industry"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Website
                  </label>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="input-base"
                    placeholder="https://example.com"
                  />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Client Logo URL
                  </label>
                  <input
                    type="url"
                    value={clientLogo}
                    onChange={(e) => setClientLogo(e.target.value)}
                    className="input-base"
                    placeholder="https://example.com/logo.png"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "contact" && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Contact Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Person Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="input-base"
                    placeholder="Enter contact person name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Designation
                  </label>
                  <input
                    type="text"
                    value={contactDesignation}
                    onChange={(e) => setContactDesignation(e.target.value)}
                    className="input-base"
                    placeholder="Enter designation"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="input-base"
                    placeholder="Enter email address"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="input-base"
                    placeholder="Enter phone number"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "address" && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Address Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="input-base"
                    placeholder="Enter country"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="input-base"
                    placeholder="Enter state"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="input-base"
                    placeholder="Enter city"
                  />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Address
                  </label>
                  <textarea
                    value={fullAddress}
                    onChange={(e) => setFullAddress(e.target.value)}
                    className="input-base"
                    rows={3}
                    placeholder="Enter full address"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "project" && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Project Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Project Name
                  </label>
                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    className="input-base"
                    placeholder="Enter project name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Assigned Project Manager
                  </label>
                  <select
                    value={assignedProjectManager}
                    onChange={(e) => setAssignedProjectManager(e.target.value)}
                    className="input-base"
                  >
                    <option value="">Select project manager</option>
                    {employees.map((emp) => (
                      <option key={emp._id} value={emp._id}>
                        {emp.user?.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Team Size
                  </label>
                  <input
                    type="number"
                    value={teamSize}
                    onChange={(e) => setTeamSize(e.target.value)}
                    className="input-base"
                    placeholder="Enter team size"
                    min="1"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contract Start Date
                  </label>
                  <input
                    type="date"
                    value={contractStartDate}
                    onChange={(e) => setContractStartDate(e.target.value)}
                    className="input-base"
                  />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contract End Date
                  </label>
                  <input
                    type="date"
                    value={contractEndDate}
                    onChange={(e) => setContractEndDate(e.target.value)}
                    className="input-base"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "business" && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Business Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="input-base"
                  >
                    <option value="Active">Active</option>
                    <option value="In Progress">In Progress</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Completed">Completed</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="input-base"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Status
                  </label>
                  <select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value)}
                    className="input-base"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="input-base"
                  rows={4}
                  placeholder="Enter any additional notes..."
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-between items-center">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <div className="flex gap-2">
            {activeTab !== "basic" && (
              <button
                onClick={() => {
                  const tabIndex = tabs.findIndex((t) => t.id === activeTab);
                  setActiveTab(tabs[tabIndex - 1].id);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Previous
              </button>
            )}
            {activeTab !== "business" ? (
              <button
                onClick={() => {
                  const tabIndex = tabs.findIndex((t) => t.id === activeTab);
                  setActiveTab(tabs[tabIndex + 1].id);
                }}
                className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
              >
                Update Client
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditClientModal;