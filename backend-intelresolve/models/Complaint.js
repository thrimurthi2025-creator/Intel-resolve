const mongoose = require("mongoose");

const complaintSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    title: {
      type: String,
      required: [true, "Please add a title"],
    },
    description: {
      type: String,
      required: [true, "Please add a description"],
    },
    department: {
      type: String,
      required: [true, "Please specify a department"],
    },
    status: {
      type: String,
      enum: ["pending", "in-progress", "resolved", "rejected"],
      default: "pending",
    },
    complaintId: {
      type: String,
      unique: true,
      sparse: true,
    },
    citizenName: {
      type: String,
    },
    category: {
      type: String,
    },
    district: {
      type: String,
    },
    description_encrypted: {
      type: String,
    },
    location: {
      type: {
        type: String, // 'GPS' or 'Manual'
        enum: ["GPS", "Manual"],
      },
      address: String,
      latitude: Number,
      longitude: Number,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Complaint", complaintSchema);
