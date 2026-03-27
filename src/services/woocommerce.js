const axios = require("axios");
const config = require("../config");

// WooCommerce REST API — uses the same WP Application Password auth as GF
const woo = axios.create({
  baseURL: `${config.woo.baseUrl}/wp-json/wc/v3`,
  auth: {
    username: config.gravityForms.wpUsername,
    password: config.gravityForms.wpAppPassword,
  },
});

/**
 * Get the Gravity Forms entry ID linked to a WooCommerce order.
 *
 * The GF Product Add-Ons plugin stores a serialized PHP array in the order
 * item meta under the key "_gravity_forms_history". The array contains
 * "_gravity_form_linked_entry_id" with the GF entry ID as an integer.
 *
 * We extract it with a regex rather than a full PHP deserializer since we
 * only need this one integer value.
 */
async function getGfEntryIdForOrder(orderId) {
  const { data: order } = await woo.get(`/orders/${orderId}`);

  for (const lineItem of order.line_items ?? []) {
    for (const meta of lineItem.meta_data ?? []) {
      if (meta.key === "_gravity_forms_history") {
        const match = String(meta.value).match(/"_gravity_form_linked_entry_id";i:(\d+);/);
        if (match) return parseInt(match[1], 10);
      }
    }
  }

  return null;
}

module.exports = { getGfEntryIdForOrder };
