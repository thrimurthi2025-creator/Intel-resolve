const axios = require("axios");
async function test() {
  try {
    const res = await axios.post("http://localhost:5000/api/auth/login", {
      email: "admin@intelresolve.gov.in",
      password: "admin_secure_pass",
    });
    console.log("SUCCESS:", res.data);
  } catch (err) {
    console.log("ERROR:", err.response?.status, err.response?.data);
  }
}
test();
