const User = require("../models/User");

const seedAdmin = async () => {
  try {
    const adminEmail = "admin@intelresolve.gov.in";
    const adminExists = await User.findOne({ email: adminEmail });

    if (adminExists) {
      console.log("Admin account exists. Ensuring administrative role...");
      if (adminExists.role !== "admin") {
        adminExists.role = "admin";
        await adminExists.save();
        console.log("Admin role updated.");
      }
      return;
    }

    console.log("Creating default Admin account...");
    await User.create({
      name: "System Administrator",
      email: adminEmail,
      password: "admin_secure_pass",
      role: "admin",
    });
    console.log("Admin account created successfully.");
  } catch (error) {
    console.error("Admin seeding failed:", error.message);
  }
};

module.exports = seedAdmin;
