import mongoose from "mongoose";
import { config } from "./libs/config";
import app from "./app";

mongoose
  .connect(config.mongoUrl, {})
  .then(() => {
    console.log("MongoDB connection succeed");
    const PORT = config.port;
    app.listen(PORT, function () {
      console.info(`The server is running successfully on port: ${PORT}`);
      console.info(`Admin project on http://localhost:${PORT}/admin \n`);
    });
  })
  .catch((err) => console.log("ERROR on connection MongoDB", err));
