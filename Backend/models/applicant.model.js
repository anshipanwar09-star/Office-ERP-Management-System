const mongoose = require("mongoose");

const applicantSchema = new mongoose.Schema(
  {
    // Application Information
    applicationId: {
      type: String,
      unique: true,
      required: true,
    },
    
    recruitment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Recruitment",
      required: true,
    },

    // Personal Information
    firstName: {
      type: String,
      required: true,
      trim: true,
    },

    lastName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    dateOfBirth: {
      type: Date,
    },

    gender: {
      type: String,
      enum: ["Male", "Female", "Other", "Prefer not to say"],
    },

    // Address Information
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      zipCode: String,
    },

    // Professional Information
    currentLocation: {
      type: String,
      required: true,
    },

    experience: {
      type: Number,
      required: true,
      min: 0,
    },

    currentCompany: String,
    currentDesignation: String,
    currentSalary: String,
    expectedSalary: String,
    noticePeriod: {
      type: String,
      enum: ["Immediate", "15 days", "30 days", "45 days", "60 days", "90 days", "More than 90 days"],
    },

    // Education Information
    education: [
      {
        degree: String,
        institution: String,
        fieldOfStudy: String,
        startYear: String,
        endYear: String,
        grade: String,
      },
    ],

    // Skills
    skills: [{
      type: String,
      trim: true,
    }],

    // Application Details
    coverLetter: {
      type: String,
      required: true,
    },

    resume: {
      fileName: String,
      filePath: String,
      uploadDate: Date,
    },

    additionalDocuments: [
      {
        fileName: String,
        filePath: String,
        documentType: {
          type: String,
          enum: ["Portfolio", "Certificates", "Other"],
        },
        uploadDate: Date,
      },
    ],

    // Social Links
    linkedinUrl: String,
    githubUrl: String,
    portfolioUrl: String,

    // Application Status
    status: {
      type: String,
      enum: ["Applied", "Screening", "Shortlisted", "Interview Scheduled", "Interview Completed", "Approved", "Offer Extended", "Offer Accepted", "Offer Declined", "Hired", "Rejected", "On Hold"],
      default: "Applied",
    },

    // Interview Details
    interviewSchedule: [
      {
        type: {
          type: String,
          enum: ["Technical", "HR", "Managerial", "Final"],
        },
        date: Date,
        time: String,
        interviewer: String,
        location: String,
        meetingLink: String,
        feedback: String,
        rating: {
          type: Number,
          min: 1,
          max: 5,
        },
        status: {
          type: String,
          enum: ["Scheduled", "Completed", "Cancelled", "Rescheduled"],
          default: "Scheduled",
        },
      },
    ],

    // Screening Information
    screeningNotes: String,
    screeningRating: {
      type: Number,
      min: 1,
      max: 5,
    },

    // Offer Details
    offerDetails: {
      salaryOffered: String,
      position: String,
      joiningDate: Date,
      offerLetterPath: String,
      sentDate: Date,
      acceptedDate: Date,
    },

    // Rejection Information
    rejectionReason: String,
    rejectionDate: Date,

    // Additional Information
    source: {
      type: String,
      enum: ["LinkedIn", "Indeed", "Company Website", "Referral", "Other"],
      default: "Company Website",
    },

    referralDetails: {
      name: String,
      employeeId: String,
      relationship: String,
    },

    // Activity Timeline
    activityTimeline: [
      {
        action: String,
        description: String,
        performedBy: String,
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // Comments/Notes
    comments: [
      {
        text: String,
        addedBy: String,
        addedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // Metadata
    appliedDate: {
      type: Date,
      default: Date.now,
    },

    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
applicantSchema.index({ recruitment: 1 });
applicantSchema.index({ email: 1 });
applicantSchema.index({ status: 1 });
applicantSchema.index({ appliedDate: -1 });
applicantSchema.index({ "recruitment": 1, "status": 1 });

// Virtual for full name
applicantSchema.virtual("fullName").get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Pre-save middleware to generate application ID
applicantSchema.pre("validate", async function () {
  if (!this.applicationId) {
    const year = new Date().getFullYear();
    const count = await mongoose.model("Applicant").countDocuments({
      applicationId: new RegExp(`^APP-${year}`),
    });
    this.applicationId = `APP-${year}-${String(count + 1).padStart(4, "0")}`;
  }
  this.lastUpdated = new Date();
});

module.exports = mongoose.model("Applicant", applicantSchema);
