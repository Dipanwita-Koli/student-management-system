
const Teacher = require("../models/Teacher");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// CREATE TEACHER
const createTeacher = async (req, res) => {
  let createdUser = null;

  try {
    const {
      teacherId,
      name,
      email,
      password,
      phone,
      department,
      designation,
      specialization,
    } = req.body;

    if (
      !teacherId ||
      !name ||
      !email ||
      !department ||
      !designation
    ) {
      return res.status(400).json({
        message: "All required fields must be provided",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check duplicate teacher ID or email
    const existingTeacher = await Teacher.findOne({
      $or: [
        { teacherId: teacherId.trim() },
        { email: normalizedEmail },
      ],
    });

    if (existingTeacher) {
      return res.status(400).json({
        message: "Teacher ID or email already exists",
      });
    }

    // Check whether a user account already exists
    let user = await User.findOne({
      email: normalizedEmail,
    });

    if (user) {
      if (user.role !== "teacher") {
        return res.status(400).json({
          message: "This email is already registered with another role",
        });
      }

      const linkedTeacher = await Teacher.findOne({
        user: user._id,
      });

      if (linkedTeacher) {
        return res.status(400).json({
          message: "This user already has a teacher profile",
        });
      }
    } else {
      if (!password || password.length < 8) {
        return res.status(400).json({
          message: "Password must be at least 8 characters long",
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: "teacher",
      });

      createdUser = user;
    }

    // Create teacher profile with its own user account
    const teacher = await Teacher.create({
      user: user._id,
      teacherId: teacherId.trim(),
      name: name.trim(),
      email: normalizedEmail,
      phone,
      department,
      designation: designation.trim(),
      specialization,
    });

    return res.status(201).json({
      message: "Teacher created successfully",
      teacher,
    });
  } catch (error) {
    // Roll back newly created user if teacher creation fails
    if (createdUser) {
      await User.findByIdAndDelete(createdUser._id).catch(() => {});
    }

    console.error("Create teacher error:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Teacher ID, email, or user already exists",
      });
    }

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET ALL TEACHERS
const getTeachers = async (req, res) => {
  try {
    const teachers = await Teacher.find()
      .populate("user", "name email role")
      .populate("department", "name code");

    return res.status(200).json(teachers);
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET SINGLE TEACHER
const getTeacherById = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id)
      .populate("user", "name email role")
      .populate("department", "name code");

    if (!teacher) {
      return res.status(404).json({
        message: "Teacher not found",
      });
    }

    return res.status(200).json(teacher);
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// UPDATE TEACHER
const updateTeacher = async (req, res) => {
  try {
    const {
      teacherId,
      name,
      email,
      phone,
      department,
      designation,
      specialization,
    } = req.body;

    const teacher = await Teacher.findById(req.params.id);

    if (!teacher) {
      return res.status(404).json({
        message: "Teacher not found",
      });
    }

    const normalizedEmail = email
      ? email.trim().toLowerCase()
      : teacher.email;

    // Prevent duplicate teacher ID or email
    const duplicateTeacher = await Teacher.findOne({
      _id: { $ne: teacher._id },
      $or: [
        { teacherId: teacherId || teacher.teacherId },
        { email: normalizedEmail },
      ],
    });

    if (duplicateTeacher) {
      return res.status(400).json({
        message: "Another teacher already uses this ID or email",
      });
    }

    // Check email availability in User collection
    const linkedUser = await User.findById(teacher.user);

    if (linkedUser && linkedUser.role === "teacher") {
      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: linkedUser._id },
      });

      if (existingUser) {
        return res.status(400).json({
          message: "This email is already registered",
        });
      }
    }

    if (teacherId) teacher.teacherId = teacherId.trim();
    if (name) teacher.name = name.trim();
    if (email) teacher.email = normalizedEmail;
    if (phone !== undefined) teacher.phone = phone;
    if (department) teacher.department = department;
    if (designation) teacher.designation = designation.trim();
    if (specialization !== undefined) {
      teacher.specialization = specialization;
    }

    await teacher.save();

    // Keep the linked teacher login account synchronized
    if (linkedUser && linkedUser.role === "teacher") {
      linkedUser.name = teacher.name;
      linkedUser.email = teacher.email;
      await linkedUser.save();
    }

    return res.status(200).json({
      message: "Teacher updated successfully",
      teacher,
    });
  } catch (error) {
    console.error("Update teacher error:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Teacher ID or email already exists",
      });
    }

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// DELETE TEACHER
const deleteTeacher = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id);

    if (!teacher) {
      return res.status(404).json({
        message: "Teacher not found",
      });
    }

    await Teacher.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      message: "Teacher deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  createTeacher,
  getTeachers,
  getTeacherById,
  updateTeacher,
  deleteTeacher,
};
