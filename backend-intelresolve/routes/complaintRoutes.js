const express = require("express");
const router = express.Router();
const {
  getComplaints,
  getComplaintsByDistrict,
  getDistrictDepartmentComplaints,
  getComplaint,
  createComplaint,
  updateComplaint,
  deleteComplaint,
} = require("../controllers/complaintController");

const { protect } = require("../middleware/authMiddleware");

// Public routes (Verified via security code in frontend/logic)
router.get("/district-department", getDistrictDepartmentComplaints);

// Protected routes
router.route("/").get(protect, getComplaints).post(protect, createComplaint);

router.route("/district/:district").get(protect, getComplaintsByDistrict);

router
  .route("/:id")
  .get(protect, getComplaint)
  .put(protect, updateComplaint)
  .delete(protect, deleteComplaint);

module.exports = router;
