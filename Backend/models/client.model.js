const mongoose = require("mongoose");

const clientSchema = new mongoose.Schema(
  {
    clientId: {
      type: String,
      unique: true,
      required: true,
    },
    
    // Basic Information
    clientName: {
      type: String,
      required: true,
      trim: true,
    },
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    industry: {
      type: String,
      trim: true,
    },
    website: {
      type: String,
      trim: true,
    },
    clientLogo: {
      type: String,
      trim: true,
    },
    
    // Contact Information
    contactPerson: {
      name: {
        type: String,
        required: true,
        trim: true,
      },
      email: {
        type: String,
        required: true,
        trim: true,
      },
      phone: {
        type: String,
        required: true,
        trim: true,
      },
      designation: {
        type: String,
        trim: true,
      },
    },
    
    // Address
    address: {
      country: {
        type: String,
        trim: true,
      },
      state: {
        type: String,
        trim: true,
      },
      city: {
        type: String,
        trim: true,
      },
      fullAddress: {
        type: String,
        trim: true,
      },
    },
    
    // Project Details
    projectDetails: {
      projectName: {
        type: String,
        trim: true,
      },
      assignedProjectManager: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Employee",
      },
      teamSize: {
        type: Number,
      },
      contractStartDate: {
        type: Date,
      },
      contractEndDate: {
        type: Date,
      },
    },
    
    // Business Information
    status: {
      type: String,
      enum: ["Active", "In Progress", "On Hold", "Completed", "Inactive"],
      default: "Active",
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    paymentStatus: {
      type: String,
      enum: ["Paid", "Pending", "Overdue"],
      default: "Pending",
    },
    
    // Notes
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create index for email uniqueness
clientSchema.index({ "contactPerson.email": 1 }, { unique: true });

module.exports = mongoose.model("Client", clientSchema);