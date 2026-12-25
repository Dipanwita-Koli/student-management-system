
const mongoose = require("mongoose");
const Attendance = require("../models/Attendance");
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

const getLoggedInTeacher = async (req) => {
  return Teacher.findOne({ user: req.user.id });
};

const teacherHasCourse = async (req, courseId) => {
  if (req.user.role === "admin") return true;

  const teacher = await getLoggedInTeacher(req);
  if (!teacher) return false;

  return !!(await Course.exists({
    _id: courseId,
    teacher: teacher._id,
  }));
};

const normalizeDate = (value) => {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) return null;

  return new Date(Date.UTC(
    parsed.getUTCFullYear(),
    parsed.getUTCMonth(),
    parsed.getUTCDate()
  ));
};

// Get teacher's assigned courses
const getMyCourses = async (req, res) => {
  try {
    const teacher = await getLoggedInTeacher(req);

    if (!teacher) {
      return res.status(404).json({
        message: "Teacher profile not found",
      });
    }

    const courses = await Course.find({
      teacher: teacher._id,
    })
      .populate("department", "name code")
      .populate("teacher", "teacherId name");

    res.status(200).json(courses);
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Get active enrolled students of a course
const getCourseStudents = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        message: "Invalid course ID",
      });
    }

    const allowed = await teacherHasCourse(req, courseId);

    if (!allowed) {
      return res.status(403).json({
        message: "You are not assigned to this course",
      });
    }

    const enrollments = await Enrollment.find({
      course: courseId,
      status: "active",
    }).populate("student", "studentId name email");

    const students = enrollments
      .filter((item) => item.student)
      .map((item) => item.student);

    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Create attendance for new students only
const createBulkAttendance = async (req, res) => {
  try {
    const { course, date, records } = req.body;

    if (
      !course ||
      !date ||
      !Array.isArray(records) ||
      records.length === 0
    ) {
      return res.status(400).json({
        message: "Course, date and attendance records are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(course)) {
      return res.status(400).json({
        message: "Invalid course ID",
      });
    }

    const attendanceDate = normalizeDate(date);

    if (!attendanceDate) {
      return res.status(400).json({
        message: "Invalid attendance date",
      });
    }

    const allowed = await teacherHasCourse(req, course);

    if (!allowed) {
      return res.status(403).json({
        message: "You are not assigned to this course",
      });
    }

    const studentIds = records.map((item) =>
      String(item.student)
    );

    if (new Set(studentIds).size !== studentIds.length) {
      return res.status(400).json({
        message: "Duplicate student found in attendance records",
      });
    }

    if (
      records.some(
        (item) =>
          !mongoose.Types.ObjectId.isValid(item.student) ||
          !["present", "absent"].includes(item.status)
      )
    ) {
      return res.status(400).json({
        message: "Each student must have a valid Present or Absent status",
      });
    }

    const enrollments = await Enrollment.find({
      course,
      student: { $in: studentIds },
      status: "active",
    }).select("student");

    if (enrollments.length !== studentIds.length) {
      return res.status(400).json({
        message: "Some students are not actively enrolled in this course",
      });
    }

    const nextDate = new Date(attendanceDate);
    nextDate.setUTCDate(nextDate.getUTCDate() + 1);

    // Check existing records only for the submitted students
    const existingRecords = await Attendance.find({
      course,
      student: { $in: studentIds },
      date: {
        $gte: attendanceDate,
        $lt: nextDate,
      },
    }).select("student");

    const existingStudentIds = new Set(
      existingRecords.map((item) => String(item.student))
    );

    const newRecords = records.filter(
      (item) =>
        !existingStudentIds.has(String(item.student))
    );

    if (newRecords.length === 0) {
      return res.status(409).json({
        message: "Attendance already exists for all selected students",
      });
    }

    const documents = newRecords.map((item) => ({
      student: item.student,
      course,
      date: attendanceDate,
      status: item.status,
      remarks: item.remarks || "",
    }));

    const saved = await Attendance.insertMany(documents);

    res.status(201).json({
      message: "Attendance saved successfully",
      count: saved.length,
      attendances: saved,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Attendance already exists for one or more students",
      });
    }

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Create one attendance record
const createAttendance = async (req, res) => {
  try {
    const { student, course, date, status, remarks } = req.body;

    if (!student || !course || !date || !status) {
      return res.status(400).json({
        message: "Student, course, date and status are required",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(student) ||
      !mongoose.Types.ObjectId.isValid(course)
    ) {
      return res.status(400).json({
        message: "Invalid student or course ID",
      });
    }

    if (!["present", "absent"].includes(status)) {
      return res.status(400).json({
        message: "Invalid attendance status",
      });
    }

    const allowed = await teacherHasCourse(req, course);

    if (!allowed) {
      return res.status(403).json({
        message: "You are not assigned to this course",
      });
    }

    const attendanceDate = normalizeDate(date);

    if (!attendanceDate) {
      return res.status(400).json({
        message: "Invalid attendance date",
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

    const nextDate = new Date(attendanceDate);
    nextDate.setUTCDate(nextDate.getUTCDate() + 1);

    const existing = await Attendance.findOne({
      student,
      course,
      date: {
        $gte: attendanceDate,
        $lt: nextDate,
      },
    });

    if (existing) {
      return res.status(409).json({
        message: "Attendance already exists for this student on this date",
      });
    }

    const attendance = await Attendance.create({
      student,
      course,
      date: attendanceDate,
      status,
      remarks,
    });

    res.status(201).json({
      message: "Attendance created successfully",
      attendance,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Attendance already exists",
      });
    }

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Get attendance records
const getAttendances = async (req, res) => {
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
        $in: courses.map((item) => item._id),
      };
    }

    if (req.query.course) {
      if (!mongoose.Types.ObjectId.isValid(req.query.course)) {
        return res.status(400).json({
          message: "Invalid course ID",
        });
      }

      if (req.user.role === "teacher") {
        const allowed = await teacherHasCourse(
          req,
          req.query.course
        );

        if (!allowed) {
          return res.status(403).json({
            message: "You are not assigned to this course",
          });
        }
      }

      filter.course = req.query.course;
    }

    const attendances = await Attendance.find(filter)
      .populate("student", "studentId name email")
      .populate("course", "courseCode courseName credit")
      .sort({ date: -1 });

    res.status(200).json(attendances);
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Student's own attendance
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

// Get one attendance record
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

    const courseId = attendance.course?._id || attendance.course;
    const allowed = await teacherHasCourse(req, courseId);

    if (!allowed) {
      return res.status(403).json({
        message: "Access denied",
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

// Update attendance
const updateAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({
        message: "Attendance record not found",
      });
    }

    const allowed = await teacherHasCourse(
      req,
      attendance.course
    );

    if (!allowed) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    if (
      req.body.status &&
      !["present", "absent"].includes(req.body.status)
    ) {
      return res.status(400).json({
        message: "Invalid attendance status",
      });
    }

    if (req.body.status) {
      attendance.status = req.body.status;
    }

    if (req.body.remarks !== undefined) {
      attendance.remarks = req.body.remarks;
    }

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

// Delete attendance
const deleteAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({
        message: "Attendance record not found",
      });
    }

    const allowed = await teacherHasCourse(
      req,
      attendance.course
    );

    if (!allowed) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    await attendance.deleteOne();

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
  getMyCourses,
  getCourseStudents,
  createBulkAttendance,
  createAttendance,
  getAttendances,
  getMyAttendance,
  getAttendanceById,
  updateAttendance,
  deleteAttendance,
};
