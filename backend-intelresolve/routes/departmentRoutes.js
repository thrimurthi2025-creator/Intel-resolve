const express = require("express");
const router = express.Router();
const {
  getDepartments,
  getDepartmentsByDistrict,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} = require("../controllers/departmentController");

const { protect } = require("../middleware/authMiddleware");
const upload = require("../utils/upload");

// Protected routes (Admin checks can be added in controller or middleware)
router
  .route("/")
  .get(protect, getDepartments)
  .post(protect, upload.single("logo"), createDepartment); // kept for backward compatibility

router.get("/single/:id", protect, getDepartmentById);
router.route("/create").post(protect, upload.single("logo"), createDepartment);

router
  .route("/:id")
  .put(protect, upload.single("logo"), updateDepartment)
  .delete(protect, deleteDepartment);

// We need to place /:district appropriately, but since :id is used for PUT/DELETE,
// and :district is for GET, we can do:
router.get("/:district", protect, getDepartmentsByDistrict);

module.exports = router;
