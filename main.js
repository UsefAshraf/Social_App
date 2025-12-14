import dotenv from "dotenv";
dotenv.config({
    path:"./.env"
})
import express from "express";
import { Database_connect } from "./src/DB/connection.js";
import cors from 'cors'
import authcontroller from "./src/Modules/Auth/auth.controller.js";
import userController from "./src/Modules/User/user.controller.js";

const whitelist = ['http://localhost:4200','http://localhost:5173','http://localhost:3000',"null"]
// const corsOptions = {
//   origin: function (origin, callback) {
//     if (whitelist.indexOf(origin) !== -1) {
//       callback(null, true)
//     } else {
//       callback(new Error('Not allowed by CORS'))
//     }
//   }
// }
const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) {
      // Allow Postman, Insomnia, backend-to-backend requests
      return callback(null, true);
    }
    if (whitelist.includes(origin)) {
      return callback(null, true);
    }
    callback(new Error('Not allowed by CORS'));
  }
}

async function startServer() {
  const app = express();
  app.use('/Users',express.static('Users'));
  app.use(cors(corsOptions));
  app.use(express.json());
  app.use("/auth", authcontroller);
  app.use("/user", userController);
//   app.use("/user", usercontroller);
//   app.use("/post", postcontroller);

  const PORT = process.env.PORT || 3000;

  await Database_connect();

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

startServer();
