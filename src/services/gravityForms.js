const axios = require("axios");
const config = require("../config");
const { getGfEntryIdForOrder } = require("./woocommerce");

const gf = axios.create({
  baseURL: config.gravityForms.baseUrl,
  auth: {
    username: config.gravityForms.wpUsername,
    password: config.gravityForms.wpAppPassword,
  },
});

/**
 * Find the GF entry linked to a WooCommerce order.
 *
 * Uses the WooCommerce REST API to get the GF entry ID from the order item
 * meta key "_gravity_forms_history", then fetches the entry directly by ID.
 * The entry object includes a form_id field which tells us which form it
 * came from — needed for field mapping.
 */
async function getEntryByOrderId(orderId) {
  const entryId = await getGfEntryIdForOrder(orderId);

  if (!entryId) {
    console.warn(`No GF entry ID found in WooCommerce order #${orderId}`);
    return null;
  }

  const { data: entry } = await gf.get(`/entries/${entryId}`);

  if (!entry || !entry.form_id) {
    console.warn(`GF entry ${entryId} not found or missing form_id`);
    return null;
  }

  return { formId: entry.form_id, entry };
}

module.exports = { getEntryByOrderId };
