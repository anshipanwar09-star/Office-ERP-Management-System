const express = require("express");
const teamController = require("../controllers/team.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/", authMiddleware.verifyHrOrAdmin, teamController.createTeam);
router.get("/", authMiddleware.verifyHrOrAdmin, teamController.getAllTeams);
router.get("/:id", authMiddleware.verifyHrOrAdmin, teamController.getTeamById);
router.put("/:id", authMiddleware.verifyHrOrAdmin, teamController.updateTeam);
router.patch(
  "/:id/status",
  authMiddleware.verifyHrOrAdmin,
  teamController.updateTeamStatus,
);
router.patch(
  "/:id/archive",
  authMiddleware.verifyHrOrAdmin,
  teamController.archiveTeam,
);
router.patch(
  "/:id/restore",
  authMiddleware.verifyHrOrAdmin,
  teamController.restoreTeam,
);
router.delete(
  "/:id",
  authMiddleware.verifyHrOrAdmin,
  teamController.deleteTeam,
);

module.exports = router;
