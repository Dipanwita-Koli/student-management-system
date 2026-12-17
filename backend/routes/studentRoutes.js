const express = require("express");

const {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  getStudentDashboard,
} = require("../controllers/studentController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// Student Dashboard
router.get(
  "/dashboard",
  protect,
  authorizeRoles("student"),
  getStudentDashboard
);

// Create Student
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  createStudent
);

// Get All Students
router.get(
  "/",
  protect,
  authorizeRoles("admin", "teacher"),
  getStudents
);

// Get Single Student
router.get(
  "/:id",
  protect,
  authorizeRoles("admin", "teacher"),
  getStudentById
);

// Update Student
router.put(
  "/:id",
  protect,
  authorizeRoles("admin"),
  updateStudent
);

// Delete Student
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteStudent
);

module.exports = router;