const { Router } = require("express");
const crypto = require("crypto");
const config = require("../config");
const gravityForms = require("../services/gravityForms");
const hubspot = require("../services/hubspot");

const router = Router();

function verifyWooSignature(req, res, next) {
  const secret = config.woo.webhookSecret;
  if (!secret) return next(); // skip in dev if no secret configured

  const signature = req.headers["x-wc-webhook-signature"];
  if (!signature) return res.status(401).json({ error: "Missing signature" });

  const hash = crypto
    .createHmac("sha256", secret)
    .update(JSON.stringify(req.body))
    .digest("base64");

  if (hash !== signature) {
    return res.status(401).json({ error: "Invalid signature" });
  }
  next();
}

router.post("/woo/order-created", verifyWooSignature, async (req, res) => {
  try {
    const order = req.body;
    console.log(`Received order #${order.id}`);

    // 1. Look up the Gravity Forms entry linked to this order
    const gfEntry = await gravityForms.getEntryByOrderId(order.id);

    // 2. Find or create contact in HubSpot
    const contact = await hubspot.findOrCreateContact({
      email: order.billing?.email,
      firstName: order.billing?.first_name,
      lastName: order.billing?.last_name,
      company: order.billing?.company,
      phone: order.billing?.phone,
    });

    // 3. Create a deal in HubSpot with campaign details from GF
    const deal = await hubspot.createDeal({
      orderId: order.id,
      contactId: contact.id,
      total: order.total,
      campaignFields: gfEntry,
    });

    console.log(`Created HubSpot deal ${deal.id} for order #${order.id}`);
    res.json({ ok: true, dealId: deal.id });
  } catch (err) {
    console.error("Webhook error:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
