
const Enrollment = require("../models/Enrollment");
const Student = require("../models/Student");

// Create Enrollment — Admin
const createEnrollment = async (req, res) => {
  try {
    const { student, course, semester } = req.body;

    if (!student || !course || !semester) {
      return res.status(400).json({
        message: "Student, course and semester are required",
      });
    }

    const enrollment = await Enrollment.create({
      student,
      course,
      semester,
    });

    res.status(201).json({
      message: "Enrollment created successfully",
      enrollment,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: "Student is already enrolled in this course",
      });
    }

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Get all enrollments — Admin and Teacher
const getEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find()
      .populate("student", "studentId name email department")
      .populate("course", "courseCode courseName credit semester");

    res.status(200).json(enrollments);
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Get logged-in student's enrollments
const getMyEnrollments = async (req, res) => {
  try {
    const student = await Student.findOne({
      user: req.user.id,
    });

    if (!student) {
      return res.status(404).json({
        message: "Student profile not found",
      });
    }

    const enrollments = await Enrollment.find({
      student: student._id,
    })
      .populate("course", "courseCode courseName credit semester")
      .populate("student", "studentId name email");

    res.status(200).json(enrollments);
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Get single enrollment
const getEnrollmentById = async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id)
      .populate("student", "studentId name email department")
      .populate("course", "courseCode courseName credit semester");

    if (!enrollment) {
      return res.status(404).json({
        message: "Enrollment not found",
      });
    }

    res.status(200).json(enrollment);
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Update Enrollment — Admin
const updateEnrollment = async (req, res) => {
  try {
    const { student, course, semester, status } = req.body;

    const enrollment = await Enrollment.findById(req.params.id);

    if (!enrollment) {
      return res.status(404).json({
        message: "Enrollment not found",
      });
    }

    if (student) enrollment.student = student;
    if (course) enrollment.course = course;
    if (semester) enrollment.semester = semester;
    if (status) enrollment.status = status;

    await enrollment.save();

    res.status(200).json({
      message: "Enrollment updated successfully",
      enrollment,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Delete Enrollment — Admin
const deleteEnrollment = async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id);

    if (!enrollment) {
      return res.status(404).json({
        message: "Enrollment not found",
      });
    }

    await Enrollment.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Enrollment deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  createEnrollment,
  getEnrollments,
  getMyEnrollments,
  getEnrollmentById,
  updateEnrollment,
  deleteEnrollment,
};
