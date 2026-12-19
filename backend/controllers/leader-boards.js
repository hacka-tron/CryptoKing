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
exports.getLeaderBoard = (req, res, next) => {
  User.find().then(users => {
    Wallet.find().then(wallets => {
      Coin.find().then(coins => {
        Currencies.getCurrencies(currencies => {
          var walletInfo = [];
          const leaderBoard = [];
          for (const wallet of wallets) {
            const walletCoins = coins.filter(coin => coin.wallet == wallet._id);
            walletInfo.push([
              wallet.owner,
              WalletHelper.getWalletValue(wallet.dollars, walletCoins, currencies)
            ]);
          }
          for (const wallet of walletInfo) {
            leaderBoard.push({
              userName: findUserByWallet(wallet[0], users),
              walletWorth: wallet[1]
            });
          }
          leaderBoard.sort((wallet1, wallet2) =>{return wallet2.walletWorth-wallet1.walletWorth})
          for (var i =0; i<leaderBoard.length;i++){
            leaderBoard[i]["rank"] = i+1
          }
          if (leaderBoard) {
            res.status(200).json({ leaderBoard: leaderBoard });
          } else {
            res.status(404).json({ message: "Leaderboard Not Created!" });
          }
        });
      });
    });
  });
};
