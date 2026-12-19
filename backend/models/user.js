const mongoose = require("mongoose");

const userSchema = mongoose.Schema({
  email: { type: String, required: true, unique: true },
  userName: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  curWallet: {type: String, ref: "Wallet"}
});

module.exports = mongoose.model("User", userSchema);
