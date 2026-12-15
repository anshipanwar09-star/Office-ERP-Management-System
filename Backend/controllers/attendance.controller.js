const Attendance = require("../models/attendance.model");

const checkIn = async (req, res) => {
  try {
    const { employeeId } = req.body;

    if (!employeeId) {
      return res.status(400).json({
        success: false,
        message: "Employee ID is required",
      });
    }

const startOfDay = new Date();
startOfDay.setHours(0, 0, 0, 0);

const endOfDay = new Date();
endOfDay.setHours(23, 59, 59, 999);

const existingAttendance = await Attendance.findOne({
  employee: employeeId,
  date: {
    $gte: startOfDay,
    $lte: endOfDay,
  },
});

    if (existingAttendance) {
      return res.status(400).json({
        success: false,
        message: "Attendance already marked today",
      });
    }

    const attendance = await Attendance.create({
      employee: employeeId,
      date: startOfDay,
      checkIn: new Date(),
      status: "Present",
    });

    res.status(201).json({
      success: true,
      message: "Check In successful",
      attendance,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const checkOut = async (req, res) => {
  try {
    const { employeeId } = req.body;

    if (!employeeId) {
      return res.status(400).json({
        success: false,
        message: "Employee ID is required",
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await Attendance.findOne({
      employee: employeeId,
      date: today,
    });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Check In not found for today",
      });
    }

    if (attendance.checkOut) {
      return res.status(400).json({
        success: false,
        message: "Already checked out",
      });
    }

    attendance.checkOut = new Date();

    const workingMilliseconds =
      attendance.checkOut - attendance.checkIn;

    attendance.workingHours =
      workingMilliseconds / (1000 * 60 * 60);

    await attendance.save();

    res.status(200).json({
      success: true,
      message: "Check Out successful",
      attendance,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getMyAttendance = async (req, res) => {
  try {
    const { employeeId } = req.params;

    

    const attendance = await Attendance.find({
  employee: employeeId,
})
  .populate("employee", "name email position")
  .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: attendance.length,
      data: attendance,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


const getAllAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.find()
      .populate("employee", "name email position")
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: attendance.length,
      data: attendance,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { checkIn, checkOut, getMyAttendance, getAllAttendance };