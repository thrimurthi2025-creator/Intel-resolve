const { loginUser } = require("./controllers/authController");
const req = { body: { email: "test@test.com", password: "password" } };
const res = {
  status: function (s) {
    this.statusCode = s;
    return this;
  },
  json: function (j) {
    console.log("JSON:", j);
  },
  send: function (s) {
    console.log("SEND:", s);
  },
};
loginUser(req, res, (err) => {
  console.log("NEXT CALLED WITH:", err?.message);
});
