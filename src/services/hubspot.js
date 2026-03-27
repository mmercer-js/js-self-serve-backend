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

async function createDeal({ orderId, contactId, total, campaignFields }) {
  const properties = {
    dealname: campaignFields?.campaignName || `Self-Serve Order #${orderId}`,
    amount: total,
    pipeline: "default", // TODO: map to correct pipeline
    dealstage: "appointmentscheduled", // TODO: map to correct stage
    woo_order_id: String(orderId),
  };

  // Map any campaign-specific fields from Gravity Forms
  if (campaignFields) {
    if (campaignFields.startDate) properties.campaign_start_date = campaignFields.startDate;
    if (campaignFields.impressions) properties.campaign_impressions = campaignFields.impressions;
    if (campaignFields.targeting) properties.campaign_targeting = campaignFields.targeting;
    if (campaignFields.clickUrl) properties.campaign_click_url = campaignFields.clickUrl;
  }

  const deal = await client.crm.deals.basicApi.create({ properties });

  // Associate deal with contact
  await client.crm.deals.associationsApi.create(deal.id, "contacts", contactId, [
    { associationCategory: "HUBSPOT_DEFINED", associationTypeId: 3 },
  ]);

  return deal;
}

module.exports = { findOrCreateContact, createDeal };
