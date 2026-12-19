const https = require('https');

const requestOptions = {
  method: 'GET',
  timeout: 5000,
  hostname: 'pro-api.coinmarketcap.com',
  path: '/v1/cryptocurrency/listings/latest?start=1&limit=100&convert=USD',
  headers: {
    'X-CMC_PRO_API_KEY': process.env.CMC_KEY
  }
};

//Prices are kept for a minute so page views don't use up the API's free quota
const CACHE_TIME = 60 * 1000;
let cached = { currencies: [], fetchedAt: 0 };

//Gives the callback an array of coin data, or the last known prices if the API can't be reached
exports.getCurrencies = function (callback) {
  if (Date.now() - cached.fetchedAt < CACHE_TIME) {
    return callback(cached.currencies);
  }
  const request = https.request(requestOptions, (res) => {
    let data = '';

    // A chunk of data has been received.
    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      try {
        const currencies = JSON.parse(data).data;
        if (Array.isArray(currencies)) {
          cached = { currencies: currencies, fetchedAt: Date.now() };
        }
      } catch (error) {
        console.error('Error parsing response:', error);
      }
      callback(cached.currencies);
    });
  }).on("error", (err) => {
    console.error('API call error:', err.message);
    callback(cached.currencies);
  });
  request.on("timeout", () => request.destroy(new Error("timed out")));
  request.end();
}

//Returns the price of a given currency, or undefined if it isn't in the list
exports.getCoinPrice = function (id, currencies) {
  const coinInfo = currencies.find(coin => coin.id === id);
  return coinInfo && coinInfo.quote.USD.price;
}
