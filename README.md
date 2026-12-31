# vitamix-forms

Adobe I/O Runtime actions for the Vitamix storefront. Handles form submissions (product registration, newsletter signup, checkout-related EBS calls) and automated order synchronization to Oracle EBS.

## Actions

### `forms/submit` (web action)

Public HTTP endpoint that receives form submissions from the storefront. Validates the payload, publishes a `form.submitted` I/O Events CloudEvent for async processing, and for certain forms (e.g. product registration) calls EBS directly.

#### Forms

`formId` is `{locale}/{language}/{form}`, optionally prefixed with `stage/` (case and surrounding spaces are ignored; the normalized, lowercase formId is used from then on). Submissions from any referer other than the production site get the `stage/` prefix. Anything else gets a `400` (`x-error: unknown form`) and is not saved.

- `locale`: `us`, `ca`, `mx` or `vr`
- `language`: `xx_xx`, e.g. `en_us`, `fr_ca`, `es_mx`
- `form`:

| Form | Handling |
|---|---|
| `contact-us`, `contact-foundation`, `media-contact`, `sales-advice` | saved to a sheet, emailed when configured; requires `firstName`, `lastName`, `email` |
| `consult-expert`, `wellness-program` | same, with the email in `emailAddress` |
| `newsletter` | sent to the newsletter API |
| `product-registration` | sent to EBS (and the newsletter API on marketing opt-in) |
| `order-status` | looked up in EBS |

**Adding a form:** add one entry to `FORMS` in `src/forms.js` (a sheet-and-email form uses `type: 'contact'`), and create its folder `/incoming/{locale}/{language}/{form}` (plus `email-template.html` for notifications). A known form without a folder is saved under `/incoming/deadletter/`.

#### Checks

The checks reject what can't come from a storefront form and stay lenient about everything else: losing a real submission is worse than saving a bad one.

| Applies to | Check | On failure |
|---|---|---|
| all forms | known `formId` (above) | `400 unknown form` |
| all forms | body at most 16,000 characters, no `<` | `400 payload too large` / `payload contains invalid characters` |
| all forms | values are strings, numbers, booleans or `null` (except `pageUrl`, below) | `400 payload contains nested data` |
| all forms | at most 60 fields; names match `[A-Za-z0-9_.-]{1,64}` | `400 too many fields` / `invalid field name` |
| all forms | `pageUrl`, if present, is an `http(s)` URL of at most 2,048 characters on `vitamix.com` (or a subdomain), `*.aem.page`, `*.aem.live`, `*.aem.network` or `localhost` | cleared to `""`, submission accepted |
| contact-type forms | `firstName` and `lastName` are non-blank strings | `400 missing or invalid firstName` / `lastName` |
| contact-type forms | `email` or `emailAddress` looks like `something@domain.tld` (at most 254 characters) | `400 missing or invalid email` / `emailAddress` |

Nothing else is required, even fields the storefront marks as required, and unknown fields within the limits are kept. `newsletter`, `product-registration` and `order-status` keep their own checks. When one of the checks above rejects a submission, the body is `{ "error": "...", "details": [{ "message": "..." }] }`, which the storefront shows next to the named field. That response and its log line name the field, never the submitted value.

This doesn't cover the rest of the action:

- Submissions that pass these checks on stage are logged in full (`[stage-submission]`), including the submitted values. Production submissions aren't.
- Errors from the `newsletter`, `product-registration` and `order-status` handlers have their own shapes. Some have only the `x-error` header and no body.

### `forms/processor`

Event-driven action triggered by `form.submitted` event (concurrency=1). Reads the destination sheet, appends the submission, and writes it back. Sends email notifications where configured.

### `forms/version` (web action)

Returns the currently deployed version (`{ "version": "..." }`). Used by post-deploy smoke tests.

### `ebs-sync/ebs-sync` (web action + scheduled)

Synchronizes completed commerce orders to Oracle EBS. Runs on a 5-minute cron schedule and is also available as an HTTP endpoint for status checks and manual triggers.

**Scheduled mode** (every 5 min): Reads the global orders journal since the last cursor, filters to terminal events (`payment_completed` / `payment_cancelled`), and for each completed order builds a SOAP XML payload and POSTs it to EBS via a static-IP proxy. Cancelled and already-synced orders are skipped. Each query re-reads 60 minutes before the cursor to catch journal entries that land late.

The cursor moves to the end of the queried window when every order was handled. If the 9.5-minute deadline stops a run, it moves only to the first order not yet handled. If reading an order or its journal fails (`retryOrders`), or EBS still fails the order after all retries (`failedOrders`, with `custom.syncError` set on the order), the other orders are still processed but the cursor stops at that order's entry, so the order is retried every run (a send that already failed in an earlier run gets a single attempt). A failed send is known to be the order's own problem once another order is sent after it in the same run. Until then, when an order that never failed before fails after another such failure with no send working in between, the run stops (`haltReason: "max-retries"`): EBS, or the proxy in front of it, is then likely down for every order. Orders that already failed in an earlier run never stop a run, and orders known to fail on their own don't count at all, so failing orders can't stop the sync for good. During an outage each run tries at most one order past the held ones. The run's `status` becomes `error`, with the failure in `lastError`.

**Incident alerts:** if order reads keep failing (`read_failures`), EBS sends keep failing (`send_failures`, with the order ids and the last error) or scheduled runs keep failing outright (`run_failing`, e.g. the journal API is down), an `order-sync` event with `source: "ebs-sync"` and an `error` is sent to the operations log, which alerts. It goes out once the problem has lasted 30 minutes (shorter blips stay quiet), then hourly while it lasts. Retrying continues the whole time, and the incident clears on the first run without the problem. GET shows open incidents under `incidents`. Each failed EBS attempt is also logged as an `order-sync` event for the order, with the message in `attemptError` rather than `error`, so attempts don't alert one by one.

After an order's reads or EBS sends have failed for 4 hours (counted from the first failure), it is reported once to the operations log (`reason: "unreadable"` or `"send_failed"`, which alert; orders due within the same hour are batched into one report) and the cursor moves on. A failed send is released only once it is known to be the order's own problem, and not in a run where a send failed with none working since, so nothing is released while EBS is down. The order is still retried while it is in the read window. Send it later with a manual POST `{ "orderId" }`. Manual backfills never move past such an order: `nextSince` stays on it. Each EBS request is aborted after 60 seconds (commerce API requests after 10), and no attempt starts unless there is time for it plus 60 seconds to record the result before the 10-minute action timeout; an order that misses that is left for the next run, like a deadline stop. After EBS accepts an order, `syncedAt` (or, if that patch fails, a pending update in state) is stored before anything else; if neither can be stored, the run stops sending (`haltReason: "state-unavailable"`), keeps the cursor and doesn't queue that order's inventory.

**Reconciliation** (scheduled runs, at most hourly, when `EBS_RECONCILE_ENABLED` is `"true"`; see [Enabling reconciliation](#enabling-reconciliation)): lists `payment_completed` orders updated between 70 minutes (the journal look-back plus two runs) and 24 hours ago that have no `syncedAt` or `syncError`, straight from the orders API. This finds orders whose entry never reached the global journal. It is skipped when the journal pass's last EBS send failed. At most 20 are checked per pass, never-checked first, then least recently checked; if the cap or the deadline leaves never-checked orders, the next run continues the pass. For each order found:

- its per-order journal has `payment_completed` from the last 6 hours: sent to EBS, then reported
- no `payment_completed` entry: reported once, not sent, and checked again each pass (sent once the entry shows up)
- completed more than 6 hours ago: reported once, not sent. EBS has no duplicate protection, so someone checks EBS first, then sends it with a manual POST `{ "orderId" }`.

Reports go to the operations log as `order-sync` events with `source: "ebs-sync-reconcile"`, a `reason` and an `error`, which raises an alert. If the list call fails (for example, the token lacks `orders:list`), that is reported too (`reason: "list_failed"`, at most hourly). An invalid, inverted or over-90-day listing range is rejected before the call and reported the same way.

#### Enabling reconciliation

Per environment, stage first:

1. The orders token (`EDGE_COMMERCE_API_ORDERS_TOKEN_STAGE` / `_PROD`) needs `orders:list` besides `orders:read`, `orders:custom:write` and `journal:orders:read`. Service-token permissions are fixed when the token is created, so create a new token, update the secret, redeploy, check the GET status, then revoke the old token.
2. Before the first pass, list `payment_completed` orders from the last 24 hours without `syncedAt` / `syncError`. Those completed in the last 6 hours will be sent to EBS on the first pass; check EBS for any that were entered by hand.
3. Set the `EBS_RECONCILE_ENABLED_STAGE` / `EBS_RECONCILE_ENABLED_PROD` secret to `"true"` and run the Stage / Production workflow manually.
4. After the next scheduled run, the GET status shows `reconcile.lastRunAt`, and no `list_failed` report appears in the operations log.

To turn it off, delete the secret (or set it to anything but `"true"`) and redeploy.

**Supported payment methods**: Credit card (Chase), PayPal, Apple Pay (Chase wallet), Affirm.

### `recipe-notify/recipe-notify` (web action + scheduled)

Emails a daily digest of **newly published recipes** to a configured list. Runs
on a daily cron and is also available as an HTTP endpoint for status checks and
manual triggers.

**Production only.** Stage deploys the same manifest, so the scheduled run is
gated by `RECIPE_NOTIFY_ENABLED` — it is set to `"true"` only in the prod deploy
env and the action no-ops immediately otherwise. This prevents duplicate emails
to the shared recipient list (state is per-namespace, but the DA template and its
recipients are shared).

**Scheduled mode** (daily): Polls the CalcMenu `GetUpdatedRecipes` journal since
a persisted timestamp cursor. The API input is date-granular but responses carry
full-precision `DateUpdated` timestamps and a `Status` (`New`/`Updated`/
`Deleted`), so the action keeps recipes whose `DateUpdated` is strictly newer
than the cursor (millisecond compare — dedupes the re-fetched boundary day),
filters to `Status="New"`, resolves each recipe's deep link from the published
`query-index.json` (by `Number`), and sends the digest. The cursor advances to
the batch's max `DateUpdated` only on a successful run. The first run cold-starts
(seeds the cursor without emailing) to avoid blasting the back-catalogue.

**Recipients + copy**: authored in a DA document at
`/config/recipes/digest-template` (same format as `email-template.html`, with a
`{{digest}}` placeholder where the recipe table is injected). No recipient env
var.

### `feeds/feeds` (web action)

Serves product-catalog feeds for downstream service providers over HTTP, from a
single endpoint. The source is the (enriched) Google Merchant Center feed
published per locale; each provider gets it in the format it expects. This is a
**pull model** — providers fetch the URL on their own schedule.

Before serializing, every provider gets the same catalog preparation
(`src/actions/feeds/prepare.js`), matching the legacy Magento feeds, so every
feed carries the same products. Add `raw=true` to a feed URL to skip it and get
the unprepared source feed in that provider's format (e.g. for side-by-side
review):

- **Products:** simple and bundle products only. Configurable parent rows (the
  PDP-level record whose variants are simples) are dropped — their simple
  variants are sent, grouped by `item_group_id`. `-VB` rows (duplicate simples
  Magento creates as bundle options) are dropped; the bundle itself is kept.
  Duplicate ids are collapsed.
- **Titles:** prefixed with "Vitamix" (unless present); variant titles are
  rebuilt as `<parent title> - <color>`; sanitized like the legacy feeds (ASCII
  letters, digits, space, `-`, `+`, plus `.`; accents transliterated).
- **Descriptions:** plain text without ®/™, ASCII punctuation. When missing (or
  just a copy of the title), fall back to the parent's description, then the
  first paragraph of the authored PDP content
  (`{FEED_CONTENT_BASE}<pdp path>.plain.html`), then "Description coming soon."
  ("Description à venir." for `fr_*` locales).

Supported providers:

- **`meta`** — Facebook/Instagram (Advantage+/DPA). Non-namespaced `<rss>` feed
  (`availability` in the spaced spec form, `in stock`).
- **`pinterest`** — Pinterest catalogs. Same non-namespaced `<rss>` feed as Meta;
  adds `product_type` from the product index (`<locale>/products/index.json`:
  the item's `productType`, else its parent's, else a category mapping — see
  `src/actions/feeds/product-type.js`) and always emits `google_product_category`
  (empty unless the source sets it), matching the legacy Magento feed.
- **`cj`** — Commission Junction. Bare `<feed>` root, non-namespaced, Google-spec
  `availability` (`in_stock`); replaces the current SFTP drop. Like the legacy
  feed it omits `item_group_id` (CJ accepts only letters, digits, `_` and `-`)
  and sends `identifier_exists` `no` for items with neither `gtin` nor `mpn`.
- **`bazaarvoice`** — Bazaarvoice `ProductFeed.xml`. Unlike the other
  providers it also includes the commercial catalog (its own product index and
  GMC feed under `<locale>/products/commercial/`), as the legacy feed did; a
  locale without one (404) is skipped, any other failure returns 502. Maps GMC
  identifiers (`gtin`→`UPC`). Each product gets two `BV_FE_FAMILY` values, as
  in the legacy feed: the parent's `reviewsId` from the product index (the PDP's
  BV product id, which groups related products such as a blender and its
  bundles) and the variant group (`item_group_id`, or the product's own id).
  Without a `reviewsId` only the variant group is sent. The index is required:
  the feed is a full (non-incremental) feed, so it returns 502 rather than
  serving products without their families.
  - **Categories** come from a published DA sheet (`BV_CATEGORY_SHEET_URL`,
    built by `dev/extract-bv-categories.mjs` from legacy BV exports):
    `categories` (`externalId`, `parentExternalId`, `name`, `path`; older sheets
    with `url_us`/`url_ca` still work) and `products` (`sku` →
    `categoryExternalId`). A product's category is the sheet's (its own, else
    its variant group's), else one picked from its categories in the product
    index (its own, else its parent's): matched to the sheet by name, skipping
    broad ones ("Shop", "All Blenders", promo categories…) when a more specific
    one exists, then the deepest. Only the categories in use (and their
    ancestors) are sent, with page URLs for the requested locale
    (`<site>/<locale><path>`).
  - **Locales:** each locale's file goes to the same BV client, so products
    and categories also carry their values under the file's BV locale
    (`<Names>`, `<Descriptions>`, `<ProductPageUrls>`, `<ImageUrls>`,
    `<CategoryPageUrls>`), as in the legacy export. The BV locale comes from
    the feed locale's language and country (`ca/en_us` → `en_CA`,
    `mx/es_mx` → `es_MX`), the same one the PDPs load
    Bazaarvoice with. A product listed in several files then keeps a name and
    URL per locale.
  - `raw=true` serves the previous, unprepared Bazaarvoice feed.
- **`openai`** — OpenAI commerce "ads" feed (**CSV, US-only**, UTF-8 with BOM so
  spreadsheet tools detect the encoding). Columns match the sample
  (`docs/vitamix-openai-ads-feed-SAMPLE.csv`), mapped ~1:1 from GMC with a few
  static launch fields, `preorder`→`pre_order`, variant grouping (`group_id`,
  `listing_has_variations`, `variant_dict`) and the sale window split from
  `sale_price_effective_date`. Pinned to `us/en_us`.
- **`merchant-center`** — Google Merchant Center. Same `g:`-namespaced `<rss>`
  shape as the source feed, with every source attribute passed through
  (including repeated and structured values such as `shipping`), after the
  shared preparation. Point Merchant Center at this URL instead of the source.

Not served separately: **Google Ads** — it serves from the linked Merchant
Center account (i.e. the `merchant-center` feed).

### `feeds/feeds-push` (scheduled, non-web)

Pushes feeds to providers that take an SFTP upload, nightly at **1:00 AM
America/New_York**. Runtime's alarm feed ignores `timezone` and runs cron in
UTC, so `feeds-push-schedule` fires at 05:00 and 06:00 UTC, and only the run
that is the first 1 AM on the New York clock pushes. The other run returns
`{ skipped: true, reason: 'outside-schedule' }`. This holds across DST,
including the fall-back night, when both fires read 1 AM. It builds each feed in-process
with the same pipeline as `feeds/feeds` (`src/actions/feeds/build.js`), so the
uploaded file is exactly what the feed URL serves.

**Configuration is in code** (`src/actions/feeds-push/config.js`), per
environment: the on/off switch, targets (host, port, remote directory), and the
locale → file name map. The environment comes from the runtime namespace
(`60038-161ivoryjackal-stage` → stage, `60038-161ivoryjackal` → prod; any other
namespace does nothing). Only credentials, alert settings, and per-target
schedule switches (`CJ_SCHEDULE_ENABLED`, `BV_SCHEDULE_ENABLED`,
`OPENAI_SCHEDULE_ENABLED`) are env vars (see below).

**Schedule switches:** the nightly run pushes a target only when its switch
is `"true"` (GitHub secrets `CJ_SCHEDULE_ENABLED_PROD` /
`BV_SCHEDULE_ENABLED_PROD` / `OPENAI_SCHEDULE_ENABLED_PROD`; change + redeploy).
Otherwise it skips the target
(`scheduleOff` in the result; `reason: 'target-schedule-disabled'` when
nothing else runs). Manual runs push enabled targets. Stage has no schedule at
all, and its OpenAI target is disabled to protect the shared production
destination.

| Environment | Status | Schedule | Targets |
|---|---|---|---|
| stage | enabled | **on demand only** (`scheduled: false`) | CJ **test** feeds: `Vitamix_US_Edge_Test` (323567) `us/en_us` → `/vitamix_us_edge.xml`; `Vitamix_CA_Edge_Test` (323619) `ca/en_us` → `/vitamix_ca_edge.xml`. Bazaarvoice **staging**: `us/en_us` → `/import-inbox/productfeed-en_US.xml`, `ca/en_us` → `/import-inbox/productfeed-en_CA.xml`, `mx/es_mx` → `/import-inbox/productfeed-en_MX.xml`. OpenAI target disabled: no separate test destination is configured, and the production host/file are shared. |
| prod | enabled | nightly 1 AM ET, per-target switch | CJ **live** feeds: `Vitamix Shopping Feed` (222147) `us/en_us` → `/Shopping-Feed-US.xml`; `Shopping Feed - CA` (222149) `ca/en_us` → `/Shopping-Feed-CA.xml`; nightly only when `CJ_SCHEDULE_ENABLED` is `"true"`. Bazaarvoice **production**, same files as stage; nightly only when `BV_SCHEDULE_ENABLED` is `"true"`. OpenAI: `us/en_us` → `/vitamix-products-feed-gpt.csv.gz`, nightly only when `OPENAI_SCHEDULE_ENABLED` is `"true"`. Manual runs push selected targets. |

The alarm is defined once in `app.config.yaml`, so it fires in every
environment. When an environment has `scheduled: false`, a scheduled run
returns `{ skipped: true, reason: 'schedule-disabled' }` and only manual runs
push.

Per run, for each target × locale: build → validate → upload. A failure in one
never stops the others. Validation blocks an upload when the feed is empty or
malformed, has fewer items than the feed's `minItems` floor (CJ US 100, CA 85;
Bazaarvoice US 115, CA 100, MX 6), fails a provider's structural checks
(Bazaarvoice below), or
(the **shrink guard**) has fewer than 50% of the items of the last successful
push for that target + locale (counts kept in `aio-lib-state`). The provider
then keeps its previous file. CJ-incompatible ids only **warn** (they affect
item-level commissioning, not the import). If anything fails or warns (including
a shrink guard skipped because state was unavailable), one alert email goes to
`ALERT_FEED_FAIL_EMAILS` (log only when unset). Failures alert on every run; a
feed's warnings alert only when they change, so a persistent data issue emails
once rather than nightly. A manual run whose
`target`/`locale` filter matches nothing returns `ok: false` with the known
feeds.

CJ specifics ("POST to CJ SFTP", `datatransfer.cj.com:22`):
- Upload to the root `/` only; CJ ignores subdirectories.
- **Atomic upload** (`atomicUpload: true`): each file is written as
  `<file>.part`, its size checked against the bytes sent, then renamed to the
  registered name with `posix-rename` (atomic replace). If the server lacks
  `posix-rename`, the live file is deleted first and a plain `rename` is used.
  CJ never sees a partial file under the registered name, and any failure
  leaves the previous file in place and removes the temp file. CJ confirmed
  that renaming is supported; only the final name must match the registration.
  The result's `rename` field shows which method ran.
- The file name must exactly match the CJ feed registration. Each locale is a
  separate registration (country/currency/language are fixed per feed).
- Stage (test feeds) and prod (live feeds) use the same CJ account, SFTP
  server and credentials; only the file names differ. Don't point stage at a
  live file name: CJ would import it into the live feed.
- CJ confirms receipt and processing **by email** to the registration's
  notification addresses.
- CJ's server only offers the legacy `ssh-dss` host key; the target enables it
  and **pins** its fingerprint (`hostFingerprints` in `config.js`). If CJ rotates
  the key, uploads fail with a `host key mismatch` alert; verify the new
  fingerprint with CJ before adding it.
- All CJ SFTP subscriptions on an account share one password — resetting it in
  CJ breaks every SFTP subscription on that account.

Bazaarvoice specifics (stage: `sftp-stg.bazaarvoice.com:22`, manual runs only;
prod: `sftp.bazaarvoice.com:22`, nightly):
- **Schedule switch:** `BV_SCHEDULE_ENABLED` (see above).
- Files go in `/import-inbox`, one full (non-incremental) product feed per
  locale. `ca/fr_ca` isn't pushed. The MX file is named `productfeed-en_MX.xml`
  but its locale fields are `es_MX`.
- **Direct upload** (`atomicUpload: false`): written straight to the final
  name, with no temp file or rename.
- Each host's RSA key is **pinned** (`hostFingerprints` in `config.js`).
- Validation, on top of the generic checks: root `<Feed>` in the BV 14.7
  namespace with `incremental="false"`; `<Product>` count equals the item count;
  every product has `ExternalId` (no `/`), `Name`, `ProductPageUrl` and
  `ImageUrl` (absolute http(s) URLs); unique product and category ids; every
  `CategoryExternalId` / `ParentExternalId` defined in the file. Any failure
  blocks that locale's upload.
- The upload only confirms delivery; Bazaarvoice reports the import result itself.

OpenAI specifics (production destination: `sftp.commerce.openai.com:443`):
- **Schedule switch:** `OPENAI_SCHEDULE_ENABLED`; only the production deploy
  maps `OPENAI_SCHEDULE_ENABLED_PROD`. Stage's target is disabled because no
  separate test destination is configured.
- The destination directory is `/`, and the configured filename is
  `vitamix-products-feed-gpt.csv.gz`. These are code settings in
  `src/actions/feeds-push/config.js`, not runtime inputs; stage does not upload.
- The shared action gzips the BOM-prefixed CSV and writes it directly to the
  final filename, with no `.part` temp file or rename.
- **Minimum item floor:** 100. The shared shrink guard also blocks a feed below
  50% of the previous successful count unless the manual run uses `force: true`.
- **Host-key pins:** ECDSA and RSA fingerprints are pinned in
  `src/actions/feeds-push/config.js` (seen 2026-11-19). Verify any rotated key
  with OpenAI before updating the pins.

Manual runs (namespace credentials; there is no web URL):

Any of `now`, `dryRun`, `force`, `target` or `locale` marks a manual run and skips
the 1 AM check. A bare invoke is treated like the schedule.

```sh
aio rt action invoke feeds/feeds-push -p now true --result     # full run, now
aio rt action invoke feeds/feeds-push -p dryRun true --result  # build + validate only, no SFTP
aio rt action invoke feeds/feeds-push -p target cj -p locale us/en_us --result
aio rt action invoke feeds/feeds-push -p target bazaarvoice -p now true --result
aio rt action invoke feeds/feeds-push -p force true --result   # bypass the shrink guard
```

Emergency stop without a deploy: `aio rt rule disable feeds-push-rule` (the next
deploy re-enables it). To disable permanently, set `enabled: false` in
`config.js`.

Bundling note: ssh2 optionally loads native add-ons that webpack can't bundle;
`webpack-config.cjs` ignores them so ssh2 uses its pure-JS crypto.

## APIs

### Form Submission

```
POST /forms/submit
Content-Type: application/json

{ "formId": "us/en_us/contact-us", "firstName": "...", "lastName": "...", "email": "...", ... }
```

The fields can also be nested: `{ "formId": "us/en_us/contact-us", "data": { ... } }`. See [Forms](#forms) and [Checks](#checks).

### EBS Sync Status

```
GET /ebs-sync/ebs-sync
Authorization: Bearer <SYNC_STATUS_TOKEN>
```

Returns JSON with current sync state: `since`, `lastProcessedOrderId`, `lastRun`, `status`, `processedCount`, `failedCount`, `lastError`, `lastManualRun` (summary of the last manual POST, including `nextSince`), `reconcile` (`lastRunAt`, `reportedOrderIds`). `status` and `lastError` describe scheduled runs only.

### EBS Sync Manual Trigger

```
POST /ebs-sync/ebs-sync
Authorization: Bearer <SYNC_STATUS_TOKEN>
Content-Type: application/json

{
  "since": "<ISO 8601>",
  "until": "<ISO 8601>",   // optional upper bound
  "duration": <minutes>,    // optional, alternative to "until"
  "persistCursor": false     // optional, default false
}
```

Runs a backfill of the journal pass over the window (the 60-minute look-back before `since` still applies). `since` is required. Provide `until` or `duration` (not both) to cap the window; omit both to scan up to the current time. Manual runs never run reconciliation.

- **Cursor:** the scheduled cursor is not changed unless `persistCursor` is `true`; then it is set to `nextSince`.
- **`nextSince`** is how far the window was handled: `until` when complete, or the terminal entry of the first order not handled (deadline, an order whose reads or send failed, or a halt on failed sends). POST again from `nextSince` to finish a long backfill. A long run can outlive the HTTP response, so the summary is also saved: read it from GET `lastManualRun` (check `finishedAt`).
- **Duplicates:** orders already synced are skipped, but every other completed order in the window is sent to EBS, which has no duplicate protection. Check that the orders were not entered in EBS by hand.
- **Lock:** if another run holds the lock, the response is `{ "skipped": true }` and nothing changes. Scheduled runs start at :00/:05 and usually finish within seconds, so POST between :X1 and :X4.
- **Status:** a manual run doesn't change the scheduled `status` / `lastError`.

**One order:** `{ "orderId": "<order id>" }` (no other fields) runs the same checks and send for that order without the global journal, for an order whose global journal entry is missing. The order's own journal needs its `payment_completed` entry, otherwise the order is skipped without any change. Synced orders, orders with a pending `syncedAt` update, and orders in state `payment_cancelled`, `cancelled` or `delivery_returned` are skipped too. An order with `syncError` is retried. The cursor is not changed.

### Recipe Notify Status

```
GET /recipe-notify/recipe-notify
Authorization: Bearer <RECIPE_NOTIFY_TOKEN>
```

Returns JSON: `since`, `lastRun`, `status`, `processedCount`, `lastError`.

### Recipe Notify Manual Trigger

```
POST /recipe-notify/recipe-notify
Authorization: Bearer <RECIPE_NOTIFY_TOKEN>
Content-Type: application/json

{
  "since": "<ISO 8601>",   // optional cursor override (backfill)
  "dryRun": true            // optional — compute new recipes + links, do not send
}
```

`dryRun` bypasses the prod gate and never sends or advances the cursor, so stage
can be exercised on demand. It returns the computed new-recipe set with resolved
deep links.

### Provider Feeds

```
GET /feeds/feeds?provider=<meta|pinterest|cj|bazaarvoice|openai|merchant-center>&locale=<cc/ll_cc>[&raw=true]
```

Returns the catalog in the provider's format (`application/xml`, or `text/csv`
for `openai`). `locale` defaults to `us/en_us` and must match `cc/ll_cc` (e.g.
`ca/en_us`); `openai` ignores it and always serves `us/en_us`. When
`FEEDS_TOKEN` is set, requests must authenticate with `Authorization: Bearer
<token>` or `?token=<token>` (the query form is for providers that only accept a
plain URL). Responses are cacheable (`max-age=3600`). `raw=true` skips the
shared catalog preparation (see above).

The per-provider feed URLs to hand to each platform (locale `us/en_us` shown;
swap `locale` for other markets, e.g. `ca/en_us`, `ca/fr_ca`, `mx/es_mx`).

**Stage** (`https://60038-161ivoryjackal-stage.adobeioruntime.net`):

| Provider | Feed URL |
|---|---|
| Meta | `https://60038-161ivoryjackal-stage.adobeioruntime.net/api/v1/web/feeds/feeds?provider=meta&locale=us/en_us` |
| Pinterest | `https://60038-161ivoryjackal-stage.adobeioruntime.net/api/v1/web/feeds/feeds?provider=pinterest&locale=us/en_us` |
| Commission Junction | `https://60038-161ivoryjackal-stage.adobeioruntime.net/api/v1/web/feeds/feeds?provider=cj&locale=us/en_us` |
| Bazaarvoice | `https://60038-161ivoryjackal-stage.adobeioruntime.net/api/v1/web/feeds/feeds?provider=bazaarvoice&locale=us/en_us` |
| OpenAI (CSV, US) | `https://60038-161ivoryjackal-stage.adobeioruntime.net/api/v1/web/feeds/feeds?provider=openai` |
| Merchant Center | `https://60038-161ivoryjackal-stage.adobeioruntime.net/api/v1/web/feeds/feeds?provider=merchant-center&locale=us/en_us` |

**Production** (`https://60038-161ivoryjackal.adobeioruntime.net`):

| Provider | Feed URL |
|---|---|
| Meta | `https://60038-161ivoryjackal.adobeioruntime.net/api/v1/web/feeds/feeds?provider=meta&locale=us/en_us` |
| Pinterest | `https://60038-161ivoryjackal.adobeioruntime.net/api/v1/web/feeds/feeds?provider=pinterest&locale=us/en_us` |
| Commission Junction | `https://60038-161ivoryjackal.adobeioruntime.net/api/v1/web/feeds/feeds?provider=cj&locale=us/en_us` |
| Bazaarvoice | `https://60038-161ivoryjackal.adobeioruntime.net/api/v1/web/feeds/feeds?provider=bazaarvoice&locale=us/en_us` |
| OpenAI (CSV, US) | `https://60038-161ivoryjackal.adobeioruntime.net/api/v1/web/feeds/feeds?provider=openai` |
| Merchant Center | `https://60038-161ivoryjackal.adobeioruntime.net/api/v1/web/feeds/feeds?provider=merchant-center&locale=us/en_us` |

Google Ads has no URL here — it serves from the linked Google Merchant Center
account (the `merchant-center` feed above; the unfiltered source is
`{FEED_SITE_BASE}/<locale>/products/merchant-center-feed.xml`).

## Deployment

Deployed via GitHub Actions using `aio app deploy` and semantic-release.

| Environment | Trigger | Workflow |
|---|---|---|
| Stage | PR opened/updated against `main` | `.github/workflows/deploy_stage.yml` |
| Production | Push to `main` | `.github/workflows/deploy_prod.yml` |

Production deployments use semantic-release to version and tag releases automatically.

## Environment Variables

### forms package

| Variable | Description |
|---|---|
| `ORG` | Organization slug (hardcoded: `aemsites`) |
| `SITE` | Site slug (hardcoded: `vitamix`) |
| `LOG_LEVEL` | Logging level (default: `info`) |
| `AIO_CLIENTID` | Adobe I/O client ID |
| `AIO_CLIENTSECRET` | Adobe I/O client secret |
| `AIO_SCOPES` | Adobe I/O OAuth scopes |
| `AIO_IMSORGID` | Adobe IMS org ID |
| `AIO_EVENTS_PROVIDER_ID` | I/O Events provider ID |
| `EMAIL_TOKEN` | Token for sending notification emails |
| `PROXY_TOKEN` | Bearer token for the static-IP proxy (AWS API Gateway) |
| `EBS_BASE_URL` | Production EBS SOAP endpoint |
| `EBS_BASE_URL_STAGE` | Stage EBS SOAP endpoint |
| `EBS_API_KEY` | Production EBS API key |
| `EBS_API_KEY_STAGE` | Stage EBS API key |
| `NEWSLETTER_BASE_URL` | Production newsletter API base |
| `NEWSLETTER_BASE_URL_STAGE` | Stage newsletter API base |
| `NEWSLETTER_API_KEY` | Production newsletter API key |
| `NEWSLETTER_API_KEY_STAGE` | Stage newsletter API key |

### ebs-sync package

| Variable | Description |
|---|---|
| `ORG` | Organization slug (hardcoded: `aemsites`) |
| `SITE` | Site slug (hardcoded: `vitamix`) |
| `LOG_LEVEL` | Logging level |
| `SYNC_STATUS_TOKEN` | Bearer token for the status/trigger HTTP APIs |
| `EDGE_COMMERCE_API_BASE` | Edge Commerce API base URL |
| `EDGE_COMMERCE_API_ORDERS_TOKEN` | Bearer token for the orders/journal API |
| `EBS_BASE_URL` | Production EBS SOAP endpoint |
| `EBS_BASE_URL_STAGE` | Stage EBS SOAP endpoint |
| `EBS_API_KEY` | Production EBS API key |
| `EBS_API_KEY_STAGE` | Stage EBS API key |
| `PROXY_TOKEN` | Bearer token for the static-IP proxy |
| `EBS_RECONCILE_ENABLED` | `"true"` turns on hourly order reconciliation; unset = off. Set from the `EBS_RECONCILE_ENABLED_STAGE` / `EBS_RECONCILE_ENABLED_PROD` secrets. |

### recipe-notify package

All `RECIPE_*` value vars have in-code defaults (see `sync.js`); override only if they change.

| Variable | Description | Default |
|---|---|---|
| `ORG` / `SITE` | Org/site slug | `aemsites` / `vitamix` |
| `LOG_LEVEL` | Logging level | `info` |
| `EMAIL_TOKEN` | Productbus email service token (reused from forms) | — |
| `AIO_CLIENTID` / `AIO_CLIENTSECRET` / `AIO_SCOPES` | S2S creds to mint the IMS token for reading the DA template (reused from forms) | — |
| `RECIPE_API_URL` | CalcMenu `GetUpdatedRecipes` base URL | `https://vitamix.calcmenuweb.com/ws/service.asmx/GetUpdatedRecipes` |
| `RECIPE_API_ID` | CalcMenu API user id | `API` |
| `RECIPE_API_PSWD` | CalcMenu API password | `Vitamix!` |
| `RECIPE_SITE_BASE` | Deep-link site base | `https://www.vitamix.com` |
| `RECIPE_LINK_LOCALE` | Deep-link locale path | `us/en_us` |
| `RECIPE_DIGEST_TEMPLATE` | DA path of the digest template | `/config/recipes/digest-template` |
| `RECIPE_NOTIFY_TOKEN` | Bearer token for the status/trigger HTTP APIs (HTTP access denied if unset) | — |
| `RECIPE_NOTIFY_ENABLED` | Prod-only gate — scheduled run sends only when `"true"`. Set in prod deploy env only. | unset (no-op) |

### feeds package

| Variable | Description | Default |
|---|---|---|
| `ORG` / `SITE` | Org/site slug | `aemsites` / `vitamix` |
| `LOG_LEVEL` | Logging level | `info` |
| `FEED_SITE_BASE` | Base host serving the Merchant Center feed per locale | `https://www.vitamix.com` |
| `FEED_CONTENT_BASE` | Host serving authored PDP content (`.plain.html`), used for missing descriptions | `https://main--vitamix--aemsites.aem.live` |
| `FEEDS_TOKEN` | Optional bearer/token gate for the feed URLs. When unset, feeds are public. | unset (public) |

### feeds package — `feeds-push` action

Non-secret settings (provider, host, port, remote directory, filename, and
minimum item floors) live in `src/actions/feeds-push/config.js`. The `feeds-push`
action is non-web; invoke it with Runtime credentials rather than `curl`. Env
vars provide credentials, alert settings, and nightly schedule switches:

| Variable | Description | Default |
|---|---|---|
| `CJ_SCHEDULE_ENABLED` | `"true"` lets the nightly run push CJ (prod; GitHub secret `CJ_SCHEDULE_ENABLED_PROD`). Manual runs don't need it. | unset — manual runs only |
| `CJ_SFTP_USERNAME` / `CJ_SFTP_PASSWORD` | CJ SFTP credentials for this environment (GitHub secrets `CJ_SFTP_*_STAGE` / `_PROD`) | unset — CJ uploads fail and alert |
| `BV_SCHEDULE_ENABLED` | `"true"` lets the nightly run push Bazaarvoice (prod; GitHub secret `BV_SCHEDULE_ENABLED_PROD`). Manual runs don't need it. | unset — manual runs only |
| `BV_SFTP_USERNAME` / `BV_SFTP_PASSWORD` | Bazaarvoice SFTP credentials for this environment (GitHub secrets `BV_SFTP_*_STAGE` / `_PROD`) | unset — Bazaarvoice uploads fail and alert |
| `OPENAI_SCHEDULE_ENABLED` | `"true"` lets the production nightly run push OpenAI (GitHub secret `OPENAI_SCHEDULE_ENABLED_PROD`). Manual production runs don't need it; stage is disabled. | unset — production manual runs only |
| `OPENAI_SFTP_USERNAME` / `OPENAI_SFTP_PASSWORD` | OpenAI production SFTP credentials (GitHub secrets `OPENAI_SFTP_*_PROD`); stage credentials are not configured | unset — OpenAI uploads fail and alert |
| `ALERT_FEED_FAIL_EMAILS` | Comma-separated alert recipients for any failed feed push | unset (log only) |
| `EMAIL_TOKEN` | Productbus token used to send the alert | — |

Manual OpenAI uploads are production-only; the stage target is disabled. Run
these from the production namespace:

```sh
aio rt action invoke feeds/feeds-push -p now true -p target openai --result
aio rt action invoke feeds/feeds-push -p dryRun true -p target openai --result
```

## Setup (first-time per environment)

1. [Create App Builder project](https://experienceleague.adobe.com/en/docs/experience-manager-learn/cloud-service/asset-compute/set-up/app-builder)
2. Add service to project: `I/O Management API`
3. [Generate OAuth Server-to-Server credentials](https://developer.adobe.com/developer-console/docs/guides/credentials)
4. Set `.env` values using `example.env` template and values from Adobe Developer Console
5. Configure I/O Events:
   1. [Create Event Provider](./dev/create-event-provider.sh) — response `id` becomes `AIO_EVENTS_PROVIDER_ID`
   2. [Create Provider Metadata](./dev/create-event-meta-submitted.sh) for `form.submitted` event
   3. [Register action handler](./dev/create-action-registration.sh) for `forms/processor` on `form.submitted`

## Development

```bash
npm install
npm test
npm run build
npm run lint
```

Tests use Jest with ESM support (`--experimental-vm-modules`). The ebs-sync E2E tests compare generated SOAP XML against golden fixture files in `test/fixtures/`.

## References

- [Creating Runtime Actions](https://developer.adobe.com/app-builder/docs/guides/runtime_guides/creating-actions)
- [Events Registration API](https://developer.adobe.com/events/docs/guides/api/registration-api)
- [Events Publishing API](https://developer.adobe.com/events/docs/guides/api/eventsingress-api)
