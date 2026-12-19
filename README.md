# CryptoKing

The first website I ever built. I started it in August 2018 to teach myself web development and wrote it completely by hand, before AI could write code for you. I came back in 2024 to update it and put it online.

Play it at [cryptoking.fyi](https://cryptoking.fyi).

It is a crypto trading game. Everyone starts with $1,000 of fake money, buys and sells the top 100 coins at real prices, and tries to climb the leaderboard.

![The list of coins with two favorites](docs/currencies.png)

![A wallet holding dollars, Bitcoin, Ethereum and Solana](docs/wallet.png)

## What it does

- Shows prices for the top 100 coins from CoinMarketCap
- Lets players sign up, log in and save favorites while they browse
- Buys and sells coins from one or more wallets
- Ranks every wallet by what it is worth right now

## How it is built

It uses the MEAN stack, which is MongoDB, Express, Angular and Node. The frontend is a static Angular site. The backend runs as a normal server on your computer. Online, Cloudflare serves the site, the backend is an AWS Lambda function, and the database is a free MongoDB Atlas cluster.

| Folder | What is in it |
| --- | --- |
| `frontend/` | The Angular app |
| `backend/` | The Express API, with accounts, wallets, trades and the leaderboard |

## Run it yourself

You need Node 20 or later, MongoDB running on your computer, and a free [CoinMarketCap API key](https://coinmarketcap.com/api/).

```sh
cd backend
npm install
cp nodemon.example.json nodemon.json   # then add your own keys
npm run dev
```

In a second terminal, run

```sh
cd frontend
npm install
npm start
```

Then open http://localhost:4200.

## Looking back

This is my first code, and it shows. In 2026 I cleaned it up for my portfolio, with AI helping. I removed files that should never have been committed, fixed some bugs, and made sure players can only touch their own wallets. The design is the original.
