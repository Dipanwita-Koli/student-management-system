
const express = require("express");

const {
  createResult,
  getResults,
  getMyResults,
  getResultById,
  updateResult,
  deleteResult,
} = require("../controllers/resultController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// Student — Get own results
// Keep /my before /:id
router.get(
  "/my",
  protect,
  authorizeRoles("student"),
  getMyResults
);

// Create Result — Admin and Teacher
router.post(
  "/",
  protect,
  authorizeRoles("admin", "teacher"),
  createResult
);

// Get all Results — Admin and Teacher
router.get(
  "/",
  protect,
  authorizeRoles("admin", "teacher"),
  getResults
);

// Get single Result — Admin and Teacher
router.get(
  "/:id",
  protect,
  authorizeRoles("admin", "teacher"),
  getResultById
);

// Update Result — Admin and Teacher
router.put(
  "/:id",
  protect,
  authorizeRoles("admin", "teacher"),
  updateResult
);

// Delete Result — Admin only
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteResult
);

module.exports = router;
