require("dotenv").config();

module.exports = {
  port: process.env.PORT || 3000,

  hubspot: {
    accessToken: process.env.HUBSPOT_ACCESS_TOKEN,
    portalId: process.env.HUBSPOT_PORTAL_ID,
  },

  woo: {
    baseUrl: process.env.WOO_BASE_URL,
    consumerKey: process.env.WOO_CONSUMER_KEY,
    consumerSecret: process.env.WOO_CONSUMER_SECRET,
    webhookSecret: process.env.WOO_WEBHOOK_SECRET,
  },

  gravityForms: {
    baseUrl: process.env.GF_BASE_URL,
    consumerKey: process.env.GF_CONSUMER_KEY,
    consumerSecret: process.env.GF_CONSUMER_SECRET,
  },
};
