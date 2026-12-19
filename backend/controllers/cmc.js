const Currencies = require("./helpers/currencies");

//Gets the current prices of the top 100 coins
exports.getCurrencyList = (req, res, next) => {
    Currencies.getCurrencies(function (currencies) {
        res.status(201).json({
            message: "Currencies Fetched Successfully",
            currencies: currencies
        });
    })
};
