const hubspot = require("@hubspot/api-client");
const config = require("../config");

const client = new hubspot.Client({ accessToken: config.hubspot.accessToken });

async function findOrCreateContact({ email, firstName, lastName, company, phone }) {
  // Search for existing contact by email
  const searchRes = await client.crm.contacts.searchApi.doSearch({
    filterGroups: [
      {
        filters: [
          { propertyName: "email", operator: "EQ", value: email },
        ],
      },
    ],
    properties: ["email", "firstname", "lastname"],
    limit: 1,
  });

  if (searchRes.total > 0) {
    return searchRes.results[0];
  }

  // Create new contact
  return client.crm.contacts.basicApi.create({
    properties: {
      email,
      firstname: firstName,
      lastname: lastName,
      company,
      phone,
    },
  });
}

async function createDeal({ orderId, contactId, total, campaignProperties }) {
  const properties = {
    dealname: campaignProperties?.campaign_name__master_ || `Self-Serve Order #${orderId}`,
    amount: total,
    pipeline: "1084564201",  // Internal Sales pipeline
    dealstage: "1699613409", // Self Service Campaign Won
    // woo_order_id: String(orderId), // TODO: create this custom property in HubSpot first
    ...campaignProperties,
  };

  const deal = await client.crm.deals.basicApi.create({ properties });

  // Associate deal → contact (USER_DEFINED assoc ID 45 per project spec)
  await client.crm.deals.associationsApi.create(deal.id, "contacts", contactId, [
    { associationCategory: "USER_DEFINED", associationTypeId: 45 },
  ]);

  return deal;
}

module.exports = { findOrCreateContact, createDeal };
