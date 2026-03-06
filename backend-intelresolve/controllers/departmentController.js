const asyncHandler = require("express-async-handler");
const Department = require("../models/Department");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const crypto = require("crypto");

// @desc    Get departments
// @route   GET /api/departments
// @access  Private (or Public depending on requirement, let's keep it Private (User/Admin))
const getDepartments = asyncHandler(async (req, res) => {
  const departments = await Department.find();
  res.status(200).json(departments);
});

// @desc    Get departments by district
// @route   GET /api/departments/:district
// @access  Private
const getDepartmentsByDistrict = asyncHandler(async (req, res) => {
  const departments = await Department.find({ district: req.params.district });
  res.status(200).json(departments);
});

// @desc    Get single department
// @route   GET /api/departments/single/:id
// @access  Private
const getDepartmentById = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id);
  if (!department) {
    res.status(404);
    throw new Error("Department not found");
  }
  res.status(200).json(department);
});

// @desc    Create new department
// @route   POST /api/departments
// @access  Private/Admin
const createDepartment = asyncHandler(async (req, res) => {
  if (!req.body.name || !req.body.email) {
    res.status(400);
    throw new Error("Please add name and email");
  }

  const standardizedDistrict = (req.body.district || "Common").toUpperCase();

  // Check if department in that specific district already exists
  const deptExists = await Department.findOne({
    name: req.body.name,
    district: standardizedDistrict,
  });
  if (deptExists) {
    res.status(400);
    throw new Error(`Department already exists in ${standardizedDistrict}`);
  }

  // Check if user already exists
  const userExists = await User.findOne({ email: req.body.email });
  if (userExists) {
    res.status(400);
    throw new Error("User with this email already exists");
  }

  // Create department with a default password since security code is removed
  const defaultPassword = "password123";

  const department = await Department.create({
    name: req.body.name,
    email: req.body.email,
    district: standardizedDistrict,
    contactNumber: req.body.contactNumber || "",
    location: req.body.location || {},
    logo: req.file ? req.file.path : "",
    createdBy: req.user.id,
  });

  await User.create({
    name: req.body.name,
    email: req.body.email,
    password: defaultPassword,
    role: "department",
    department: req.body.name,
    departmentId: department._id,
    district: standardizedDistrict,
  });

  try {
    const subject = `DEPARTMENT ACCOUNT CREATED`;
    const message = `
=========================================
OFFICIAL DEPARTMENT ACCESS
=========================================

Your Department account has been created.

District Unit: ${standardizedDistrict}
Access Level: COMMANDER

Account Login:
Email: ${req.body.email}
Default Password: ${defaultPassword}

Please login and update your credentials.
=========================================
`;
    await sendEmail({
      email: req.body.email,
      subject: subject,
      message: message,
    });
  } catch (error) {
    console.error("Email could not be sent:", error);
  }

  res.status(201).json(department);
});

// @desc    Update department
// @route   PUT /api/departments/:id
// @access  Private/Admin
const updateDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id);

  if (!department) {
    res.status(404);
    throw new Error("Department not found");
  }

  // Authorization Check: Allow Admin or the Department itself to update
  const isAuthorized =
    req.user.role === "admin" ||
    req.user.role === "superadmin" ||
    (req.user.role === "department" &&
      req.user.departmentId &&
      req.user.departmentId.toString() === req.params.id);

  if (!isAuthorized) {
    res.status(403);
    throw new Error("Not authorized to update this department profile");
  }

  const updateData = { ...req.body };
  if (updateData.district) {
    updateData.district = updateData.district.toUpperCase();
  }

  // If name or district is changing, check for collision
  if (updateData.name || updateData.district) {
    const checkName = updateData.name || department.name;
    const checkDistrict = updateData.district || department.district;

    const collision = await Department.findOne({
      _id: { $ne: req.params.id },
      name: checkName,
      district: checkDistrict,
    });

    if (collision) {
      res.status(400);
      throw new Error(
        `Another department already exists as ${checkName} in ${checkDistrict}`,
      );
    }
  }

  const updatedDepartment = await Department.findByIdAndUpdate(
    req.params.id,
    updateData,
    { new: true },
  );

  res.status(200).json(updatedDepartment);
});

// @desc    Delete department
// @route   DELETE /api/departments/:id
// @access  Private/Admin
const deleteDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id);

  if (!department) {
    res.status(404);
    throw new Error("Department not found");
  }

  await Department.findByIdAndDelete(req.params.id);

  res.status(200).json({ id: req.params.id });
});

module.exports = {
  getDepartments,
  getDepartmentsByDistrict,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
