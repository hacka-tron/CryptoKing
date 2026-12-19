const Coin = require("../models/coin");
const Wallet = require("../models/wallet");
const Currencies = require("./helpers/currencies");

const getPrice = coinId =>
  new Promise(resolve =>
    Currencies.getCurrencies(currencies =>
      resolve(Currencies.getCoinPrice(coinId, currencies))
    )
  );

const isPositive = value => Number.isFinite(value) && value > 0;

//Adds a new coin to the wallet, and subtracts the dollar value of that coin from the wallet dollars
exports.buyCoin = async (req, res, next) => {
  try {
    const { cost, coinId } = req.body;
    const walletId = String(req.body.walletId);
    const price = await getPrice(coinId);
    if (!isPositive(cost) || !price) {
      return res.status(400).json({ message: "That purchase isn't valid!" });
    }
    //Only matches the user's own wallet, and only when it has enough dollars
    const wallet = await Wallet.findOneAndUpdate(
      { _id: walletId, owner: req.userData.userId, dollars: { $gte: cost } },
      { $inc: { dollars: -cost } },
      { new: true }
    );
    if (!wallet) {
      return res.status(400).json({ message: "Not enough dollars in that wallet!" });
    }
    const coin = await Coin.findOneAndUpdate(
      { id: coinId, wallet: walletId },
      { $inc: { ammount: cost / price } },
      { new: true, upsert: true }
    );
    res.status(201).json({
      message: "Coin bought successfully",
      coin: coin,
      dollars: wallet.dollars
    });
  } catch (error) {
    next(error);
  }
};

//Removes some of a coin from the wallet, and adds its dollar value to the wallet dollars
exports.sellCoin = async (req, res, next) => {
  try {
    const { ammount, coinId } = req.body;
    const walletId = String(req.body.walletId);
    const price = await getPrice(coinId);
    if (!isPositive(ammount) || !price) {
      return res.status(400).json({ message: "That sale isn't valid!" });
    }
    if (!(await Wallet.exists({ _id: walletId, owner: req.userData.userId }))) {
      return res.status(404).json({ message: "Wallet not found!" });
    }
    const coin = await Coin.findOneAndUpdate(
      { id: coinId, wallet: walletId, ammount: { $gte: ammount } },
      { $inc: { ammount: -ammount } },
      { new: true }
    );
    if (!coin) {
      return res.status(400).json({ message: "You don't have that much to sell!" });
    }
    const wallet = await Wallet.findOneAndUpdate(
      { _id: walletId },
      { $inc: { dollars: ammount * price } },
      { new: true }
    );
    res.status(201).json({
      message: "Coin sold successfully",
      coin: coin,
      dollars: wallet.dollars
    });
  } catch (error) {
    next(error);
  }
};
