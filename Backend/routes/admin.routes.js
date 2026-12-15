const express = require("express");
const router = express.Router();
const adminController = require("../controllers/admin.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const multer = require("multer");
const path = require("path");

// Multer config for profile images - use absolute path
const profilesDir = path.join(__dirname, "..", "profiles");
const profileStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, profilesDir);
  },
  filename: function (req, file, cb) {
    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      path.extname(file.originalname);
    cb(null, "profile-" + uniqueName);
  },
});
const profileUpload = multer({
  storage: profileStorage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

router.get(
  "/profile",
  authMiddleware.verifyAdmin,
  adminController.getAdminProfile
);
router.put(
  "/profile",
  authMiddleware.verifyAdmin,
  adminController.updateAdminProfile
);
router.get(
  "/profile/image",
  authMiddleware.verifyAdmin,
  adminController.getProfileImage
);
router.put(
  "/profile/upload-image",
  authMiddleware.verifyAdmin,
  (req, res, next) => {
    profileUpload.single("profileImage")(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({ message: "File too large. Maximum size is 2MB." });
        }
        return res.status(400).json({ message: err.message });
      } else if (err) {
        return res.status(400).json({ message: err.message || "Upload error" });
      }
      next();
    });
  },
  adminController.uploadProfileImage
);
router.delete(
  "/profile/delete-image",
  authMiddleware.verifyAdmin,
  adminController.deleteProfileImage
);

module.exports = router;
