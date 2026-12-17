
const Student = require("../models/Student");
const Enrollment = require("../models/Enrollment");
const Attendance = require("../models/Attendance");
const Result = require("../models/Result");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// Create Student
const createStudent = async (req, res) => {
  let newUser = null;

  try {
    const {
      studentId, name, email, password,
      phone, department, semester, session
    } = req.body;

    if (!studentId || !name || !email || !department || !semester || !session) {
      return res.status(400).json({
        message: "All required fields must be provided"
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingStudent = await Student.findOne({
      $or: [{ studentId }, { email: normalizedEmail }]
    });

    if (existingStudent) {
      return res.status(400).json({
        message: "Student already exists"
      });
    }

    let user = await User.findOne({ email: normalizedEmail });

    if (user && user.role !== "student") {
      return res.status(400).json({
        message: "This email belongs to another account"
      });
    }

    if (!user) {
      if (!password) {
        return res.status(400).json({
          message: "Password is required"
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      user = await User.create({
        name,
        email: normalizedEmail,
        password: hashedPassword,
        role: "student"
      });

      newUser = user;
    }

    const student = await Student.create({
      user: user._id,
      studentId,
      name,
      email: normalizedEmail,
      phone,
      department,
      semester,
      session
    });

    res.status(201).json({
      message: "Student created successfully",
      student
    });

  } catch (error) {
    if (newUser) {
      await User.findByIdAndDelete(newUser._id);
    }

    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

// Get All Students
const getStudents = async (req, res) => {
  try {
    const students = await Student.find()
      .populate("user", "name email role")
      .populate("department", "name code");

    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

// Get Single Student
const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate("user", "name email role")
      .populate("department", "name code");

    if (!student) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    res.status(200).json(student);
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

// Update Student
const updateStudent = async (req, res) => {
  try {
    const {
      studentId, name, email,
      phone, department, semester, session
    } = req.body;

    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    if (!studentId || !name || !email || !department || !semester || !session) {
      return res.status(400).json({
        message: "All required fields must be provided"
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const duplicate = await Student.findOne({
      _id: { $ne: student._id },
      $or: [
        { studentId },
        { email: normalizedEmail }
      ]
    });

    if (duplicate) {
      return res.status(400).json({
        message: "Student ID or email already exists"
      });
    }

    student.studentId = studentId;
    student.name = name;
    student.email = normalizedEmail;
    student.phone = phone;
    student.department = department;
    student.semester = semester;
    student.session = session;

    await student.save();

    if (student.user) {
      await User.findByIdAndUpdate(student.user, {
        name,
        email: normalizedEmail
      });
    }

    res.status(200).json({
      message: "Student updated successfully",
      student
    });

  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

// Student Dashboard
const getStudentDashboard = async (req, res) => {
  try {
    const student = await Student.findOne({
      user: req.user.id
    }).populate("department", "name code");

    if (!student) {
      return res.status(404).json({
        message: "Student profile not found"
      });
    }

    const [
      enrolledCourses,
      totalAttendance,
      presentAttendance,
      resultsPublished
    ] = await Promise.all([
      Enrollment.countDocuments({
        student: student._id,
        status: "active"
      }),
      Attendance.countDocuments({
        student: student._id
      }),
      Attendance.countDocuments({
        student: student._id,
        status: "present"
      }),
      Result.countDocuments({
        student: student._id
      })
    ]);

    const attendancePercentage = totalAttendance === 0
      ? 0
      : Math.round((presentAttendance / totalAttendance) * 100);

    res.status(200).json({
      student,
      statistics: {
        enrolledCourses,
        attendancePercentage,
        resultsPublished
      }
    });

  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

// Delete Student
const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    await Student.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Student deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

// Export Functions
module.exports = {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  getStudentDashboard,
  deleteStudent
};
