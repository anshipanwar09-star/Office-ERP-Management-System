const Applicant = require("../models/applicant.model");
const Recruitment = require("../models/recruitment.model");
const Notification = require("../models/notification.model");
const User = require("../models/user.model");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const resolveUploadedFile = (storedPath) => {
  if (!storedPath) return null;
  const candidates = [
    ...(path.isAbsolute(storedPath) ? [storedPath] : []),
    path.resolve(process.cwd(), storedPath),
    path.resolve(__dirname, "..", storedPath),
  ];
  return candidates.find((candidate) => fs.existsSync(candidate)) || null;
};

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = "uploads/applicants/";
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /pdf|doc|docx|jpg|jpeg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only PDF, DOC, DOCX, JPG, JPEG, PNG files are allowed"));
    }
  },
});

// Upload middleware
exports.upload = upload.fields([
  { name: "resume", maxCount: 1 },
  { name: "additionalDocuments", maxCount: 5 },
]);

// Helper function to add activity log
const addActivityLog = async (applicantId, action, description, performedBy) => {
  try {
    await Applicant.findByIdAndUpdate(applicantId, {
      $push: {
        activityTimeline: {
          action,
          description,
          performedBy,
          timestamp: new Date(),
        },
      },
    });
  } catch (error) {
    console.error("Error adding activity log:", error);
  }
};

// Create Applicant (Submit Application)
exports.createApplicant = async (req, res) => {
  try {
    const applicantData = req.body;
    const cleanupUploads = () => {
      Object.values(req.files || {}).flat().forEach((file) => {
        if (file.path && fs.existsSync(file.path)) {
          try {
            fs.unlinkSync(file.path);
          } catch (cleanupError) {
            console.error("Could not remove application upload:", cleanupError.message);
          }
        }
      });
    };

    // Check if recruitment exists and is open
    const recruitment = await Recruitment.findById(applicantData.recruitment);
    if (!recruitment) {
      cleanupUploads();
      return res.status(404).json({
        success: false,
        message: "Recruitment not found",
      });
    }

    if (recruitment.status !== "Open") {
      cleanupUploads();
      return res.status(400).json({
        success: false,
        message: "This recruitment is currently closed",
      });
    }

    const requiredFields = ["firstName", "lastName", "email", "phone", "currentLocation", "coverLetter"];
    const missingFields = requiredFields.filter((field) => !String(applicantData[field] || "").trim());
    if (missingFields.length || !Number.isFinite(Number(applicantData.experience)) || Number(applicantData.experience) < 0) {
      cleanupUploads();
      return res.status(400).json({
        success: false,
        message: "Please provide all required personal and professional details.",
      });
    }

    if (!req.files?.resume?.[0]) {
      cleanupUploads();
      return res.status(400).json({ success: false, message: "Please upload a resume." });
    }

    // Handle file uploads
    if (req.files && req.files.resume) {
      applicantData.resume = {
        fileName: req.files.resume[0].filename,
        filePath: req.files.resume[0].path,
        uploadDate: new Date(),
      };
    }

    if (req.files && req.files.additionalDocuments) {
      applicantData.additionalDocuments = req.files.additionalDocuments.map((file) => ({
        fileName: file.filename,
        filePath: file.path,
        documentType: "Other",
        uploadDate: new Date(),
      }));
    }

    // Parse education if it's a string
    if (typeof applicantData.education === "string") {
      applicantData.education = JSON.parse(applicantData.education);
    }

    for (const field of ["address", "referralDetails"]) {
      if (typeof applicantData[field] === "string") {
        applicantData[field] = JSON.parse(applicantData[field]);
      }
    }
    if (applicantData.dateOfBirth === "") delete applicantData.dateOfBirth;

    // Parse skills if it's a string
    if (typeof applicantData.skills === "string") {
      applicantData.skills = applicantData.skills.split(",").map((skill) => skill.trim());
    }

    const applicant = await Applicant.create(applicantData);

    // Add initial activity log
    await addActivityLog(
      applicant._id,
      "Application Submitted",
      "Application submitted successfully",
      "Applicant"
    );

    const admins = await User.find({ roles: "admin" }).select("_id");
    const adminNotifications = await Promise.allSettled(
      admins.map((admin) => Notification.create({
        recipient: admin._id,
        recipientType: "admin",
        type: "applicant_submitted",
        title: "New Job Application",
        message: `${applicant.firstName} ${applicant.lastName} applied for ${recruitment.jobTitle} (Application ${applicant.applicationId}).`,
        priority: "high",
        metadata: {
          applicantId: applicant._id,
          applicationId: applicant.applicationId,
          recruitmentId: recruitment._id,
        },
      }))
    );
    adminNotifications
      .filter((result) => result.status === "rejected")
      .forEach((result) => console.error("Could not notify admin about applicant:", result.reason));

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      data: applicant,
    });
  } catch (error) {
    console.error("Error creating applicant:", error);
    Object.values(req.files || {}).flat().forEach((file) => {
      if (file.path && fs.existsSync(file.path)) {
        try {
          fs.unlinkSync(file.path);
        } catch (cleanupError) {
          console.error("Could not remove failed application upload:", cleanupError.message);
        }
      }
    });
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Applicants (with filtering and pagination)
exports.getApplicants = async (req, res) => {
  try {
    const {
      recruitment,
      status,
      search,
      page = 1,
      limit = 10,
      sortBy = "appliedDate",
      sortOrder = "desc",
    } = req.query;

    // Build query
    const query = {};

    if (recruitment) {
      query.recruitment = recruitment;
    }

    if (status) {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { applicationId: { $regex: search, $options: "i" } },
      ];
    }

    // Execute query with pagination
    const skip = (page - 1) * limit;
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === "asc" ? 1 : -1;

    const applicants = await Applicant.find(query)
      .populate("recruitment", "jobTitle department location")
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Applicant.countDocuments(query);

    res.status(200).json({
      success: true,
      count: applicants.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: applicants,
    });
  } catch (error) {
    console.error("Error fetching applicants:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Applicant
exports.getApplicantById = async (req, res) => {
  try {
    const applicant = await Applicant.findById(req.params.id).populate(
      "recruitment",
      "jobTitle department location salary vacancies"
    );

    if (!applicant) {
      return res.status(404).json({
        success: false,
        message: "Applicant not found",
      });
    }

    res.status(200).json({
      success: true,
      data: applicant,
    });
  } catch (error) {
    console.error("Error fetching applicant:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Applicant
exports.updateApplicant = async (req, res) => {
  try {
    const applicant = await Applicant.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!applicant) {
      return res.status(404).json({
        success: false,
        message: "Applicant not found",
      });
    }

    // Add activity log
    await addActivityLog(
      applicant._id,
      "Application Updated",
      "Application details updated",
      req.user?.name || "Admin"
    );

    res.status(200).json({
      success: true,
      message: "Applicant updated successfully",
      data: applicant,
    });
  } catch (error) {
    console.error("Error updating applicant:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Applicant
exports.deleteApplicant = async (req, res) => {
  try {
    const applicant = await Applicant.findByIdAndDelete(req.params.id);

    if (!applicant) {
      return res.status(404).json({
        success: false,
        message: "Applicant not found",
      });
    }

    // Delete associated files
    if (applicant.resume && applicant.resume.filePath) {
      const resumePath = resolveUploadedFile(applicant.resume.filePath);
      if (resumePath) fs.unlinkSync(resumePath);
    }

    if (applicant.additionalDocuments && applicant.additionalDocuments.length > 0) {
      applicant.additionalDocuments.forEach((doc) => {
        const documentPath = resolveUploadedFile(doc.filePath);
        if (documentPath) fs.unlinkSync(documentPath);
      });
    }

    res.status(200).json({
      success: true,
      message: "Applicant deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting applicant:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Application Status
exports.updateStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const applicant = await Applicant.findById(req.params.id);

    if (!applicant) {
      return res.status(404).json({
        success: false,
        message: "Applicant not found",
      });
    }

    // Validate status transition
    const validTransitions = {
      "Applied": ["Screening", "Shortlisted", "Approved", "Rejected", "On Hold"],
      "Screening": ["Shortlisted", "Approved", "Rejected", "On Hold"],
      "Shortlisted": ["Interview Scheduled", "Approved", "Rejected", "On Hold"],
      "Interview Scheduled": ["Interview Completed", "Approved", "Rejected", "On Hold"],
      "Interview Completed": ["Approved", "Offer Extended", "Rejected", "On Hold"],
      "Approved": ["Offer Extended", "Hired", "Rejected", "On Hold"],
      "Offer Extended": ["Offer Accepted", "Offer Declined"],
      "Offer Accepted": ["Hired"],
      "Offer Declined": ["Rejected"],
      "Hired": [],
      "Rejected": [],
      "On Hold": ["Screening", "Shortlisted", "Interview Scheduled", "Approved", "Rejected"],
    };

    if (!validTransitions[applicant.status].includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from ${applicant.status} to ${status}`,
      });
    }

    applicant.status = status;

    if (status === "Rejected") {
      applicant.rejectionReason = notes;
      applicant.rejectionDate = new Date();
    }

    if (status === "Hired") {
      // Update recruitment vacancies
      await Recruitment.findByIdAndUpdate(applicant.recruitment, {
        $inc: { vacancies: -1 },
      });
    }

    await applicant.save();

    // Add activity log
    await addActivityLog(
      applicant._id,
      "Status Updated",
      `Status changed to ${status}${notes ? `: ${notes}` : ""}`,
      req.user?.name || "Admin"
    );

    res.status(200).json({
      success: true,
      message: "Status updated successfully",
      data: applicant,
    });
  } catch (error) {
    console.error("Error updating status:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Schedule Interview
exports.scheduleInterview = async (req, res) => {
  try {
    const { type, date, time, interviewer, location, meetingLink } = req.body;
    const applicant = await Applicant.findById(req.params.id);

    if (!applicant) {
      return res.status(404).json({
        success: false,
        message: "Applicant not found",
      });
    }

    applicant.interviewSchedule.push({
      type,
      date,
      time,
      interviewer,
      location,
      meetingLink,
      status: "Scheduled",
    });

    applicant.status = "Interview Scheduled";
    await applicant.save();

    // Add activity log
    await addActivityLog(
      applicant._id,
      "Interview Scheduled",
      `${type} interview scheduled on ${date} at ${time}`,
      req.user?.name || "Admin"
    );

    res.status(200).json({
      success: true,
      message: "Interview scheduled successfully",
      data: applicant,
    });
  } catch (error) {
    console.error("Error scheduling interview:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Interview Feedback
exports.updateInterviewFeedback = async (req, res) => {
  try {
    const { interviewId, feedback, rating, status } = req.body;
    const applicant = await Applicant.findById(req.params.id);

    if (!applicant) {
      return res.status(404).json({
        success: false,
        message: "Applicant not found",
      });
    }

    const interview = applicant.interviewSchedule.id(interviewId);
    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    interview.feedback = feedback;
    interview.rating = rating;
    interview.status = status || "Completed";

    if (status === "Completed") {
      applicant.status = "Interview Completed";
    }

    await applicant.save();

    // Add activity log
    await addActivityLog(
      applicant._id,
      "Interview Feedback Added",
      `Feedback added for ${interview.type} interview`,
      req.user?.name || "Admin"
    );

    res.status(200).json({
      success: true,
      message: "Interview feedback updated successfully",
      data: applicant,
    });
  } catch (error) {
    console.error("Error updating interview feedback:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Extend Offer
exports.extendOffer = async (req, res) => {
  try {
    const { salaryOffered, position, joiningDate, offerLetterPath } = req.body;
    const applicant = await Applicant.findById(req.params.id);

    if (!applicant) {
      return res.status(404).json({
        success: false,
        message: "Applicant not found",
      });
    }

    applicant.offerDetails = {
      salaryOffered,
      position,
      joiningDate,
      offerLetterPath,
      sentDate: new Date(),
    };

    applicant.status = "Offer Extended";
    await applicant.save();

    // Add activity log
    await addActivityLog(
      applicant._id,
      "Offer Extended",
      `Offer extended for position ${position} with salary ${salaryOffered}`,
      req.user?.name || "Admin"
    );

    res.status(200).json({
      success: true,
      message: "Offer extended successfully",
      data: applicant,
    });
  } catch (error) {
    console.error("Error extending offer:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Accept/Decline Offer
exports.handleOfferResponse = async (req, res) => {
  try {
    const { response } = req.body; // "accepted" or "declined"
    const applicant = await Applicant.findById(req.params.id);

    if (!applicant) {
      return res.status(404).json({
        success: false,
        message: "Applicant not found",
      });
    }

    if (response === "accepted") {
      applicant.status = "Offer Accepted";
      applicant.offerDetails.acceptedDate = new Date();
    } else if (response === "declined") {
      applicant.status = "Offer Declined";
    }

    await applicant.save();

    // Add activity log
    await addActivityLog(
      applicant._id,
      "Offer Response",
      `Offer ${response} by applicant`,
      "Applicant"
    );

    res.status(200).json({
      success: true,
      message: `Offer ${response} successfully`,
      data: applicant,
    });
  } catch (error) {
    console.error("Error handling offer response:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Add Comment
exports.addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const applicant = await Applicant.findById(req.params.id);

    if (!applicant) {
      return res.status(404).json({
        success: false,
        message: "Applicant not found",
      });
    }

    applicant.comments.push({
      text,
      addedBy: req.user?.name || "Admin",
      addedAt: new Date(),
    });

    await applicant.save();

    // Add activity log
    await addActivityLog(
      applicant._id,
      "Comment Added",
      "New comment added to application",
      req.user?.name || "Admin"
    );

    res.status(200).json({
      success: true,
      message: "Comment added successfully",
      data: applicant,
    });
  } catch (error) {
    console.error("Error adding comment:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Download Resume
exports.downloadResume = async (req, res) => {
  try {
    const applicant = await Applicant.findById(req.params.id);

    if (!applicant || !applicant.resume || !applicant.resume.filePath) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    const filePath = resolveUploadedFile(applicant.resume.filePath);
    if (filePath) {
      res.download(filePath);
    } else {
      res.status(404).json({
        success: false,
        message: "File not found on server",
      });
    }
  } catch (error) {
    console.error("Error downloading resume:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.previewResume = async (req, res) => {
  try {
    const applicant = await Applicant.findById(req.params.id);
    if (!applicant?.resume?.filePath) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }

    const filePath = resolveUploadedFile(applicant.resume.filePath);
    if (!filePath) {
      return res.status(404).json({ success: false, message: "Resume file is missing on the server" });
    }

    res.type(path.extname(filePath).slice(1));
    res.setHeader("Content-Disposition", `inline; filename="${path.basename(filePath)}"`);
    res.sendFile(filePath);
  } catch (error) {
    console.error("Error previewing resume:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Applicants by Recruitment
exports.getApplicantsByRecruitment = async (req, res) => {
  try {
    const { recruitmentId } = req.params;
    const applicants = await Applicant.find({ recruitment: recruitmentId })
      .populate("recruitment", "jobTitle department")
      .sort({ appliedDate: -1 });

    res.status(200).json({
      success: true,
      count: applicants.length,
      data: applicants,
    });
  } catch (error) {
    console.error("Error fetching applicants by recruitment:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Dashboard Statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const stats = {
      total: await Applicant.countDocuments(),
      applied: await Applicant.countDocuments({ status: "Applied" }),
      screening: await Applicant.countDocuments({ status: "Screening" }),
      shortlisted: await Applicant.countDocuments({ status: "Shortlisted" }),
      approved: await Applicant.countDocuments({ status: "Approved" }),
      interviewScheduled: await Applicant.countDocuments({ status: "Interview Scheduled" }),
      interviewCompleted: await Applicant.countDocuments({ status: "Interview Completed" }),
      offerExtended: await Applicant.countDocuments({ status: "Offer Extended" }),
      hired: await Applicant.countDocuments({ status: "Hired" }),
      rejected: await Applicant.countDocuments({ status: "Rejected" }),
      onHold: await Applicant.countDocuments({ status: "On Hold" }),
    };

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
