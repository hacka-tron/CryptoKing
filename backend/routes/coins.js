const express = require("express");

const CoinController = require("../controllers/coins");

const checkAuth = require("../middleware/check-auth");

const router = express.Router();

router.post("/buy", checkAuth, CoinController.buyCoin);

router.put("/sell", checkAuth, CoinController.sellCoin)

module.exports = router;
