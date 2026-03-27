const express = require("express");
const morgan = require("morgan");
const config = require("./config");
const webhookRoutes = require("./routes/webhooks");

const app = express();

app.use(morgan("dev"));
app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.use("/webhooks", webhookRoutes);

app.listen(config.port, () => {
  console.log(`Self-serve backend listening on :${config.port}`);
});
