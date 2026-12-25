const express = require("express");

const {
  getMyCourses,
  getCourseStudents,
  createBulkAttendance,
  createAttendance,
  getAttendances,
  getMyAttendance,
  getAttendanceById,
  updateAttendance,
  deleteAttendance,
} = require("../controllers/attendanceController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// Student: view own attendance
router.get(
  "/my",
  protect,
  authorizeRoles("student"),
  getMyAttendance
);

// Teacher: view assigned courses
router.get(
  "/my-courses",
  protect,
  authorizeRoles("teacher"),
  getMyCourses
);

// Teacher: view enrolled students of a course
router.get(
  "/course/:courseId/students",
  protect,
  authorizeRoles("teacher"),
  getCourseStudents
);

// Teacher/Admin: save attendance for a whole course
router.post(
  "/bulk",
  protect,
  authorizeRoles("admin", "teacher"),
  createBulkAttendance
);

// Teacher/Admin: existing single-record API
router.post(
  "/",
  protect,
  authorizeRoles("admin", "teacher"),
  createAttendance
);

// Teacher/Admin: get attendance records
router.get(
  "/",
  protect,
  authorizeRoles("admin", "teacher"),
  getAttendances
);

// Teacher/Admin: get one record
router.get(
  "/:id",
  protect,
  authorizeRoles("admin", "teacher"),
  getAttendanceById
);

// Teacher/Admin: update own accessible record
router.put(
  "/:id",
  protect,
  authorizeRoles("admin", "teacher"),
  updateAttendance
);

// Teacher/Admin: delete own accessible record
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin", "teacher"),
  deleteAttendance
);

module.exports = router;