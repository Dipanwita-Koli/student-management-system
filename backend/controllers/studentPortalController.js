const Student = require("../models/Student");
const Enrollment = require("../models/Enrollment");
const Attendance = require("../models/Attendance");
const Result = require("../models/Result");

// ==========================================
// GET LOGGED-IN STUDENT
// ==========================================

const getLoggedInStudent = async (req) => {
  const userId = req.user?.id || req.user?._id;

  console.log("========== STUDENT DEBUG ==========");
  console.log("REQ.USER:", req.user);
  console.log("USER ID:", userId);

  if (!userId) {
    console.log("USER ID NOT FOUND");
    return null;
  }

  const student = await Student.findOne({
    user: userId,
  }).populate("department", "name code");

  console.log("STUDENT FOUND:", student);
  console.log("===================================");

  return student;
};

// ==========================================
// STUDENT DASHBOARD
// ==========================================

const getStudentDashboard = async (req, res) => {
  try {
    const student = await getLoggedInStudent(req);

    if (!student) {
      return res.status(404).json({
        message: "Student profile not found",
      });
    }

    const [enrollments, attendances, results] =
      await Promise.all([
        Enrollment.find({
          student: student._id,
        }),

        Attendance.find({
          student: student._id,
        }),

        Result.find({
          student: student._id,
        }),
      ]);

    const totalAttendance = attendances.length;

    const presentAttendance = attendances.filter(
      (item) =>
        String(item.status).toLowerCase() === "present"
    ).length;

    const attendancePercentage =
      totalAttendance > 0
        ? Math.round(
            (presentAttendance / totalAttendance) * 100
          )
        : 0;

    res.status(200).json({
      student: {
        _id: student._id,
        studentId: student.studentId,
        name: student.name,
        email: student.email,
        phone: student.phone,
        semester: student.semester,
        session: student.session,
        department: student.department,
      },

      statistics: {
        enrolledCourses: enrollments.length,
        attendancePercentage,
        resultsPublished: results.length,
      },
    });
  } catch (error) {
    console.error("DASHBOARD ERROR:", error);

    res.status(500).json({
      message: "Failed to load student dashboard",
      error: error.message,
    });
  }
};

// ==========================================
// MY COURSES
// ==========================================

const getMyCourses = async (req, res) => {
  try {
    const student = await getLoggedInStudent(req);

    if (!student) {
      return res.status(404).json({
        message: "Student profile not found",
      });
    }

    const enrollments = await Enrollment.find({
      student: student._id,
    })
      .populate({
        path: "course",
        populate: [
          {
            path: "department",
            select: "name code",
          },
          {
            path: "teacher",
            select: "teacherId name email designation",
          },
        ],
      })
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      student: {
        _id: student._id,
        studentId: student.studentId,
        name: student.name,
      },

      courses: enrollments,
    });
  } catch (error) {
    console.error("COURSES ERROR:", error);

    res.status(500).json({
      message: "Failed to load enrolled courses",
      error: error.message,
    });
  }
};

// ==========================================
// MY ATTENDANCE
// ==========================================

const getMyAttendance = async (req, res) => {
  try {
    const student = await getLoggedInStudent(req);

    if (!student) {
      return res.status(404).json({
        message: "Student profile not found",
      });
    }

    const attendances = await Attendance.find({
      student: student._id,
    })
      .populate(
        "course",
        "courseCode courseName credit semester"
      )
      .sort({
        date: -1,
      });

    const total = attendances.length;

    const present = attendances.filter(
      (item) =>
        String(item.status).toLowerCase() === "present"
    ).length;

    const absent = attendances.filter(
      (item) =>
        String(item.status).toLowerCase() === "absent"
    ).length;

    const percentage =
      total > 0
        ? Math.round((present / total) * 100)
        : 0;

    res.status(200).json({
      student: {
        _id: student._id,
        studentId: student.studentId,
        name: student.name,
      },

      summary: {
        total,
        present,
        absent,
        percentage,
      },

      attendances,
    });
  } catch (error) {
    console.error("ATTENDANCE ERROR:", error);

    res.status(500).json({
      message: "Failed to load attendance",
      error: error.message,
    });
  }
};

// ==========================================
// MY RESULTS
// ==========================================

const getMyResults = async (req, res) => {
  try {
    const student = await getLoggedInStudent(req);

    if (!student) {
      return res.status(404).json({
        message: "Student profile not found",
      });
    }

    const results = await Result.find({
      student: student._id,
    })
      .populate(
        "course",
        "courseCode courseName credit semester"
      )
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      student: {
        _id: student._id,
        studentId: student.studentId,
        name: student.name,
      },

      results,
    });
  } catch (error) {
    console.error("RESULTS ERROR:", error);

    res.status(500).json({
      message: "Failed to load results",
      error: error.message,
    });
  }
};

// ==========================================
// EXPORT
// ==========================================

module.exports = {
  getStudentDashboard,
  getMyCourses,
  getMyAttendance,
  getMyResults,
};