const User = require("../models/user");
const Wallet = require("../models/wallet");
const Coin = require("../models/coin");

//Every new wallet starts with the same amount, so the leaderboard stays fair
const STARTING_DOLLARS = 1000;

const WalletHelper = require("./helpers/wallet");

//Gets a list of all wallets in database that belong to the current user
exports.getWallets = (req, res, next) => {
  Wallet.find({ owner: req.userData.userId }).then(wallets => {
    let walletIds = wallets.map(wallet => wallet._id);
    Coin.find({ wallet: walletIds }).then(coins => {
      const walletArray = WalletHelper.createWalletArray(wallets, coins);
      res.status(200).json({
        message: "Wallets fetched successfully",
        walletArray: walletArray
      });
    });
  });
};

exports.getActiveWallet = (req, res, next) => {
  User.findById(req.userData.userId).then(user => {
    Wallet.findById(user.curWallet)
      .then(wallet => {
        res.status(200).json({
          message: "Wallet Found!",
          wallet: wallet
        });
      })
      .catch(err => {
        return res.status(401).json({
          message: "Couldn't Find Wallet"
        });
      });
  });
};

exports.getCurDollars = (req, res, next) => {
  User.findById(req.userData.userId).then(user => {
    Wallet.findById(user.curWallet)
      .then(wallet => {
        res.status(200).json({
          message: "Dollars Found!",
          dollars: wallet.dollars
        });
      })
      .catch(err => {
        return res.status(401).json({
          message: "Couldn't Find Dollars"
        });
      });
  });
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

//Adds a new wallet to the database belonging to the current user
exports.createWallet = (req, res, next) => {
  const wallet = new Wallet({
    owner: req.userData.userId,
    name: req.body.name,
    dollars: STARTING_DOLLARS
  });
  wallet
    .save()
    .then(wallet => {
      res.status(201).json({
        message: "Wallet created successfully!",
        wallet: wallet
      });
    })
    .catch(next);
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
  Wallet.updateOne(
    { _id: req.params.id, owner: req.userData.userId },
    { $set: { name: String(req.body.name) } }
  )
    .then(result => {
      res.status(200).json({
        message: "Update success"
      });
    })
    .catch(next);
};
