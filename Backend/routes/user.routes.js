const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const upload = require("../middlewares/upload.middleware");

router.post("/add", authMiddleware.verifyAdmin, userController.addUser);
router.get("/", userController.getAllUsers);
router.put("/edit", authMiddleware.verifyAdmin, userController.editUser);
router.delete(
  "/delete/:id",
  authMiddleware.verifyAdmin,
  userController.removeUser
);
router.put(
  "/upload-profile/:id", 
  upload.uploadProfile.single("image"),
  userController.uploadProfilePicture
);
router.put(
  "/update-contact/:id",
  userController.updateContactInfo
);

module.exports = router;
