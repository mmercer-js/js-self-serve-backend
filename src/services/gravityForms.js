const axios = require("axios");
const config = require("../config");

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
 * The "Gravity Forms Product Add-Ons for WooCommerce" plugin writes back the
 * WooCommerce order ID to the GF entry meta table under the key
 * "woocommerce_order_number". We can search all entries across all forms
 * using that meta key, which is more reliable than searching by order item
 * meta on the WooCommerce side.
 *
 * Reference: wp_6_gf_entry_meta.meta_key = "woocommerce_order_number"
 */
const SELF_SERVE_FORM_IDS = [2, 3, 5, 8, 9, 10, 11];

async function getEntryByOrderId(orderId) {
  for (const formId of SELF_SERVE_FORM_IDS) {
    const { data } = await gf.get(`/forms/${formId}/entries`, {
      params: {
        search: JSON.stringify({
          field_filters: [
            { key: "woocommerce_order_number", value: String(orderId), operator: "is" },
          ],
        }),
      },
    });

    const entry = data.entries?.[0];
    if (entry) {
      return { formId, entry };
    }
  }

  console.warn(`No GF entry found for order #${orderId}`);
  return null;
}

module.exports = { getEntryByOrderId };
