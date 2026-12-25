
const mongoose = require("mongoose");
const Result = require("../models/Result");
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

// Find logged-in teacher
const getLoggedInTeacher = async (req) => {
  return Teacher.findOne({ user: req.user.id });
};

// Check course ownership
const teacherHasCourse = async (req, courseId) => {
  if (req.user.role === "admin") return true;

  const teacher = await getLoggedInTeacher(req);
  if (!teacher) return false;

  return !!(await Course.exists({
    _id: courseId,
    teacher: teacher._id,
  }));
};

// Create Result
const createResult = async (req, res) => {
  try {
    const {
      student,
      course,
      semester,
      marks,
      grade,
      gradePoint,
      remarks,
    } = req.body;

    if (
      !student || !course || !semester ||
      marks === undefined || !grade ||
      gradePoint === undefined
    ) {
      return res.status(400).json({
        message: "Required result information is missing",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(course) ||
        !mongoose.Types.ObjectId.isValid(student)) {
      return res.status(400).json({
        message: "Invalid student or course ID",
      });
    }

    if (Number(marks) < 0 || Number(marks) > 100) {
      return res.status(400).json({
        message: "Marks must be between 0 and 100",
      });
    }

    const allowed = await teacherHasCourse(req, course);

    if (!allowed) {
      return res.status(403).json({
        message: "You are not assigned to this course",
      });
    }

    const enrollment = await Enrollment.findOne({
      student,
      course,
      status: "active",
    });

    if (!enrollment) {
      return res.status(400).json({
        message: "Student is not actively enrolled in this course",
      });
    }

    const existingResult = await Result.findOne({
      student,
      course,
      semester,
    });

    if (existingResult) {
      return res.status(409).json({
        message: "Result already exists for this student and course",
      });
    }

    const result = await Result.create({
      student,
      course,
      semester,
      marks,
      grade,
      gradePoint,
      remarks,
    });

    res.status(201).json({
      message: "Result created successfully",
      result,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Get Results
const getResults = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "teacher") {
      const teacher = await getLoggedInTeacher(req);

      if (!teacher) {
        return res.status(404).json({
          message: "Teacher profile not found",
        });
      }

      const courses = await Course.find({
        teacher: teacher._id,
      }).select("_id");

      filter.course = {
        $in: courses.map((course) => course._id),
      };
    }

    if (req.query.course) {
      if (!mongoose.Types.ObjectId.isValid(req.query.course)) {
        return res.status(400).json({
          message: "Invalid course ID",
        });
      }

      const allowed = await teacherHasCourse(
        req,
        req.query.course
      );

      if (!allowed) {
        return res.status(403).json({
          message: "You are not assigned to this course",
        });
      }

      filter.course = req.query.course;
    }

    const results = await Result.find(filter)
      .populate("student", "studentId name email")
      .populate("course", "courseCode courseName credit")
      .sort({ semester: 1 });

    res.status(200).json(results);
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Student's own results
const getMyResults = async (req, res) => {
  try {
    const student = await Student.findOne({
      user: req.user.id,
    });

    if (!student) {
      return res.status(404).json({
        message: "Student profile not found",
      });
    }

    const results = await Result.find({
      student: student._id,
    })
      .populate("course", "courseCode courseName credit")
      .populate("student", "studentId name email")
      .sort({ semester: 1 });

    res.status(200).json(results);
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Get one Result
const getResultById = async (req, res) => {
  try {
    const result = await Result.findById(req.params.id)
      .populate("student", "studentId name email")
      .populate("course", "courseCode courseName credit");

    if (!result) {
      return res.status(404).json({
        message: "Result not found",
      });
    }

    const courseId = result.course?._id || result.course;
    const allowed = await teacherHasCourse(req, courseId);

    if (!allowed) {
      return res.status(403).json({
        message: "You are not assigned to this course",
      });
    }

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Update Result
const updateResult = async (req, res) => {
  try {
    const result = await Result.findById(req.params.id);

    if (!result) {
      return res.status(404).json({
        message: "Result not found",
      });
    }

    // Teacher can update only their assigned course
    const allowed = await teacherHasCourse(req, result.course);

    if (!allowed) {
      return res.status(403).json({
        message: "You are not assigned to this course",
      });
    }

    // Do not allow changing student/course through this endpoint
    const { marks, grade, gradePoint, remarks } = req.body;

    if (marks !== undefined) {
      if (Number(marks) < 0 || Number(marks) > 100) {
        return res.status(400).json({
          message: "Marks must be between 0 and 100",
        });
      }
      result.marks = marks;
    }

    if (grade !== undefined) result.grade = grade;
    if (gradePoint !== undefined) result.gradePoint = gradePoint;
    if (remarks !== undefined) result.remarks = remarks;

    await result.save();

    res.status(200).json({
      message: "Result updated successfully",
      result,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Delete Result — Admin only (route also restricts this)
const deleteResult = async (req, res) => {
  try {
    const result = await Result.findById(req.params.id);

    if (!result) {
      return res.status(404).json({
        message: "Result not found",
      });
    }

    await result.deleteOne();

    res.status(200).json({
      message: "Result deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  createResult,
  getResults,
  getMyResults,
  getResultById,
  updateResult,
  deleteResult,
};
