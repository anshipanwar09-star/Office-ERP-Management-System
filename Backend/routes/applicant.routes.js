const express = require("express");
const router = express.Router();

const {
  createApplicant,
  getApplicants,
  getApplicantById,
  updateApplicant,
  deleteApplicant,
  updateStatus,
  scheduleInterview,
  updateInterviewFeedback,
  extendOffer,
  handleOfferResponse,
  addComment,
  downloadResume,
  previewResume,
  getApplicantsByRecruitment,
  getDashboardStats,
  upload,
} = require("../controllers/applicant.controller");

// Public routes (no authentication required for application submission)
router.post("/", upload, createApplicant);

// Protected routes (authentication required - handled at server level)
router.get("/", getApplicants);
router.get("/dashboard/stats", getDashboardStats);
router.get("/recruitment/:recruitmentId", getApplicantsByRecruitment);
router.get("/:id", getApplicantById);
router.put("/:id", updateApplicant);
router.delete("/:id", deleteApplicant);
router.put("/:id/status", updateStatus);
router.post("/:id/interview", scheduleInterview);
router.put("/:id/interview/:interviewId/feedback", updateInterviewFeedback);
router.post("/:id/offer", extendOffer);
router.put("/:id/offer/response", handleOfferResponse);
router.post("/:id/comments", addComment);
router.get("/:id/download/resume", downloadResume);
router.get("/:id/resume", previewResume);

module.exports = router;
