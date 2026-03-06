const express = require("express");
const router = express.Router();
const {
  getDistrictComplaints,
  decryptComplaint,
} = require("../controllers/departmentUserController");

const { protect } = require("../middleware/authMiddleware");

// Protected routes
router.route("/complaints/:district").get(protect, getDistrictComplaints);
router.route("/complaint/decrypt/:id").post(protect, decryptComplaint);

module.exports = router;

module.exports = router;
