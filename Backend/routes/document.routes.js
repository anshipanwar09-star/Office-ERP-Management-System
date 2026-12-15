const express = require("express");
const router = express.Router();

const upload = require("../middlewares/upload.middleware");
const authMiddleware = require("../middlewares/auth.middleware");
const documentController = require("../controllers/document.controller");

router.post(
  "/upload/:employeeId",
  authMiddleware.verifyToken(),
  upload.single("document"),
  documentController.uploadDocument,
);

router.delete(
  "/:employeeId/:documentId",
  authMiddleware.verifyToken(),
  documentController.deleteDocument,
);

module.exports = router;
