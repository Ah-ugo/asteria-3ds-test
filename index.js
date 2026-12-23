require("dotenv").config();

const express = require("express");
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3000;
const ASTERIA_BASE_URL =
  process.env.ASTERIA_BASE_URL || "https://api-dev.asteriatechnology.io";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[char]);
}

app.get("/", (_req, res) => {
  res.send(`
    <h2>Asteria International Cards - 3DS Test Server</h2>
    <p>Server is running.</p>
    <p>Callback URL: /payment/callback</p>
  `);
});

// Receives the customer's return from the 3DS redirect.
// A browser return alone does not prove that payment succeeded.
app.all("/payment/callback", (req, res) => {
  const callbackData = { ...req.query, ...req.body };
  const txnRef = callbackData.txnRef || callbackData.txnref;

  console.log("3DS callback received:", {
    method: req.method,
    txnRef: txnRef || "not provided",
    // Avoid logging all callback fields because they may contain sensitive data.
  });

  res.send(`
    <!doctype html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>3DS Return</title>
      </head>
      <body style="font-family:Arial,sans-serif;max-width:650px;margin:60px auto;padding:20px">
        <h2>Authentication return received</h2>
        <p>The browser reached your callback URL. This does not confirm payment success.</p>
        <p>Transaction reference: ${escapeHtml(txnRef || "Not included in callback")}</p>
        ${
          txnRef
            ? `<p><a href="/api/status/${encodeURIComponent(txnRef)}">Check transaction status</a></p>`
            : "<p>Use the original txnRef to check the Status API.</p>"
        }
      </body>
    </html>
  `);
});

app.get("/api/status/:txnRef", async (req, res) => {
  if (!process.env.ASTERIA_TOKEN) {
    return res.status(500).json({ message: "ASTERIA_TOKEN is not configured." });
  }

  try {
    const response = await fetch(
      `${ASTERIA_BASE_URL}/collections/intl-card/status/${encodeURIComponent(req.params.txnRef)}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.ASTERIA_TOKEN}`,
          Accept: "application/json",
        },
      }
    );

    const body = await response.json();
    return res.status(response.status).json(body);
  } catch (error) {
    console.error("Status request failed:", error.message);
    return res.status(502).json({ message: "Unable to retrieve transaction status." });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`3DS callback: http://localhost:${PORT}/payment/callback`);
});
