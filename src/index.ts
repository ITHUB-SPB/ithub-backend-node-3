import express from "express";
import * as z from "zod";
import { ru } from "zod/locales";
import path from "node:path";
import logger from "./middleware/logging.js";
import errorHandler from "./middleware/error-handling.js";
import { productsRouter } from "./routes/products.js";
import { formatError } from "./middleware/format-result.js";

z.config(ru());

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/static", express.static(path.resolve("assets")));

app.use(logger);

app.use("/api/products", productsRouter);

app.use((_request, response) => {
  formatError(response, "Not Found", "404");
});
app.use(errorHandler);

app.listen(3000, () => {
  console.log("Server started on http://localhost:3000");
});