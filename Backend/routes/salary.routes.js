const express = require("express");
const router = express.Router();
const salaryController = require("../controllers/salary.controller");
const authMiddleware = require("../middlewares/auth.middleware");

// Employee routes - requires authentication
router.get(
  "/my-salaries",
  authMiddleware.verifyToken(),
  salaryController.getMySalaries
);

router.get(
  "/overview",
  authMiddleware.verifyToken(),
  salaryController.getSalaryOverview
);

router.get(
  "/:id",
  authMiddleware.verifyToken(),
  salaryController.getSalaryById
);

// Admin/HR route to create salary (for testing purposes)
router.post(
  "/create",
  authMiddleware.verifyHrOrAdmin,
  salaryController.createSalary
);

// PDF generation route
router.get(
  "/slip-pdf/:id",
  authMiddleware.verifyToken(),
  salaryController.generateSalarySlipPDF
);

module.exports = router;