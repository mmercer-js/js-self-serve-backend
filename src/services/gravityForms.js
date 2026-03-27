const axios = require("axios");
const config = require("../config");

const gf = axios.create({
  baseURL: config.gravityForms.baseUrl,
  auth: {
    username: config.gravityForms.consumerKey,
    password: config.gravityForms.consumerSecret,
  },
});

/**
 * Gravity Forms entries are linked to WooCommerce orders via the
 * "created_by_order" meta or the entry's source_url / custom meta.
 *
 * The exact field IDs will need to be mapped once we inspect the
 * actual form in the Self-Service Test environment.
 */

// TODO: replace with actual form ID from the self-serve site
const SELF_SERVE_FORM_ID = process.env.GF_FORM_ID || "1";

// TODO: map these field IDs after inspecting the live Gravity Form
const FIELD_MAP = {
  campaignName: "1",
  startDate: "2",
  impressions: "3",
  targeting: "4",
  clickUrl: "5",
  creativeFile: "6",
};

async function getEntryByOrderId(orderId) {
  // Search entries with a filter for the WooCommerce order ID
  const { data } = await gf.get(`/forms/${SELF_SERVE_FORM_ID}/entries`, {
    params: {
      "search": JSON.stringify({
        field_filters: [
          { key: "created_by", value: String(orderId), operator: "is" },
        ],
      }),
    },
  });

  const entry = data.entries?.[0];
  if (!entry) {
    console.warn(`No Gravity Forms entry found for order #${orderId}`);
    return null;
  }

  return {
    entryId: entry.id,
    campaignName: entry[FIELD_MAP.campaignName],
    startDate: entry[FIELD_MAP.startDate],
    impressions: entry[FIELD_MAP.impressions],
    targeting: entry[FIELD_MAP.targeting],
    clickUrl: entry[FIELD_MAP.clickUrl],
    creativeFile: entry[FIELD_MAP.creativeFile],
  };
}

module.exports = { getEntryByOrderId };
