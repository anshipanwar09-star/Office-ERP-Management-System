const express = require("express");
const attendanceController = require("../controllers/attendance.controller");

const router = express.Router();

router.post("/check-in", attendanceController.checkIn);
router.put("/check-out", attendanceController.checkOut);
router.get("/employee/:employeeId", attendanceController.getMyAttendance);
router.get("/", attendanceController.getAllAttendance);
module.exports = router;
