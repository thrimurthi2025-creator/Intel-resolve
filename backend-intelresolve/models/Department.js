const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const departmentSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please add a department name"],
    },
    email: {
      type: String,
      required: [true, "Please add a contact email"],
    },
    logo: {
      type: String,
      default: "",
    },
    // Adding createdBy just in case we need to track who added it
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    district: {
      type: String,
    },
    contactNumber: {
      type: String,
    },
    location: {
      address: String,
      latitude: Number,
      longitude: Number,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Department", departmentSchema);
