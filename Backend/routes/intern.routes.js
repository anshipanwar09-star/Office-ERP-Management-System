const express = require("express");
const router = express.Router();
const internCtrl = require("../controllers/intern.controller");
const authMiddleware = require("../middlewares/auth.middleware");

router.post("/add", authMiddleware.verifyHrOrAdmin, internCtrl.createIntern);
router.get("/", authMiddleware.verifyHrOrAdmin, internCtrl.getAllInterns);
router.get("/:id", authMiddleware.verifyHrOrAdmin, internCtrl.getInternById);
router.put("/:id", authMiddleware.verifyHrOrAdmin, internCtrl.updateIntern);
router.patch("/:id/archive", authMiddleware.verifyHrOrAdmin, internCtrl.archiveIntern);
router.patch("/:id/restore", authMiddleware.verifyHrOrAdmin, internCtrl.restoreIntern);
router.delete("/:id", authMiddleware.verifyHrOrAdmin, internCtrl.deleteIntern);
router.post("/:id/assign-mentor", authMiddleware.verifyHrOrAdmin, internCtrl.assignMentor);
router.post("/:id/complete-training", authMiddleware.verifyHrOrAdmin, internCtrl.completeTraining);

module.exports = router;
