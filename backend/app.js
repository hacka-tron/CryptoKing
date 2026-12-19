const express = require("express");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");

const coinRoutes = require("./routes/coins");
const userRoutes = require("./routes/users");
const walletRoutes = require("./routes/wallets")
const leaderBoardRoutes = require("./routes/leader-boards");
const cmcRoutes = require("./routes/cmc");

const app = express();

const db_name = process.env.MONGO_DB_NAME

//Online, the server signs in to MongoDB with its AWS role, so there is no database password to keep
const prod_uri = `mongodb+srv://cluster.${process.env.MONGO_CLUSTER_PATH}.mongodb.net/?authSource=%24external&authMechanism=MONGODB-AWS&retryWrites=true&w=majority&appName=${process.env.MONGO_CLUSTER_NAME}`;

const dev_uri = `mongodb://localhost:${process.env.MONGO_LOCAL_PORT}/${db_name}?retryWrites=true`;

//Connects once, and tries again on the next request if that didn't work
let connecting;
const connect = () => {
  if (!connecting) {
    connecting = mongoose
      .connect(process.env.ENV != "dev" ? prod_uri : dev_uri, {
        serverSelectionTimeoutMS: 8000
      })
      .then(() => {
        console.log("Connected to database!");
      })
      .catch(error => {
        connecting = undefined;
        console.error("Connection failed!", error.message);
        throw error;
      });
  }
  return connecting;
};
connect().catch(() => {});

//Set access controls so no errors show up
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization"
  );
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PATCH, PUT, DELETE, OPTIONS"
  );
  next();
});

app.use(bodyParser.json());

//Prices don't need the database, so they still load without it
app.use("/api/cmc", cmcRoutes);

app.use((req, res, next) => {
  connect().then(() => next(), next);
});

app.use("/api/coins", coinRoutes);
app.use("/api/user", userRoutes);
app.use("/api/leaderboards", leaderBoardRoutes);
app.use("/api/wallets", walletRoutes);

//Anything that goes wrong in a controller ends up here
app.use((error, req, res, next) => {
  if (error.name === "CastError" || error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "That request isn't valid!" });
  }
  console.error(error.message);
  res.status(500).json({ message: "Something went wrong!" });
});

module.exports = app;
