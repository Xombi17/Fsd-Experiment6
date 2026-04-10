import express from "express";
import axios from "axios";

const app = express();
const port = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.set("view engine", "ejs");

app.get("/", (_req, res) => {
  res.render("index", { data: null, error: null, symbol: "" });
});

app.post("/get-price", async (req, res) => {
  const symbol = (req.body.symbol || "").trim().toUpperCase();

  if (!symbol) {
    return res.status(400).render("index", {
      data: null,
      error: "Please enter a trading symbol, e.g. BTC-USD.",
      symbol: "",
    });
  }

  try {
    const response = await axios.get(
      `https://api.blockchain.com/v3/exchange/tickers/${encodeURIComponent(symbol)}`
    );

    return res.render("index", {
      data: response.data,
      error: null,
      symbol,
    });
  } catch (error) {
    const statusCode = error.response?.status;
    const message =
      statusCode === 404
        ? "Symbol not found. Try BTC-USD, ETH-USD, or DOGE-USD."
        : "Unable to fetch price right now. Please try again.";

    return res.status(statusCode || 500).render("index", {
      data: null,
      error: message,
      symbol,
    });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
