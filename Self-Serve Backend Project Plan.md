# Self-Serve Backend — Project Plan

## Project Scope

Build a WordPress plugin that bridges the gap between WooCommerce/Gravity Forms
and HubSpot for January Spring's self-serve advertising platform. The existing
first-party WooCommerce-HubSpot plugin cannot see Gravity Forms fields (they
live in GF's own tables, not in WooCommerce), so a custom integration is needed.

### Current Data Flow (What Exists Today)
1. Gravity Forms collects campaign details, embedded in WooCommerce product pages
   via the "Gravity Forms Product Add-Ons for WooCommerce" plugin
2. WooCommerce handles checkout and payment via Stripe
3. GF entries are stored in the WordPress database (wp6_gf_entry, wp6_gf_entry_meta)
   — WooCommerce only holds a pointer back to the GF entry, not the actual field data
4. **Nothing currently gets this data into HubSpot** ← this is the gap

### Reference Architecture
The Lemonbar JS API (server.js, ~4300 lines) does the same job for a different
data source — it submits orders into HubSpot via the CRM API. Tippie shared it
as architectural inspiration. Key patterns to reuse from it:
- HubSpot API auth via bearer token (axios instance with retry interceptor for 429s)
- Contact lookup by email → company reverse lookup via associations
- Deal creation with property mapping
- Association IDs for JS's custom HubSpot objects

### HubSpot Object Model (from Lemonbar server.js)

Custom objects:
- Advertiser: 2-166602770
- Salesperson: 2-172706862

Association IDs:
- contact → deal: 45 (USER_DEFINED)
- contact → company: 39 (USER_DEFINED)
- contact → advertiser: 43 (USER_DEFINED)
- contact → ticket: 53 (USER_DEFINED)
- contact → salesperson: 74 (USER_DEFINED)
- deal → company: 5 (HUBSPOT_DEFINED)
- deal → advertiser: 51 (USER_DEFINED)
- deal → salesperson: 77 (USER_DEFINED)
- company → deal: 6 (HUBSPOT_DEFINED)
- company → ticket: 25 (HUBSPOT_DEFINED)
- company → advertiser: 48 (USER_DEFINED)
- company → salesperson: 92 (USER_DEFINED)
- ticket → company: 26 (HUBSPOT_DEFINED)
- ticket → advertiser: 99 (USER_DEFINED)

Deals go into the **Sales Pipeline** (self-serve stage), NOT the auto-created
e-commerce pipeline (that was an accident from the first-party plugin test).

### HubSpot Deal Properties (~170 campaign-specific fields)
Defined in order-details-fields.json. Grouped by product type:
- **Common**: dealtype, is_a_political_campaign, campaign_name__master_,
  optional_po_number, evergreen flags, responsibility
- **Programmatic Display**: display_start_date, display_end_date,
  display_monthly/total_impressions_sold, display_destination_url,
  display_geo_targeting, display_ad_creative_file/url, conversion zones
- **Programmatic Video**: programmatic_video_start/end_date, impressions,
  creatives, destination URL, package, demographics, geo-targeting
- **Paid Social**: paid_social_start/end_date, campaign plan/goal, Meta
  business page fields, ad copy, audience demographics
- **Paid Search**: paid_search_start/end_date, destination URL, geo-targeting,
  monthly retail cost, keyword list, CTN options
- **Streaming Audio**: streaming_audio_start/end_date, impressions, geo,
  creatives, audience age/gender/genre/interests
- **Event Tactics**: event name/address/date, geo-fence files, conversion zones
- **Targeting/Audience**: keyword lists, optimized audiences, luxe lists,
  demographic curation (age, gender, income, home value, etc.)
- **SEO**: seo_package, website URL, contact info, Google My Business
- **Targeted eBlast**: type, deployment date/time, email count, creative,
  from/subject/preview, demographics, geography
- **Website**: package, pages, hosting, domain, integrations, launch date
- **Listings & Reputation**: business info, hours, social URLs, logo/images
- **Research/Proposals**: digital audit, paid search estimates, audience sizing
- **Creative Services**: ad sizes, due dates, creative assets, copy points

Data types: Mostly strings. Dates must use HubSpot's midnight-UTC-epoch format.
Numeric fields (impressions, costs) are numbers. URLs are strings unless HubSpot
specifically defines them as URL type. (Per Tippie: "be really tight with your
data types.")

---

## Environment & Access

| Resource | Details |
|---|---|
| WooCommerce test site | selfservicetest.januaryspring.com (Site 6) |
| WP Engine / phpMyAdmin | Orchard 1 → phpMyAdmin → wp6_* tables |
| Production sub-site | Site 2 (DO NOT TOUCH) |
| HubSpot sandbox | Sandbox 2 (Tippie creating — full property sync + records) |
| HubSpot production | Do not create deals/tickets/products during testing |
| Lemonbar reference code | JS API Lemonbar Example Data/server.js |
| GF forms | 7 forms in WP admin, each is a separate table structure |
| GF REST API | /wp-json/gf/v2/forms, /wp-json/gf/v2/forms/{id}/entries |

---

## Implementation Plan

### Phase 1: Prove the Data Path
**Goal**: Confirm we can read GF entry data and identify how GF fields map to
WooCommerce orders.

**Tasks**:
1. Log into WP Engine → Orchard 1 → phpMyAdmin → wp6_gf_entry and
   wp6_gf_entry_meta tables. Document the table structure and how entry IDs
   link to WooCommerce order IDs.
2. Write a utility script (src/scripts/dumpGfFields.js) that hits the GF REST
   API, pulls form definitions for all 7 forms, and outputs field ID → label
   mappings. This answers the "how to access Gravity Forms field IDs" question.
3. Place a test order on selfservicetest.januaryspring.com with all fields
   filled. Then query the GF entry via REST API and via phpMyAdmin to confirm
   the data is accessible and complete.
4. Document the GF field ID → HubSpot property name mapping for at least
   Programmatic Display (the most common product type) as a proof of concept.

**Files**: src/scripts/dumpGfFields.js (new), src/services/gravityForms.js (update FIELD_MAP)

**Open questions / blockers**:
- How exactly does the GF Product Add-Ons plugin link a GF entry to a WooCommerce
  order? (entry meta? order meta? both?) — phpMyAdmin inspection will answer this.
- Do all 7 forms share field IDs, or does each form have its own ID space?
  (Almost certainly separate — each form is its own table.)

### Phase 2: Build the Field Map
**Goal**: Complete mapping from all GF form fields → HubSpot deal properties
using order-details-fields.json as the target.

**Tasks**:
1. For each of the 7 GF forms, run the dump script from Phase 1 and capture
   every field ID + label + type.
2. Create src/fieldMap.js that maps GF field IDs (per form) to HubSpot property
   names from order-details-fields.json. Handle type coercion (dates → epoch,
   numbers → number, everything else → string).
3. Add date conversion helper: GF dates → HubSpot midnight-UTC-epoch format.
4. Write a test that takes a raw GF entry and produces a valid HubSpot deal
   properties object.

**Files**: src/fieldMap.js (new), src/utils/dates.js (new), src/services/gravityForms.js (update)

**Open questions / blockers**:
- Some HubSpot properties have multiple GF fields feeding them (e.g., 7 separate
  "Is this an Evergreen Campaign?" fields, one per product type). Need to confirm
  each maps to its own HS property (they do — each has a distinct internal name).
- File upload fields (creative uploads) — how are these stored in GF? URL to
  WP media? Direct file reference? Deferred to later phase.

### Phase 3: WooCommerce Webhook → HubSpot Deal Creation (MVP)
**Goal**: When a WooCommerce order is placed, automatically create a HubSpot
deal with contact + company associations. Deal lands in "pending" state for
account services validation.

**Tasks**:
1. Hook into WooCommerce order.created (either via WP plugin hook or WooCommerce
   REST API webhook to our Express server — Tippie recommended WP plugin approach).
2. On new order:
   a. Extract the customer email from the WooCommerce order.
   b. Look up the linked GF entry (via order ID → GF entry meta).
   c. Map GF fields → HubSpot properties using fieldMap.js.
   d. Search HubSpot contacts by email. If found, get contact ID. If not,
      create new contact (first name, last name, email, company, phone from
      WooCommerce billing).
   e. From the contact, reverse-lookup the associated company via HubSpot
      associations API.
   f. Create the deal in the Sales Pipeline at the self-serve pending stage,
      with all mapped campaign properties.
   g. Associate the deal with the contact (assoc ID 45) and company (assoc ID 5).
   h. Do NOT associate advertiser — account services does this manually in MVP.
3. Add 429 rate-limit retry logic (copy pattern from Lemonbar: 10s/20s/30s backoff).
4. Log all API interactions for debugging.

**Files**: src/routes/webhooks.js (update), src/services/hubspot.js (update),
src/services/gravityForms.js (update), src/fieldMap.js

**Open questions / blockers**:
- What is the exact pipeline ID and stage ID for the self-serve pending stage?
  Mac or Tippie needs to provide this, or query via HubSpot Pipelines API.
- Should this be a WP plugin (PHP) or a standalone Node service? Tippie said
  WP plugin. Current scaffold is Node/Express. Decision: build as Node service
  that receives WooCommerce webhooks (same end result, cleaner separation).
  Can be packaged as WP plugin later if needed.
- Mac's constraint: "I wouldn't want it to create line items, ticket, nothing
  until it's validated." — So we ONLY create the deal. Workflows handle the rest
  after account services moves it out of pending.

### Phase 4: Advertiser Association (Post-MVP)
**Goal**: Automatically associate the advertiser custom object with the deal,
reducing manual work for account services.

**Tasks**:
1. After finding the contact's company, query company → advertiser associations
   (assoc ID 48) to get a list of associated advertisers.
2. If exactly one advertiser: auto-associate with the deal (assoc ID 51).
3. If multiple advertisers: leave unassociated (account services picks manually),
   or consider a selection step.
4. If zero advertisers (new customer / JS Direct unknown): create a new
   advertiser object from the WooCommerce order info, associate it.

**Files**: src/services/hubspot.js (update)

**Open questions / blockers**:
- For orchard customers, advertisers are known. For JS Direct (future), they
  won't be. MVP can skip this entirely per Tippie: "let's not solve it until
  we actually need to."

---

## Deferred / Out of Scope

| Item | Owner | Notes |
|---|---|---|
| Bi-directional GF pre-population | Future | Populating GF dropdowns from HubSpot (advertiser lists, etc.). Tippie: "not worth the squeeze" for MVP. |
| File/creative uploads to HubSpot | Future | GF creative upload fields — need to figure out how GF stores files and whether to push to HS file manager. |
| HubSpot sandbox sync | Tippie | Creating Sandbox 2 with full property sync. Will notify when ready. |
| Production cutover | All | Only after thorough sandbox testing. Mac: "be really mindful with testing." |
| JS Direct marketplace support | Future | Unknown users creating accounts — different flow, different advertiser handling. |
| Fraud prevention | Not needed | Prepaid via Stripe — "do we care? doesn't matter, right?" |
| Orchard account creation → HS advertiser push | Future | When orchard user creates account, push advertiser to HubSpot before any order. Separate plugin. |
| Lemonbar server.js refactoring | Not our scope | 4300-line monolith. Reference only — "this is a Pinterest board." |
| Legacy HubSpot sandbox cleanup | Tippie | Old sandbox sunsetting March 16, checking with Loudon before deleting. |
| E-commerce pipeline + synced products cleanup | Mac | Created by first-party plugin test. Mac: "easy for me to clean up." |
