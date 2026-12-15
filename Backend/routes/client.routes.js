const express = require("express");
const router = express.Router();
const clientController = require("../controllers/client.controller");
const authMiddleware = require("../middlewares/auth.middleware");

router.post("/add", authMiddleware.verifyHrOrAdmin, clientController.createClient);
router.get("/", authMiddleware.verifyHrOrAdmin, clientController.getAllClients);
router.get("/:id", authMiddleware.verifyHrOrAdmin, clientController.getClientById);
router.put("/:id", authMiddleware.verifyHrOrAdmin, clientController.updateClient);
router.delete("/:id", authMiddleware.verifyHrOrAdmin, clientController.deleteClient);

module.exports = router;