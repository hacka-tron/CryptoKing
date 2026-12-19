const User = require("../models/user");
const Wallet = require("../models/wallet");
const Coin = require("../models/coin");

//Every new wallet starts with the same amount, so the leaderboard stays fair
const STARTING_DOLLARS = 1000;
const MAX_WALLETS = 10;

const WalletHelper = require("./helpers/wallet");

//Gets a list of all wallets in database that belong to the current user
exports.getWallets = async (req, res, next) => {
  try {
    const wallets = await Wallet.find({ owner: req.userData.userId });
    const coins = await Coin.find({ wallet: wallets.map(wallet => wallet._id) });
    res.status(200).json({
      message: "Wallets fetched successfully",
      walletArray: WalletHelper.createWalletArray(wallets, coins)
    });
  } catch (error) {
    next(error);
  }
};

const findActiveWallet = async userId => {
  const user = await User.findById(userId);
  return user && Wallet.findById(user.curWallet);
};

exports.getActiveWallet = async (req, res, next) => {
  try {
    const wallet = await findActiveWallet(req.userData.userId);
    if (!wallet) {
      return res.status(404).json({ message: "Couldn't Find Wallet" });
    }
    res.status(200).json({ message: "Wallet Found!", wallet: wallet });
  } catch (error) {
    next(error);
  }
};

exports.getCurDollars = async (req, res, next) => {
  try {
    const wallet = await findActiveWallet(req.userData.userId);
    if (!wallet) {
      return res.status(404).json({ message: "Couldn't Find Dollars" });
    }
    res.status(200).json({ message: "Dollars Found!", dollars: wallet.dollars });
  } catch (error) {
    next(error);
  }
};

//Gets a specified wallet from the database belonging to the current user
exports.getWallet = (req, res, next) => {
  Wallet.findOne({ _id: req.params.id, owner: req.userData.userId })
    .then(wallet => {
      if (wallet) {
        res.status(200).json(wallet);
      } else {
        res.status(404).json({ message: "Wallet not found!" });
      }
    })
    .catch(next);
};

const isName = name =>
  typeof name === "string" && name.trim() !== "" && name.length <= 30;

//Adds a new wallet to the database belonging to the current user
exports.createWallet = async (req, res, next) => {
  if (!isName(req.body.name)) {
    return res.status(400).json({ message: "Wallet names can be up to 30 characters!" });
  }
  try {
    if ((await Wallet.countDocuments({ owner: req.userData.userId })) >= MAX_WALLETS) {
      return res.status(400).json({ message: "You can have up to " + MAX_WALLETS + " wallets!" });
    }
    const wallet = await new Wallet({
      owner: req.userData.userId,
      name: req.body.name,
      dollars: STARTING_DOLLARS
    }).save();
    res.status(201).json({ message: "Wallet created successfully!", wallet: wallet });
  } catch (error) {
    next(error);
  }
};

//Deletes a wallet and its coins, then makes another of the user's wallets the active one
exports.removeWallet = async (req, res, next) => {
  try {
    const wallets = await Wallet.find({ owner: req.userData.userId });
    const remaining = wallets.filter(wallet => wallet.id != req.params.id);
    if (remaining.length == wallets.length) {
      return res.status(404).json({ message: "Wallet not found!" });
    }
    if (remaining.length == 0) {
      return res.status(400).json({ message: "You can't delete your only wallet!" });
    }
    await Coin.deleteMany({ wallet: req.params.id });
    await Wallet.deleteOne({ _id: req.params.id });
    await User.updateOne(
      { _id: req.userData.userId },
      { $set: { curWallet: remaining[0]._id } }
    );
    res.status(200).json({ message: "Wallet deleted successfully!" });
  } catch (error) {
    next(error);
  }
};

//Update the name of a wallet in the database belonging to the current user
exports.updateName = (req, res, next) => {
  if (!isName(req.body.name)) {
    return res.status(400).json({ message: "Wallet names can be up to 30 characters!" });
  }
  Wallet.updateOne(
    { _id: req.params.id, owner: req.userData.userId },
    { $set: { name: req.body.name } }
  )
    .then(result => {
      res.status(200).json({
        message: "Update success"
      });
    })
    .catch(next);
};
