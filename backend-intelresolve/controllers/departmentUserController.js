const asyncHandler = require("express-async-handler");
const Complaint = require("../models/Complaint");
const User = require("../models/User");
const { decrypt } = require("../utils/encryption");

// @desc    Get complaints by district
// @route   GET /api/department/complaints/:district
// @access  Private (Department role)
const getDistrictComplaints = asyncHandler(async (req, res) => {
  const { district } = req.params;
  const user = await User.findById(req.user.id);

  if (!user) {
    res.status(401);
    throw new Error("User not found");
  }

  const districtName = district || "Kasaragod";
  // Robust matching for Kasargod/Kasaragod
  const districtRegex =
    districtName.toLowerCase().includes("kasargod") ||
    districtName.toLowerCase().includes("kasaragod")
      ? "Kasaragod|Kasargod"
      : districtName;

  // Securely filter only complaints aimed at this specific department user
  // We use user.department or user.name as a fallback since the account name reflects the department name
  const departmentName = user.department || user.name;

  const query = {
    department: new RegExp(`^${departmentName}$`, "i"),
  };

  // Filter by normalized district with fallback for legacy null values
  query.$or = [
    { district: new RegExp(`^(${districtRegex})$`, "i") },
    { district: { $exists: false } },
    { district: null },
  ];

  const complaints = await Complaint.find(query).sort({ createdAt: -1 });
  res.status(200).json(complaints);
});

// @desc    Verify password and decrypt complaint details
// @route   POST /api/department/complaint/decrypt/:id
// @access  Private (Department role)
const decryptComplaint = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { password } = req.body;

  if (!password) {
    res.status(400);
    throw new Error("Password is required for secure viewing");
  }

  const user = await User.findById(req.user.id);
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid password");
  }

  const complaint = await Complaint.findById(id);
  if (!complaint) {
    res.status(404);
    throw new Error("Complaint not found");
  }

  try {
    let description_decrypted = "";
    if (complaint.description_encrypted) {
      description_decrypted = decrypt(complaint.description_encrypted);
    } else {
      description_decrypted =
        complaint.description || "No description provided.";
    }

    // Logic to audit log when complaint is opened securely
    console.log(
      `AUDIT: User ${user.email} (Role: ${user.role}) opened complaint ${complaint.complaintId} securely at ${new Date().toISOString()}`,
    );

    res.status(200).json({
      ...complaint.toObject(),
      description_decrypted,
    });
  } catch (error) {
    res.status(500);
    throw new Error("Failed to decrypt complaint data");
  }
});

module.exports = {
  getDistrictComplaints,
  decryptComplaint,
};
