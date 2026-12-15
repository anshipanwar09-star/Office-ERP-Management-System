const Recruitment = require("../models/recruitment.model");

// Create Recruitment
exports.createRecruitment = async (req, res) => {
  try {
    const recruitment = await Recruitment.create(req.body);

    res.status(201).json({
      success: true,
      message: "Recruitment created successfully",
      data: recruitment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Recruitments
exports.getRecruitments = async (req, res) => {
  try {
    const recruitments = await Recruitment.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: recruitments.length,
      data: recruitments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Recruitment
exports.getRecruitmentById = async (req, res) => {
  try {
    const recruitment = await Recruitment.findById(req.params.id);

    if (!recruitment) {
      return res.status(404).json({
        success: false,
        message: "Recruitment not found",
      });
    }

    res.status(200).json({
      success: true,
      data: recruitment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Recruitment
exports.updateRecruitment = async (req, res) => {
  try {
    const recruitment = await Recruitment.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!recruitment) {
      return res.status(404).json({
        success: false,
        message: "Recruitment not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Recruitment updated successfully",
      data: recruitment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Recruitment
exports.deleteRecruitment = async (req, res) => {
  try {
    const recruitment = await Recruitment.findByIdAndDelete(req.params.id);

    if (!recruitment) {
      return res.status(404).json({
        success: false,
        message: "Recruitment not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Recruitment deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};