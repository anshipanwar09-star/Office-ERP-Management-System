const Client = require("../models/client.model");
const Employee = require("../models/employee.model");
const { logActivity } = require("../utils/activityLogger.util");

// Helper function to validate email
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Helper function to validate phone number
const validatePhone = (phone) => {
  const phoneRegex = /^[+]?[\d\s\-()]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
};

// Generate Client ID
const generateClientId = async () => {
  const currentYear = new Date().getFullYear();
  const lastClient = await Client.findOne({
    clientId: new RegExp(`^CLT-${currentYear}-`)
  }).sort({ createdAt: -1 });

  let nextNumber = 1;
  if (lastClient) {
    const lastSequence = parseInt(lastClient.clientId.split("-")[2]);
    nextNumber = lastSequence + 1;
  }

  return `CLT-${currentYear}-${String(nextNumber).padStart(3, "0")}`;
};

const createClient = async (req, res) => {
  try {
    const {
      clientName,
      companyName,
      industry,
      website,
      clientLogo,
      contactPerson,
      address,
      projectDetails,
      status,
      priority,
      paymentStatus,
      notes
    } = req.body;

    // Validation
    if (!clientName || !clientName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Client Name is required"
      });
    }

    if (!companyName || !companyName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Company Name is required"
      });
    }

    if (!contactPerson || !contactPerson.name || !contactPerson.name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Contact Person Name is required"
      });
    }

    if (!contactPerson || !contactPerson.email || !contactPerson.email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Contact Person Email is required"
      });
    }

    if (!validateEmail(contactPerson.email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format"
      });
    }

    if (!contactPerson || !contactPerson.phone || !contactPerson.phone.trim()) {
      return res.status(400).json({
        success: false,
        message: "Contact Person Phone is required"
      });
    }

    if (!validatePhone(contactPerson.phone)) {
      return res.status(400).json({
        success: false,
        message: "Invalid phone number format"
      });
    }

    // Check for duplicate email
    const existingClient = await Client.findOne({
      "contactPerson.email": contactPerson.email.toLowerCase()
    });

    if (existingClient) {
      return res.status(400).json({
        success: false,
        message: "A client with this email already exists"
      });
    }

    // Validate project manager if provided
    if (projectDetails?.assignedProjectManager) {
      const manager = await Employee.findById(projectDetails.assignedProjectManager);
      if (!manager) {
        return res.status(400).json({
          success: false,
          message: "Invalid Project Manager"
        });
      }
    }

    // Generate client ID
    const clientId = await generateClientId();

    const client = new Client({
      clientId,
      clientName: clientName.trim(),
      companyName: companyName.trim(),
      industry: industry?.trim(),
      website: website?.trim(),
      clientLogo: clientLogo?.trim(),
      contactPerson: {
        name: contactPerson.name.trim(),
        email: contactPerson.email.toLowerCase().trim(),
        phone: contactPerson.phone.trim(),
        designation: contactPerson.designation?.trim()
      },
      address: {
        country: address?.country?.trim(),
        state: address?.state?.trim(),
        city: address?.city?.trim(),
        fullAddress: address?.fullAddress?.trim()
      },
      projectDetails: {
        projectName: projectDetails?.projectName?.trim(),
        assignedProjectManager: projectDetails?.assignedProjectManager,
        teamSize: projectDetails?.teamSize,
        contractStartDate: projectDetails?.contractStartDate,
        contractEndDate: projectDetails?.contractEndDate
      },
      status: status || "Active",
      priority: priority || "Medium",
      paymentStatus: paymentStatus || "Pending",
      notes: notes?.trim()
    });

    await client.save();

    // Log activity
    await logActivity({
      user: req.user._id,
      userName: req.user.name,
      role: req.user.roles[0],
      department: req.user.department || "",
      action: "Create",
      module: "Clients",
      description: `Created new client: ${clientName} (ID: ${clientId})`,
      metadata: { clientId, companyName },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || "",
    });

    res.status(201).json({
      success: true,
      message: "Client created successfully",
      data: client
    });
  } catch (err) {
    console.error("Error creating client:", err);
    
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "A client with this email already exists"
      });
    }
    
    res.status(500).json({
      success: false,
      message: err.message || "Failed to create client"
    });
  }
};

const getAllClients = async (req, res) => {
  try {
    const clients = await Client.find()
      .populate('projectDetails.assignedProjectManager', 'user')
      .sort({ createdAt: -1 });
    
    res.json({ clients });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

const getClientById = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id)
      .populate('projectDetails.assignedProjectManager', 'user');
    
    if (!client) {
      return res.status(404).json({
        success: false,
        message: "Client not found"
      });
    }
    
    res.json({ client });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

const updateClient = async (req, res) => {
  try {
    const {
      clientName,
      companyName,
      industry,
      website,
      clientLogo,
      contactPerson,
      address,
      projectDetails,
      status,
      priority,
      paymentStatus,
      notes
    } = req.body;

    const client = await Client.findById(req.params.id);
    if (!client) {
      return res.status(404).json({
        success: false,
        message: "Client not found"
      });
    }

    // Validation for email change
    if (contactPerson?.email && contactPerson.email !== client.contactPerson.email) {
      if (!validateEmail(contactPerson.email)) {
        return res.status(400).json({
          success: false,
          message: "Invalid email format"
        });
      }

      // Check for duplicate email
      const existingClient = await Client.findOne({
        "contactPerson.email": contactPerson.email.toLowerCase(),
        _id: { $ne: req.params.id }
      });

      if (existingClient) {
        return res.status(400).json({
          success: false,
          message: "A client with this email already exists"
        });
      }
    }

    // Validation for phone change
    if (contactPerson?.phone && !validatePhone(contactPerson.phone)) {
      return res.status(400).json({
        success: false,
        message: "Invalid phone number format"
      });
    }

    // Validate project manager if provided
    if (projectDetails?.assignedProjectManager) {
      const manager = await Employee.findById(projectDetails.assignedProjectManager);
      if (!manager) {
        return res.status(400).json({
          success: false,
          message: "Invalid Project Manager"
        });
      }
    }

    // Update fields
    if (clientName) client.clientName = clientName.trim();
    if (companyName) client.companyName = companyName.trim();
    if (industry !== undefined) client.industry = industry?.trim();
    if (website !== undefined) client.website = website?.trim();
    if (clientLogo !== undefined) client.clientLogo = clientLogo?.trim();
    
    if (contactPerson) {
      if (contactPerson.name) client.contactPerson.name = contactPerson.name.trim();
      if (contactPerson.email) client.contactPerson.email = contactPerson.email.toLowerCase().trim();
      if (contactPerson.phone) client.contactPerson.phone = contactPerson.phone.trim();
      if (contactPerson.designation !== undefined) client.contactPerson.designation = contactPerson.designation?.trim();
    }
    
    if (address !== undefined) {
      if (address.country !== undefined) client.address.country = address.country?.trim();
      if (address.state !== undefined) client.address.state = address.state?.trim();
      if (address.city !== undefined) client.address.city = address.city?.trim();
      if (address.fullAddress !== undefined) client.address.fullAddress = address.fullAddress?.trim();
    }
    
    if (projectDetails !== undefined) {
      if (projectDetails.projectName !== undefined) client.projectDetails.projectName = projectDetails.projectName?.trim();
      if (projectDetails.assignedProjectManager !== undefined) client.projectDetails.assignedProjectManager = projectDetails.assignedProjectManager;
      if (projectDetails.teamSize !== undefined) client.projectDetails.teamSize = projectDetails.teamSize;
      if (projectDetails.contractStartDate !== undefined) client.projectDetails.contractStartDate = projectDetails.contractStartDate;
      if (projectDetails.contractEndDate !== undefined) client.projectDetails.contractEndDate = projectDetails.contractEndDate;
    }
    
    if (status) client.status = status;
    if (priority) client.priority = priority;
    if (paymentStatus) client.paymentStatus = paymentStatus;
    if (notes !== undefined) client.notes = notes?.trim();

    await client.save();

    // Log activity
    await logActivity({
      user: req.user._id,
      userName: req.user.name,
      role: req.user.roles[0],
      department: req.user.department || "",
      action: "Edit",
      module: "Clients",
      description: `Updated client: ${client.clientName} (ID: ${client.clientId})`,
      metadata: { clientId: client.clientId },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || "",
    });

    res.json({
      success: true,
      message: "Client updated successfully",
      data: client
    });
  } catch (err) {
    console.error("Error updating client:", err);
    
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "A client with this email already exists"
      });
    }
    
    res.status(500).json({
      success: false,
      message: err.message || "Failed to update client"
    });
  }
};

const deleteClient = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) {
      return res.status(404).json({
        success: false,
        message: "Client not found"
      });
    }

    await Client.findByIdAndDelete(req.params.id);

    // Log activity
    await logActivity({
      user: req.user._id,
      userName: req.user.name,
      role: req.user.roles[0],
      department: req.user.department || "",
      action: "Delete",
      module: "Clients",
      description: `Deleted client: ${client.clientName} (ID: ${client.clientId})`,
      metadata: { clientId: client.clientId },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || "",
    });

    res.json({
      success: true,
      message: "Client deleted successfully"
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

module.exports = {
  createClient,
  getAllClients,
  getClientById,
  updateClient,
  deleteClient
};