const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const reportController = require("../controllers/report.controller");

const router = express.Router();
router.use(authMiddleware.verifyAdmin);
router.get("/", reportController.getReports);
router.get("/download/:type", reportController.downloadReport);

module.exports = router;
