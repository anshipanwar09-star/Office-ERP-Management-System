const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

const {
  createRecruitment,
  getRecruitments,
  getRecruitmentById,
  updateRecruitment,
  deleteRecruitment,
} = require("../controllers/recruitment.controller");

// Create Job
router.post("/", authMiddleware.verifyHrOrAdmin, createRecruitment);

// Get All Jobs
router.get("/", getRecruitments);

// Get Single Job
router.get("/:id", getRecruitmentById);

// Update Job
router.put("/:id", authMiddleware.verifyHrOrAdmin, updateRecruitment);

// Delete Job
router.delete("/:id", authMiddleware.verifyHrOrAdmin, deleteRecruitment);

module.exports = router;
