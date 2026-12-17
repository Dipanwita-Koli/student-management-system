const express = require("express");

const {
  getStudentDashboard,
  getMyCourses,
  getMyAttendance,
  getMyResults,
} = require("../controllers/studentPortalController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// =========================
// STUDENT DASHBOARD
// GET /api/student/dashboard
// =========================
router.get(
  "/dashboard",
  protect,
  authorizeRoles("student"),
  getStudentDashboard
);

// =========================
// MY COURSES
// GET /api/student/courses
// =========================
router.get(
  "/courses",
  protect,
  authorizeRoles("student"),
  getMyCourses
);

// =========================
// MY ATTENDANCE
// GET /api/student/attendance
// =========================
router.get(
  "/attendance",
  protect,
  authorizeRoles("student"),
  getMyAttendance
);

// =========================
// MY RESULTS
// GET /api/student/results
// =========================
router.get(
  "/results",
  protect,
  authorizeRoles("student"),
  getMyResults
);

module.exports = router;