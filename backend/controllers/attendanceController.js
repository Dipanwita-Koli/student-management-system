
const Attendance = require("../models/Attendance");
const Student = require("../models/Student");

// Create Attendance
const createAttendance = async (req, res) => {
  try {
    const { student, course, date, status, remarks } = req.body;

    if (!student || !course || !date || !status) {
      return res.status(400).json({
        message: "Student, course, date and status are required",
      });
    }

    const existingAttendance = await Attendance.findOne({
      student,
      course,
      date,
    });

    if (existingAttendance) {
      return res.status(400).json({
        message: "Attendance already exists for this student on this date",
      });
    }

    const attendance = await Attendance.create({
      student,
      course,
      date,
      status,
      remarks,
    });

    res.status(201).json({
      message: "Attendance created successfully",
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Get all attendance records
const getAttendances = async (req, res) => {
  try {
    const attendances = await Attendance.find()
      .populate("student", "studentId name email")
      .populate("course", "courseCode courseName credit");

    res.status(200).json(attendances);
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Get logged-in student's attendance only
const getMyAttendance = async (req, res) => {
  try {
    const student = await Student.findOne({
      user: req.user.id,
    });

    if (!student) {
      return res.status(404).json({
        message: "Student profile not found",
      });
    }

    const attendances = await Attendance.find({
      student: student._id,
    })
      .populate("course", "courseCode courseName credit")
      .populate("student", "studentId name email")
      .sort({ date: -1 });

    res.status(200).json(attendances);
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Get single attendance record
const getAttendanceById = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id)
      .populate("student", "studentId name email")
      .populate("course", "courseCode courseName credit");

    if (!attendance) {
      return res.status(404).json({
        message: "Attendance record not found",
      });
    }

    res.status(200).json(attendance);
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Update Attendance
const updateAttendance = async (req, res) => {
  try {
    const { student, course, date, status, remarks } = req.body;

    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({
        message: "Attendance record not found",
      });
    }

    if (student) attendance.student = student;
    if (course) attendance.course = course;
    if (date) attendance.date = date;
    if (status) attendance.status = status;
    if (remarks !== undefined) attendance.remarks = remarks;

    await attendance.save();

    res.status(200).json({
      message: "Attendance updated successfully",
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Delete Attendance
const deleteAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({
        message: "Attendance record not found",
      });
    }

    await Attendance.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Attendance deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  createAttendance,
  getAttendances,
  getMyAttendance,
  getAttendanceById,
  updateAttendance,
  deleteAttendance,
};
