require("dotenv").config();
const hubspot = require("@hubspot/api-client");

const client = new hubspot.Client({ accessToken: process.env.HUBSPOT_ACCESS_TOKEN });

const PROPERTIES = [
  {
    name: "woo_order_id",
    label: "WooCommerce Order ID",
    type: "string",
    fieldType: "text",
    groupName: "dealinformation",
    description: "The WooCommerce order ID that generated this deal",
  },
];

async function main() {
  for (const prop of PROPERTIES) {
    try {
      await client.crm.properties.coreApi.create("deals", prop);
      console.log(`Created: ${prop.name}`);
    } catch (err) {
      if (err.code === 409) {
        console.log(`Already exists: ${prop.name}`);
      } else {
        console.error(`Failed to create ${prop.name}:`, err.message);
      }
    }
  }
}

main();
