const Intern = require("../models/intern.model");
const Employee = require("../models/employee.model");
const crypto = require("crypto");

// Generate temporary password
const generateTemporaryPassword = () => {
  return crypto.randomBytes(8).toString('hex');
};

// Generate Trainee ID
const generateTraineeId = async () => {
  const currentYear = new Date().getFullYear();
  const lastTrainee = await Intern.findOne({
    traineeId: new RegExp(`^TRN-${currentYear}-`)
  }).sort({ createdAt: -1 });

  let nextNumber = 1;
  if (lastTrainee) {
    const lastSequence = parseInt(lastTrainee.traineeId.split("-")[2]);
    nextNumber = lastSequence + 1;
  }

  return `TRN-${currentYear}-${String(nextNumber).padStart(4, "0")}`;
};

const createIntern = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      position,
      department,
      startDate,
      endDate,
      trainingPeriod,
      mentor,
      skills,
      notes
    } = req.body;

    // Check if email already exists
    const existingIntern = await Intern.findOne({ email });
    if (existingIntern) {
      return res.status(400).json({
        success: false,
        message: "Trainee with this email already exists"
      });
    }

    // Generate trainee ID and temporary password
    const traineeId = await generateTraineeId();
    const temporaryPassword = generateTemporaryPassword();

    // Validate mentor if provided
    let mentorData = null;
    if (mentor) {
      const mentorEmployee = await Employee.findById(mentor).populate('user');
      if (mentorEmployee) {
        mentorData = {
          mentor: mentor,
          mentorName: mentorEmployee.user?.name || "Unknown"
        };
      }
    }

    const intern = new Intern({
      traineeId,
      name,
      email,
      phone,
      position,
      department,
      startDate,
      endDate,
      trainingPeriod: trainingPeriod || 3,
      mentor: mentorData?.mentor,
      mentorName: mentorData?.mentorName,
      temporaryPassword,
      skills: skills ? skills.split(',').map(s => s.trim()) : [],
      notes,
      status: "Active",
      progress: 0,
      createdBy: req.user?._id,
      createdAt: new Date()
    });

    await intern.save();

    res.status(201).json({
      success: true,
      message: "Trainee added successfully",
      data: intern
    });
  } catch (err) {
    console.error("Error creating intern:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Failed to add trainee"
    });
  }
};

const getAllInterns = async (req, res) => {
  try {
    const { includeArchived } = req.query;
    
    let query = {};
    if (!includeArchived || includeArchived !== 'true') {
      query.isDeleted = false;
    }

    const interns = await Intern.find(query)
      .populate('mentor')
      .populate('createdBy', 'name')
      .populate('updatedBy', 'name')
      .populate('archivedBy', 'name')
      .populate('restoredBy', 'name')
      .sort({ createdAt: -1 });
    
    res.json({ trainees: interns });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

const getInternById = async (req, res) => {
  try {
    const intern = await Intern.findById(req.params.id)
      .populate('mentor')
      .populate('createdBy', 'name')
      .populate('updatedBy', 'name')
      .populate('archivedBy', 'name')
      .populate('restoredBy', 'name');
      
    if (!intern) {
      return res.status(404).json({
        success: false,
        message: "Trainee not found"
      });
    }
    res.json({ trainee: intern });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

const updateIntern = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      position,
      department,
      startDate,
      endDate,
      trainingPeriod,
      mentor,
      skills,
      notes,
      status,
      progress
    } = req.body;

    const intern = await Intern.findById(req.params.id);
    if (!intern) {
      return res.status(404).json({
        success: false,
        message: "Trainee not found"
      });
    }

    // Check email uniqueness if changed
    if (email && email !== intern.email) {
      const existingIntern = await Intern.findOne({ email });
      if (existingIntern) {
        return res.status(400).json({
          success: false,
          message: "Trainee with this email already exists"
        });
      }
    }

    // Update mentor if provided
    if (mentor) {
      const mentorEmployee = await Employee.findById(mentor).populate('user');
      if (mentorEmployee) {
        intern.mentor = mentor;
        intern.mentorName = mentorEmployee.user?.name || "Unknown";
      }
    }

    intern.name = name || intern.name;
    intern.email = email || intern.email;
    intern.phone = phone || intern.phone;
    intern.position = position || intern.position;
    intern.department = department || intern.department;
    intern.startDate = startDate || intern.startDate;
    intern.endDate = endDate || intern.endDate;
    intern.trainingPeriod = trainingPeriod || intern.trainingPeriod;
    intern.skills = skills ? skills.split(',').map(s => s.trim()) : intern.skills;
    intern.notes = notes || intern.notes;
    intern.status = status || intern.status;
    intern.progress = progress !== undefined ? progress : intern.progress;
    intern.updatedBy = req.user?._id;
    intern.updatedAt = new Date();

    await intern.save();

    res.json({
      success: true,
      message: "Trainee updated successfully",
      data: intern
    });
  } catch (err) {
    console.error("Error updating intern:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Failed to update trainee"
    });
  }
};

const archiveIntern = async (req, res) => {
  try {
    const intern = await Intern.findById(req.params.id);
    if (!intern) {
      return res.status(404).json({
        success: false,
        message: "Trainee not found"
      });
    }

    if (intern.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "Trainee is already archived"
      });
    }

    // Store previous status before archiving
    intern.previousStatus = intern.status;
    intern.status = "Archived";
    intern.isDeleted = true;
    intern.deletedAt = new Date();
    intern.archivedBy = req.user?._id;
    intern.archivedAt = new Date();

    await intern.save();

    res.json({
      success: true,
      message: "Trainee archived successfully",
      data: intern
    });
  } catch (err) {
    console.error("Error archiving intern:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Failed to archive trainee"
    });
  }
};

const restoreIntern = async (req, res) => {
  try {
    const intern = await Intern.findById(req.params.id);
    if (!intern) {
      return res.status(404).json({
        success: false,
        message: "Trainee not found"
      });
    }

    if (!intern.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "Trainee is not archived"
      });
    }

    // Restore to previous status or Active
    intern.status = intern.previousStatus || "Active";
    intern.previousStatus = null;
    intern.isDeleted = false;
    intern.deletedAt = null;
    intern.restoredBy = req.user?._id;
    intern.restoredAt = new Date();

    await intern.save();

    res.json({
      success: true,
      message: "Trainee restored successfully",
      data: intern
    });
  } catch (err) {
    console.error("Error restoring intern:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Failed to restore trainee"
    });
  }
};

const deleteIntern = async (req, res) => {
  try {
    const intern = await Intern.findById(req.params.id);
    if (!intern) {
      return res.status(404).json({
        success: false,
        message: "Trainee not found"
      });
    }

    // Only allow permanent delete if already archived
    if (!intern.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "Cannot permanently delete an active trainee. Archive it first."
      });
    }

    await Intern.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Trainee permanently deleted successfully"
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

const assignMentor = async (req, res) => {
  try {
    const { mentorId } = req.body;
    const intern = await Intern.findById(req.params.id);

    if (!intern) {
      return res.status(404).json({
        success: false,
        message: "Trainee not found"
      });
    }

    const mentorEmployee = await Employee.findById(mentorId).populate('user');
    if (!mentorEmployee) {
      return res.status(404).json({
        success: false,
        message: "Mentor not found"
      });
    }

    intern.mentor = mentorId;
    intern.mentorName = mentorEmployee.user?.name || "Unknown";
    intern.updatedBy = req.user?._id;
    intern.updatedAt = new Date();

    await intern.save();

    res.json({
      success: true,
      message: "Mentor assigned successfully",
      data: intern
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

const completeTraining = async (req, res) => {
  try {
    const intern = await Intern.findById(req.params.id);

    if (!intern) {
      return res.status(404).json({
        success: false,
        message: "Trainee not found"
      });
    }

    intern.status = "Completed";
    intern.progress = 100;
    intern.completedDate = new Date();
    intern.updatedBy = req.user?._id;
    intern.updatedAt = new Date();

    await intern.save();

    res.json({
      success: true,
      message: "Training completed successfully",
      data: intern
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

module.exports = {
  createIntern,
  getAllInterns,
  getInternById,
  updateIntern,
  archiveIntern,
  restoreIntern,
  deleteIntern,
  assignMentor,
  completeTraining
};
