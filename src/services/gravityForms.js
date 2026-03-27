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
 * The "Gravity Forms Product Add-Ons for WooCommerce" plugin stores the GF
 * entry ID in the WooCommerce order meta under the key "_gravity_form_data"
 * or similar. The most reliable approach via the REST API is to search all
 * forms for an entry whose source_url contains the order ID, or to use the
 * WooCommerce order meta directly.
 *
 * For now we search all known self-serve form IDs by the order's source URL
 * pattern. Once we confirm the exact link mechanism via phpMyAdmin, this can
 * be tightened.
 *
 * TODO: confirm exact WooCommerce order meta key that holds the GF entry ID.
 */
const SELF_SERVE_FORM_IDS = [2, 3, 5, 8, 9, 10, 11];

async function getEntryByOrderId(orderId) {
  for (const formId of SELF_SERVE_FORM_IDS) {
    const { data } = await gf.get(`/forms/${formId}/entries`, {
      params: {
        search: JSON.stringify({
          field_filters: [
            { key: "created_by", value: String(orderId), operator: "is" },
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
