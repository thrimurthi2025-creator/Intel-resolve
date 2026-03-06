const asyncHandler = require("express-async-handler");
const Complaint = require("../models/Complaint");
const User = require("../models/User");
const Department = require("../models/Department");
const { encrypt } = require("../utils/encryption");

// @desc    Get complaints
// @route   GET /api/complaints
// @access  Private
const getComplaints = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (
    user.role === "admin" ||
    user.role === "superadmin" ||
    user.role === "department"
  ) {
    const complaints = await Complaint.find().sort({ createdAt: -1 });
    res.status(200).json(complaints);
  } else {
    const complaints = await Complaint.find({ user: req.user.id }).sort({
      createdAt: -1,
    });
    res.status(200).json(complaints);
  }
});

// @desc    Get complaints by district
// @route   GET /api/complaints/district/:district
// @access  Private
const getComplaintsByDistrict = asyncHandler(async (req, res) => {
  const districtName = req.params.district;
  // Robust matching for Kasargod/Kasaragod
  const districtRegex =
    districtName.toLowerCase().includes("kasargod") ||
    districtName.toLowerCase().includes("kasaragod")
      ? "Kasaragod|Kasargod"
      : districtName;

  const complaints = await Complaint.find({
    district: new RegExp(`^(${districtRegex})$`, "i"),
  }).sort({ createdAt: -1 });

  res.status(200).json(complaints);
});

// @desc    Get single complaint
// @route   GET /api/complaints/:id
// @access  Private
const getComplaint = asyncHandler(async (req, res) => {
  let complaint;

  // Try finding by internal MongoDB ID first if it's a valid ID
  if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
    complaint = await Complaint.findById(req.params.id);
  }

  // Fallback: look by custom human-readable complaintId field
  if (!complaint) {
    complaint = await Complaint.findOne({ complaintId: req.params.id });
  }

  if (!complaint) {
    res.status(404);
    throw new Error("Complaint not found with ID: " + req.params.id);
  }

  // Check for user
  if (!req.user) {
    res.status(401);
    throw new Error("User not found");
  }

  // Check if authorized (Admin, SuperAdmin, Department staff, or Owner)
  const isAuthorized =
    (complaint.user && complaint.user.toString() === req.user.id) ||
    ["admin", "superadmin", "department"].includes(req.user.role);

  if (!isAuthorized) {
    console.warn(
      `Auth Failure: User ${req.user.id} (${req.user.role}) attempted to GET complaint ${complaint._id}`,
    );
    res.status(401);
    throw new Error(
      `User with role ${req.user.role} is not authorized to view this record`,
    );
  }

  res.status(200).json(complaint);
});

// @desc    Create new complaint
// @route   POST /api/complaints
// @access  Private
const createComplaint = asyncHandler(async (req, res) => {
  if (!req.body.title || !req.body.description || !req.body.department) {
    res.status(400);
    throw new Error("Please fill in all fields");
  }

  const complaintId =
    "CMP" + Date.now().toString().slice(-6) + Math.floor(Math.random() * 1000);
  const description_encrypted = encrypt(req.body.description);

  const complaint = await Complaint.create({
    user: req.user.id,
    title: req.body.title,
    description: req.body.description, // Keeping raw just in case other modules depend on it, optionally could omit
    description_encrypted,
    department: req.body.department,
    district: req.body.district || "Kasargod", // Default or extract from body
    citizenName: req.body.citizenName || req.user.name,
    category: req.body.category || req.body.department,
    complaintId,
    location: req.body.location,
    status: "pending",
  });

  res.status(201).json(complaint);
});

// @desc    Update complaint
// @route   PUT /api/complaints/:id
// @access  Private
const updateComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);

  if (!complaint) {
    res.status(404);
    throw new Error("Complaint not found");
  }

  // Check for user
  if (!req.user) {
    res.status(401);
    throw new Error("User not found");
  }

  // Check if admin or owner
  // Usually only admin can update status, but maybe user can update details if pending?
  // For now, let's allow both, but restrict status update to admin maybe.
  // Assuming full unrestricted update for simplicity or add logic.

  // Check if authorized (Admin, SuperAdmin, Department staff, or Owner)
  const isAuthorized =
    (complaint.user && complaint.user.toString() === req.user.id) ||
    ["admin", "superadmin", "department"].includes(req.user.role);

  console.log("--- Update Auth Check ---");
  console.log("User ID:", req.user.id);
  console.log("User Role:", req.user.role);
  console.log("Complaint Owner:", complaint.user);
  console.log("Is Authorized:", isAuthorized);
  console.log("-------------------------");

  if (!isAuthorized) {
    console.warn(
      `Auth Failure: User ${req.user.id} (${req.user.role}) attempted to UPDATE complaint ${complaint._id}`,
    );
    res.status(401);
    throw new Error(
      `User with role ${req.user.role} is not authorized to modify this record`,
    );
  }

  const updatedComplaint = await Complaint.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true },
  );

  res.status(200).json(updatedComplaint);
});

// @desc    Delete complaint
// @route   DELETE /api/complaints/:id
// @access  Private
const deleteComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);

  if (!complaint) {
    res.status(404);
    throw new Error("Complaint not found");
  }

  if (!req.user) {
    res.status(401);
    throw new Error("User not found");
  }

  // Check if authorized (Admin, SuperAdmin, Department staff, or Owner)
  const isAuthorized =
    (complaint.user && complaint.user.toString() === req.user.id) ||
    ["admin", "superadmin", "department"].includes(req.user.role);

  if (!isAuthorized) {
    console.warn(
      `Auth Failure: User ${req.user.id} (${req.user.role}) attempted to DELETE complaint ${complaint._id}`,
    );
    res.status(401);
    throw new Error(
      `User with role ${req.user.role} is not authorized to delete this record`,
    );
  }

  await Complaint.findByIdAndDelete(req.params.id);

  res.status(200).json({ id: req.params.id });
});

// @desc    Get complaints for a specific district department
// @route   GET /api/complaints/district-department
// @access  Public (Verified by security code separately)
const getDistrictDepartmentComplaints = asyncHandler(async (req, res) => {
  const { districtId, departmentId } = req.query;

  if (!departmentId) {
    res.status(400);
    throw new Error("departmentId is required");
  }

  const department = await Department.findById(departmentId);

  if (!department) {
    res.status(404);
    throw new Error("Department unit not found");
  }

  // Isolation: Filter by both department name and district string
  const complaints = await Complaint.find({
    department: department.name,
    district: department.district,
  }).sort({ createdAt: -1 });

  res.status(200).json(complaints);
});

module.exports = {
  getComplaints,
  getComplaintsByDistrict,
  getDistrictDepartmentComplaints,
  getComplaint,
  createComplaint,
  updateComplaint,
  deleteComplaint,
};
