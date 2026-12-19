const Coin = require("../models/coin");
const Wallet = require("../models/wallet");
const User = require("../models/user");
const Currencies = require("./helpers/currencies");
const WalletHelper = require("./helpers/wallet");

function findUserByWallet(walletOwner, users) {
  var user = users.find(user => {
    return walletOwner == user._id;
  });
  if (user) {
    return user.userName;
  }
  return undefined;
}

exports.getLeaderBoard = async (req, res, next) => {
  try {
    const [users, wallets, coins, currencies] = await Promise.all([
      User.find(),
      Wallet.find(),
      Coin.find(),
      new Promise(resolve => Currencies.getCurrencies(resolve))
    ]);
    const leaderBoard = wallets.map(wallet => {
      const walletCoins = coins.filter(coin => coin.wallet == wallet._id);
      return {
        userName: findUserByWallet(wallet.owner, users),
        walletWorth: WalletHelper.getWalletValue(wallet.dollars, walletCoins, currencies)
      };
    });
    leaderBoard.sort((wallet1, wallet2) => wallet2.walletWorth - wallet1.walletWorth);
    leaderBoard.forEach((wallet, index) => {
      wallet.rank = index + 1;
    });
    res.status(200).json({ leaderBoard: leaderBoard });
  } catch (error) {
    next(error);
  }
};
