/**
 * Maps Gravity Forms field IDs → HubSpot deal property names, per form.
 *
 * Each entry is: gfFieldId: { hs: 'hubspot_property_name', type: 'text'|'number'|'date'|'checkbox'|'file' }
 *
 * type meanings:
 *   text     — pass through as string
 *   number   — parse as float
 *   date     — convert GF "YYYY-MM-DD" → HubSpot midnight-UTC epoch (ms)
 *   checkbox — join selected sub-input labels into a comma-separated string
 *   file     — URL string; deferred (file uploads not pushed to HS in MVP)
 *
 * Fields NOT mapped here (handled elsewhere):
 *   - Field 20 (advertiser name): used for advertiser object lookup, not a deal property
 *   - Field 24 (email): used for contact lookup/creation
 *   - Field 21 (address sub-inputs): used for contact/advertiser, not a deal property
 *   - Field 36 (product/price): deal amount is taken from WooCommerce order.total
 *   - section/total field types: ignored
 */

const FORM_MAPS = {
  // Form 2: Website Services
  2: {
    26: { hs: "campaign_name__master_", type: "text" },
    36: { hs: "new_or_existing_website", type: "text" },     // "Do you have a website already..."
    23: { hs: "current_website_url", type: "text" },
    40: { hs: "website_package_number_of_pages", type: "text" },
    43: { hs: "website_hosting_responsibility", type: "text" },
  },

  // Form 3: Programmatic Display Advertising - Basic
  3: {
    26: { hs: "campaign_name__master_", type: "text" },
    27: { hs: "display_start_date", type: "date" },
    35: { hs: "display_monthly_impressions_sold", type: "number" },
    30: { hs: "display_geo_targeting", type: "text" },
    41: { hs: "display_destination_url", type: "text" },
    38: { hs: "display_ad_creative_url", type: "text" },
    33: { hs: "display_ad_creative_file", type: "file" },
    39: { hs: "programmatic_display_campaign_planning_tool", type: "file" },
    40: { hs: "additional_notes_about_display_campaign", type: "text" },
  },

  // Form 5: Streaming TV and Programmatic Video
  5: {
    26: { hs: "campaign_name__master_", type: "text" },
    27: { hs: "programmatic_video_start_date", type: "date" },
    37: { hs: "programmatic_video_package", type: "text" },
    35: { hs: "programmatic_video_monthly_impressions_sold", type: "number" },
    39: { hs: "recommended_programmatic_video_tactics", type: "checkbox" },
    42: { hs: "programmatic_video_niche_audience_info", type: "checkbox" },
    40: { hs: "programmatic_video_demographic_info", type: "checkbox" },
    47: { hs: "programmatic_video_destination_url", type: "text" },
    30: { hs: "programmatic_video_geo_targeting", type: "text" },
    33: { hs: "programmatic_video_campaign_creatives_file", type: "file" },
    43: { hs: "programmatic_video_creative_url", type: "text" },
    44: { hs: "programmatic_video_campaign_planning_tool_upload", type: "file" },
    46: { hs: "additional_information_for_programmatic_video_camp", type: "text" },
  },

  // Form 8: Paid Social Advertising
  8: {
    26: { hs: "campaign_name__master_", type: "text" },
    27: { hs: "paid_social_start_date", type: "date" },
    39: { hs: "paid_social_campaign_goal", type: "text" },
    40: { hs: "awareness_package_purchased", type: "text" },
    41: { hs: "traffic_package_purchased", type: "text" },
    56: { hs: "meta_business_page_url", type: "text" },
    45: { hs: "paid_social_facebook_administrator_name", type: "text" },
    46: { hs: "meta_business_page_administrator_email", type: "text" },
    48: { hs: "paid_social_campaign_geography", type: "text" },
    60: { hs: "paid_social_campaign_destination_url", type: "text" },
    50: { hs: "paid_social_ad_copy", type: "text" },
    52: { hs: "paid_social_short_headline", type: "text" },
    51: { hs: "paid_social_short_description", type: "text" },
    53: { hs: "paid_social_audience_interests_behaviors", type: "text" },
    54: { hs: "audience_age_range", type: "text" },
    55: { hs: "audience_gender_target", type: "text" },
    33: { hs: "artwork", type: "file" },
    57: { hs: "paid_social_campaign_plan_file", type: "file" },
    59: { hs: "additional_information_for_paid_social_campaign", type: "text" },
  },

  // Form 9: Programmatic Video
  9: {
    26: { hs: "campaign_name__master_", type: "text" },
    27: { hs: "programmatic_video_start_date", type: "date" },
    37: { hs: "programmatic_video_package", type: "text" },
    35: { hs: "programmatic_video_monthly_impressions_sold", type: "number" },
    39: { hs: "recommended_programmatic_video_tactics", type: "checkbox" },
    43: { hs: "programmatic_video_demographic_info", type: "checkbox" },
    45: { hs: "programmatic_video_destination_url", type: "text" },
    30: { hs: "programmatic_video_geo_targeting", type: "text" },
    33: { hs: "programmatic_video_campaign_creatives_file", type: "file" },
    44: { hs: "programmatic_video_creative_url", type: "text" },
    47: { hs: "programmatic_video_campaign_planning_tool_upload", type: "file" },
    48: { hs: "additional_information_for_programmatic_video_camp", type: "text" },
  },

  // Form 10: Streaming Audio
  10: {
    26: { hs: "campaign_name__master_", type: "text" },
    27: { hs: "streaming_audio_start_date", type: "date" },
    35: { hs: "streaming_audio_monthly_impressions_sold", type: "number" },
    51: { hs: "streaming_audio_audience_age", type: "checkbox" },
    52: { hs: "streaming_audio_audience_gender", type: "checkbox" },
    53: { hs: "streaming_audio_music_genre", type: "checkbox" },
    54: { hs: "streaming_audio_audience_interests_hobbies", type: "checkbox" },
    30: { hs: "streaming_audio_geo_targeting", type: "text" },
    33: { hs: "streaming_audio_campaign_creatives_file", type: "file" },
    49: { hs: "streaming_audio_campaign_creatives_url", type: "text" },
    44: { hs: "additional_information_for_streaming_audio_campaig", type: "text" },
  },

  // Form 11: Programmatic Display Advertising - Political/Events
  11: {
    26: { hs: "campaign_name__master_", type: "text" },
    27: { hs: "display_start_date", type: "date" },
    42: { hs: "display_end_date", type: "date" },
    35: { hs: "display_total_impressions_sold", type: "number" },
    30: { hs: "display_geo_targeting", type: "text" },
    41: { hs: "display_destination_url", type: "text" },
    38: { hs: "display_ad_creative_url", type: "text" },
    33: { hs: "display_ad_creative_file", type: "file" },
    39: { hs: "programmatic_display_campaign_planning_tool", type: "file" },
    40: { hs: "additional_notes_about_display_campaign", type: "text" },
    // Political flag is set via formId, not a GF field — see mapEntryToHubSpotProperties()
  },
};

/** Convert a GF date string ("YYYY-MM-DD") to HubSpot midnight-UTC epoch (ms). */
function gfDateToEpoch(dateStr) {
  if (!dateStr) return null;
  const ms = Date.parse(`${dateStr}T00:00:00.000Z`);
  return isNaN(ms) ? null : ms;
}

/**
 * Collect all selected checkbox sub-input labels from a GF entry for a given field ID.
 * GF stores each sub-input as entry["fieldId.subIndex"] = "Label" when selected, "" when not.
 */
function collectCheckboxValues(entry, fieldId) {
  const selected = [];
  for (const [key, val] of Object.entries(entry)) {
    if (key.startsWith(`${fieldId}.`) && val) {
      selected.push(val);
    }
  }
  return selected.join(", ");
}

/**
 * Map a raw GF entry object to a HubSpot deal properties object.
 *
 * @param {number|string} formId - The GF form ID
 * @param {object} entry - Raw entry from the GF REST API
 * @returns {object} HubSpot deal properties
 */
function mapEntryToHubSpotProperties(formId, entry) {
  const map = FORM_MAPS[String(formId)];
  if (!map) throw new Error(`No field map defined for GF form ${formId}`);

  const props = {};

  for (const [fieldId, { hs, type }] of Object.entries(map)) {
    const raw = entry[fieldId];

    if (type === "file") {
      // File uploads deferred in MVP — skip
      continue;
    }

    if (type === "checkbox") {
      const val = collectCheckboxValues(entry, fieldId);
      if (val) props[hs] = val;
      continue;
    }

    if (raw == null || raw === "") continue;

    if (type === "date") {
      const epoch = gfDateToEpoch(raw);
      if (epoch !== null) props[hs] = epoch;
    } else if (type === "number") {
      const num = parseFloat(raw);
      if (!isNaN(num)) props[hs] = num;
    } else {
      props[hs] = String(raw);
    }
  }

  // Form 11 is always a political/event campaign
  if (String(formId) === "11") {
    props["is_a_political_campaign"] = "true";
  }

  return props;
}

module.exports = { mapEntryToHubSpotProperties };
