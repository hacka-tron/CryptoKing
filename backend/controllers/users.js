const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/user");
const Wallet = require("../models/wallet");

const isText = (value, maxLength) =>
  typeof value === "string" && value.trim() !== "" && value.length <= maxLength;

//Adds a user to the database, with a first wallet to play with
exports.createUser = async (req, res, next) => {
  const { email, userName, password } = req.body;
  if (!isText(email, 254) || !isText(userName, 30) || !isText(password, 72)) {
    return res.status(400).json({ message: "Please fill in every field. User names can be up to 30 characters!" });
  }
  try {
    //Create a hash of the incoming password using bcrypt
    const hash = await bcrypt.hash(password, 10);
    const user = await new User({ email, userName, password: hash }).save();
    const wallet = await new Wallet({
      owner: user._id,
      name: "Default",
      dollars: 1000
    }).save();
    await User.updateOne({ _id: user._id }, { curWallet: wallet._id });
    res.status(201).json({ message: "User Created" });
  } catch (error) {
    //MongoDB's code for a value that has to be unique but isn't
    if (error.code === 11000) {
      return res.status(400).json({ message: "That email or user name is already taken!" });
    }
    next(error);
  }
};

exports.userLogin = (req, res, next) => {
  let fetchedUser;
  User.findOne({ email: String(req.body.email) })
    .then(user => {
      fetchedUser = user;
      return user && bcrypt.compare(req.body.password, user.password);
    })
    .then(result => {
      if (!result) {
        return res.status(401).json({
          message: "The email or password you entered is incorrect!"
        });
      }
      const token = jwt.sign(
        { email: fetchedUser.email, userId: fetchedUser._id },
        process.env.JWT_KEY,
        { expiresIn: "1h" }
      );
      res.status(200).json({
        token: token,
        expiresIn: 3600,
        userName: fetchedUser.userName,
        userId: fetchedUser._id,
        activeWallet: fetchedUser.curWallet
      });
    })
    .catch(err => {
      return res.status(401).json({
        message: "Auth failed!"
      });
    });
};

exports.changeCurWallet = (req, res, next) => {
  const walletId = String(req.body.walletId);
  Wallet.findOne({ _id: walletId, owner: req.userData.userId })
    .then(wallet => {
      if (!wallet) {
        return res.status(404).json({ message: "Wallet not found!" });
      }
      return User.updateOne(
        { _id: req.userData.userId },
        { $set: { curWallet: walletId } }
      ).then(updatedUser => {
        res.status(200).json({
          message: "User curWallet set successfully",
          curWalletId: walletId
        });
      });
    })
    .catch(next);
};
