# [1.22.0](https://github.com/aemsites/vitamix-forms/compare/v1.21.1...v1.22.0) (2026-12-31)


### Bug Fixes

* **submit:** clear any invalid pageUrl and log where a rejected submission belongs ([31e2386](https://github.com/aemsites/vitamix-forms/commit/31e23861203fdffef6da2bd1e545189a639103bb))
* **submit:** don't limit individual values below the payload size ([980f40a](https://github.com/aemsites/vitamix-forms/commit/980f40a012f1e7a2524c114240218a409f7bfeaa))
* **submit:** match long form ids in linear time and test with Runtime params ([d1911bc](https://github.com/aemsites/vitamix-forms/commit/d1911bcc88e4e305e57edc5aae2eda289d9fd1e3))


### Features

* **submit:** reject unknown forms and validate contact form payloads ([3e876a3](https://github.com/aemsites/vitamix-forms/commit/3e876a3caa793c03b18f49a891b1284937c11b23)), closes [#175](https://github.com/aemsites/vitamix-forms/issues/175)

## [1.21.1](https://github.com/aemsites/vitamix-forms/compare/v1.21.0...v1.21.1) (2026-12-08)


### Bug Fixes

* **submit:** require Outcome=Success for product registrations and log failed responses ([869efac](https://github.com/aemsites/vitamix-forms/commit/869efac4f1f6690bbee0b223b5a37d26a173afad))

# [1.21.0](https://github.com/aemsites/vitamix-forms/compare/v1.20.2...v1.21.0) (2026-11-27)


### Bug Fixes

* **ebs-sync:** map Deluxe Container Collection to VBND14 ([61f906a](https://github.com/aemsites/vitamix-forms/commit/61f906a60e4bd72f2610fb80fc0e1b3530659c0c))


### Features

* **feeds-push:** upload OpenAI product feed over SFTP ([133d580](https://github.com/aemsites/vitamix-forms/commit/133d5806d64db21cd4c0912900a2cce972951162))

## [1.20.2](https://github.com/aemsites/vitamix-forms/compare/v1.20.1...v1.20.2) (2026-11-16)


### Bug Fixes

* **ebs-sync:** add missing VBND1.2 and VBND15 bundle codes ([f9aea55](https://github.com/aemsites/vitamix-forms/commit/f9aea55ce78afcacfc1e7d2262212996a357e436))

## [1.20.1](https://github.com/aemsites/vitamix-forms/compare/v1.20.0...v1.20.1) (2026-11-10)


### Bug Fixes

* **ebs-sync:** add VBND17 and VBND18 bundle codes ([d346757](https://github.com/aemsites/vitamix-forms/commit/d346757dd388d608b9de2b93ba2b477da34271f4))

# [1.20.0](https://github.com/aemsites/vitamix-forms/compare/v1.19.3...v1.20.0) (2026-11-10)


### Features

* **ebs-sync:** keep a Free part of a coupon name and cap names at 50 characters ([ba1978f](https://github.com/aemsites/vitamix-forms/commit/ba1978f36a0080eea5c591396da29bf24687e197))
* **ebs-sync:** shorten coupon and gift-with-purchase PromotionCodes ([5f8a57e](https://github.com/aemsites/vitamix-forms/commit/5f8a57e9ee0332891c8e1cc6e295de6fbc21c8ee)), closes [#id](https://github.com/aemsites/vitamix-forms/issues/id)

## [1.19.3](https://github.com/aemsites/vitamix-forms/compare/v1.19.2...v1.19.3) (2026-11-09)


### Bug Fixes

* **ebs-sync:** count only unconfirmed send failures toward the outage stop ([c0edf36](https://github.com/aemsites/vitamix-forms/commit/c0edf36bf9ecc44553590974b1e6308ef8645905))
* **ebs-sync:** don't let one failing order halt the sync; alert on failed sends once ([658d052](https://github.com/aemsites/vitamix-forms/commit/658d05269d542d60b7c3c4758aec42db4fe15136))
* **ebs-sync:** only a first-time failure stops the run on a failed-send streak ([58b3730](https://github.com/aemsites/vitamix-forms/commit/58b3730dad9fc586ca620a6ba956d8785d470f50))

## [1.19.2](https://github.com/aemsites/vitamix-forms/compare/v1.19.1...v1.19.2) (2026-11-06)


### Bug Fixes

* **feeds:** drop item_group_id and set identifier_exists in the CJ feed ([4faf862](https://github.com/aemsites/vitamix-forms/commit/4faf86224f210be56a6bc237034a185a78bb6d41))

## [1.19.1](https://github.com/aemsites/vitamix-forms/compare/v1.19.0...v1.19.1) (2026-11-06)


### Bug Fixes

* **ebs-sync:** URL-encode the order XML sent through the proxy ([60de6bc](https://github.com/aemsites/vitamix-forms/commit/60de6bc6635cb6b88653011043ff5f768e7a21f6))

# [1.19.0](https://github.com/aemsites/vitamix-forms/compare/v1.18.0...v1.19.0) (2026-11-06)


### Bug Fixes

* **ebs-sync:** harden XML output against client-supplied values ([4d6ba28](https://github.com/aemsites/vitamix-forms/commit/4d6ba28af8c3966568c7081c4d10dcd8d9fd4e32))
* **ebs-sync:** reject XML-invalid GWP names; never reuse another promotion's gift line ([e981a8e](https://github.com/aemsites/vitamix-forms/commit/e981a8e0012c7789348b4db4475265cd9a1862e5))


### Features

* **ebs-sync:** prefer catalog names for gift-with-purchase promotions ([9482f04](https://github.com/aemsites/vitamix-forms/commit/9482f049efdb4ab3c590006cff98f28d5c72d638))
* **ebs-sync:** send gift-with-purchase promotions as PromotionCode ([16d1dbf](https://github.com/aemsites/vitamix-forms/commit/16d1dbf0d5d7693a6ed2b388f152b97ab4259cf1))


### Reverts

* **ebs-sync:** drop the catalog read for gift-with-purchase names ([f81179e](https://github.com/aemsites/vitamix-forms/commit/f81179e37695a9de48a22872638670058e02e733))

# [1.18.0](https://github.com/aemsites/vitamix-forms/compare/v1.17.2...v1.18.0) (2026-11-05)


### Features

* **feeds-push:** add CJ live feeds to prod ([ff61649](https://github.com/aemsites/vitamix-forms/commit/ff61649da8eb4b3aa5660c10b4c73092a28e6344))

## [1.17.2](https://github.com/aemsites/vitamix-forms/compare/v1.17.1...v1.17.2) (2026-11-05)


### Bug Fixes

* **ebs-sync:** send coupon name with code in PromotionCode ([b9c95c2](https://github.com/aemsites/vitamix-forms/commit/b9c95c29edb0235e257b74f30c18fe5a7e483ded))

## [1.17.1](https://github.com/aemsites/vitamix-forms/compare/v1.17.0...v1.17.1) (2026-11-05)


### Bug Fixes

* **ebs-sync:** add VX3 + Tumbler VBND codes and header-level promo code ([8d259f9](https://github.com/aemsites/vitamix-forms/commit/8d259f91fa0a7cf12e94208df83ff8200ee3b47e))

# [1.17.0](https://github.com/aemsites/vitamix-forms/compare/v1.16.0...v1.17.0) (2026-11-05)


### Bug Fixes

* **feeds-push:** BV_SCHEDULE_ENABLED gates only the nightly Bazaarvoice push ([b68a473](https://github.com/aemsites/vitamix-forms/commit/b68a47394f58c2c7c44c84b5ef110d07560b2137))


### Features

* **feeds-push:** BV_PUSH_ENABLED switch and nightly Bazaarvoice push on prod ([d6ffc61](https://github.com/aemsites/vitamix-forms/commit/d6ffc6138a0c881c7938681fa5591ed1c0ebc23e))
* **feeds-push:** CJ_SCHEDULE_ENABLED gates the nightly CJ push ([71701a6](https://github.com/aemsites/vitamix-forms/commit/71701a6b6a4d46542da244aaefc2e744f8617408))
* **feeds-push:** push the Bazaarvoice product feed to the staging SFTP ([838c47c](https://github.com/aemsites/vitamix-forms/commit/838c47c3456b1dcf27876859984ed96ceb260e31))

# [1.16.0](https://github.com/aemsites/vitamix-forms/compare/v1.15.0...v1.16.0) (2026-11-05)


### Features

* **feeds:** add bazaarvoice locale fields per feed locale ([a932666](https://github.com/aemsites/vitamix-forms/commit/a932666347df40f53263bd85abda746a4eb9a3cc))
* **feeds:** derive the bazaarvoice locale from the feed locale ([b4030de](https://github.com/aemsites/vitamix-forms/commit/b4030ded3be30f2be5843e2cdeae39abf8d99f17))

# [1.15.0](https://github.com/aemsites/vitamix-forms/compare/v1.14.1...v1.15.0) (2026-11-05)


### Bug Fixes

* **feeds:** map bazaarvoice category pages without an Edge page to live pages ([6192a19](https://github.com/aemsites/vitamix-forms/commit/6192a1992997cb654b4ca37fe279f2ad6d2c494e))


### Features

* **feeds:** include commercial products and locale categories in the bazaarvoice feed ([c60e71c](https://github.com/aemsites/vitamix-forms/commit/c60e71c9978ba1c3a52705e0c91628fb013a1f8d))

## [1.14.1](https://github.com/aemsites/vitamix-forms/compare/v1.14.0...v1.14.1) (2026-11-04)


### Bug Fixes

* **ebs-sync:** send coupon codes on every line item and one PromotionCode per coupon ([1fd2471](https://github.com/aemsites/vitamix-forms/commit/1fd2471c6d0df413b7b98ff4a5d3bd674767493f))

# [1.14.0](https://github.com/aemsites/vitamix-forms/compare/v1.13.0...v1.14.0) (2026-11-04)


### Features

* **ebs-sync:** wire EBS_RECONCILE_ENABLED into the deploy config ([eacfb02](https://github.com/aemsites/vitamix-forms/commit/eacfb02f87b0fecb62ae2368874c52a264a45ff9))

# [1.13.0](https://github.com/aemsites/vitamix-forms/compare/v1.12.0...v1.13.0) (2026-11-03)


### Bug Fixes

* **ebs-sync:** address review of the missed-orders fix ([549c87d](https://github.com/aemsites/vitamix-forms/commit/549c87db447e6a74a13dfc1fe5da4443e285f3e9))
* **ebs-sync:** limit how long an unreadable order holds the cursor ([3310df8](https://github.com/aemsites/vitamix-forms/commit/3310df81178106521b775ee66a7ed3715c1b0f6a))
* **ebs-sync:** release unreadable orders by failure time, report each once ([46e4422](https://github.com/aemsites/vitamix-forms/commit/46e442278f0bce87610880afcdb78570126e8ea3))
* **ebs-sync:** ship order reconciliation disabled ([dbbc38f](https://github.com/aemsites/vitamix-forms/commit/dbbc38f22bed0a5df24436f558c181bb8d4178dc))
* **ebs-sync:** stop missing orders on late journals and deadlines ([39b47ec](https://github.com/aemsites/vitamix-forms/commit/39b47ec2266b31948408a5ac1520ba79ab7a354e)), closes [#124](https://github.com/aemsites/vitamix-forms/issues/124)
* **ebs-sync:** store the sync marker first and hold the cursor on read failures ([ca55a13](https://github.com/aemsites/vitamix-forms/commit/ca55a1332e2edc229ca9486652bd1c416c55b64f))


### Features

* **ebs-sync:** alert on ongoing read and run failures within the hour ([b413f45](https://github.com/aemsites/vitamix-forms/commit/b413f453d6a02cdd17a33df506a56e2b8890eb88))

# [1.12.0](https://github.com/aemsites/vitamix-forms/compare/v1.11.0...v1.12.0) (2026-11-02)


### Bug Fixes

* **feeds:** fail the Bazaarvoice feed when the product index can't be loaded ([4da8c16](https://github.com/aemsites/vitamix-forms/commit/4da8c16ecd5c21b8ca8bd26d165aa230a3d14814))


### Features

* **feeds:** send the legacy reviews family to Bazaarvoice ([3c9bf2c](https://github.com/aemsites/vitamix-forms/commit/3c9bf2c3967e4b116c69b688c781cec708424ed0))

# [1.11.0](https://github.com/aemsites/vitamix-forms/compare/v1.10.0...v1.11.0) (2026-10-31)


### Bug Fixes

* **ci:** reject manual deploys whose SHA is no longer the branch head ([4705fc5](https://github.com/aemsites/vitamix-forms/commit/4705fc54c0edd359b86d748edfc169de887c498b))


### Features

* **ci:** allow manual stage/prod deploys via workflow_dispatch ([d559723](https://github.com/aemsites/vitamix-forms/commit/d559723b52f2346a02e0941a7d8d1930a3cfc3fe))

# [1.10.0](https://github.com/aemsites/vitamix-forms/compare/v1.9.0...v1.10.0) (2026-10-31)


### Bug Fixes

* **ebs-sync:** make inventory outbox retries idempotent ([c608a25](https://github.com/aemsites/vitamix-forms/commit/c608a25c516d28609df999b49888057037814628))
* **ebs-sync:** queue inventory deltas after syncedAt is persisted ([08f30bf](https://github.com/aemsites/vitamix-forms/commit/08f30bf6862e3a91cc0e98f4446295f1f83d6479))
* **ebs-sync:** throw when the outbox probe limit is exhausted ([8504fec](https://github.com/aemsites/vitamix-forms/commit/8504fec3eec9a2a9bcc5455df2ba7a3f338b5fdd))
* **inventory:** conditional sheet writes, per-order outbox, safer failure handling ([80f97da](https://github.com/aemsites/vitamix-forms/commit/80f97da6df8b2eb658e5db4dcc38efdd92923e15))


### Features

* **feeds:** upload feeds to a temp name and rename into place ([4f07604](https://github.com/aemsites/vitamix-forms/commit/4f076043ac93eb63f002589b64621af159192a7b))
* **inventory:** queue sold units in ebs-sync and apply them with inventory-sync ([209feaa](https://github.com/aemsites/vitamix-forms/commit/209feaaf6dc9784327e3fb0edf2a133fe5c0ee05)), closes [helix-commerce-api#585](https://github.com/helix-commerce-api/issues/585)

# [1.9.0](https://github.com/aemsites/vitamix-forms/compare/v1.8.0...v1.9.0) (2026-10-29)


### Bug Fixes

* **feeds:** address feeds-push review ([8d4631a](https://github.com/aemsites/vitamix-forms/commit/8d4631a3baaf536d381fe8e3d66df58ef731c5d1))
* **feeds:** alert on feed warnings only when they change ([c4757e2](https://github.com/aemsites/vitamix-forms/commit/c4757e243358d0c7a310acd1502d932aec2122ef))
* **feeds:** run feeds-push at 1 AM America/New_York year-round ([015d3a2](https://github.com/aemsites/vitamix-forms/commit/015d3a2ea96d8d3466c901ab6d10bcddefa11e3b))


### Features

* **feeds:** push the CJ CA test feed; stage pushes on demand only ([08f07ef](https://github.com/aemsites/vitamix-forms/commit/08f07ef0582d64c681b5572380385c698ee6e7b3))
* **feeds:** scheduled SFTP push of provider feeds (CJ test feed on stage) ([d2cc7d0](https://github.com/aemsites/vitamix-forms/commit/d2cc7d08445d3cc60465ac418dc26b36e1c95628))

# [1.8.0](https://github.com/aemsites/vitamix-forms/compare/v1.7.0...v1.8.0) (2026-10-28)


### Features

* **feeds:** pinterest product_type from product index, empty google_product_category ([74245c9](https://github.com/aemsites/vitamix-forms/commit/74245c99c69291196607be730bf3d9aed86ab879))

# [1.7.0](https://github.com/aemsites/vitamix-forms/compare/v1.6.0...v1.7.0) (2026-10-17)


### Features

* **feeds:** prepare every provider by default, add raw=true and merchant-center ([184b3b2](https://github.com/aemsites/vitamix-forms/commit/184b3b26bd3eb8f82ca88aa1ef529da1ce7ccc2a))

# [1.6.0](https://github.com/aemsites/vitamix-forms/compare/v1.5.3...v1.6.0) (2026-10-02)


### Bug Fixes

* **ebs-sync:** retry custom update without resending to EBS; surface ops-log errors ([b3aa92e](https://github.com/aemsites/vitamix-forms/commit/b3aa92edbf66408f21b7dc4f9ae100d2f721cde9))


### Features

* **ebs-sync:** fall back to custom.affiliateCode for SalesPersonId ([d89c537](https://github.com/aemsites/vitamix-forms/commit/d89c53767246c1c6006e9b198c6f28cab6419d79))
* **feeds:** align provider feeds with legacy Magento feed rules ([b828e50](https://github.com/aemsites/vitamix-forms/commit/b828e5024c0a9c746e8d6da32ea934a626e08f69))

## [1.5.3](https://github.com/aemsites/vitamix-forms/compare/v1.5.2...v1.5.3) (2026-09-22)


### Bug Fixes

* **proxy:** surface x-upstream-status on proxyFetch errors ([aba7bd0](https://github.com/aemsites/vitamix-forms/commit/aba7bd0dd637b56e1bcd5ac15c2a6a1ba5b0ef6b))

## [1.5.2](https://github.com/aemsites/vitamix-forms/compare/v1.5.1...v1.5.2) (2026-09-22)


### Bug Fixes

* **ebs-sync:** handle multi-coupon order shapes ([3406f87](https://github.com/aemsites/vitamix-forms/commit/3406f87913b09ff7d87a14d12f82df722b735fc9))

## [1.5.1](https://github.com/aemsites/vitamix-forms/compare/v1.5.0...v1.5.1) (2026-09-11)


### Bug Fixes

* opslog tweaks ([9fe6d86](https://github.com/aemsites/vitamix-forms/commit/9fe6d86d18df5046900a148edf669eb78258743f))

# [1.5.0](https://github.com/aemsites/vitamix-forms/compare/v1.4.1...v1.5.0) (2026-09-10)


### Features

* **ebs-sync:** expose EBS target config on status endpoint ([2cb41e6](https://github.com/aemsites/vitamix-forms/commit/2cb41e6e441dd8b65a37f8febd8f12918f07d4a6))
* **version:** add booleans-only EBS/EBS-JSON config health check ([470ce24](https://github.com/aemsites/vitamix-forms/commit/470ce244b83ea56a4ca6d11245047b2baddf7f2b))

## [1.4.1](https://github.com/aemsites/vitamix-forms/compare/v1.4.0...v1.4.1) (2026-09-10)


### Bug Fixes

* **ci:** pass meta-capi env vars through deploy workflows ([#89](https://github.com/aemsites/vitamix-forms/issues/89)) ([5d0af49](https://github.com/aemsites/vitamix-forms/commit/5d0af498828edd2433cf2f7f87dc1f9b5b37a96e))
* force deploy ([22bd3d6](https://github.com/aemsites/vitamix-forms/commit/22bd3d6b72741b004cad33685833fcb7a90aa01e))

# [1.4.0](https://github.com/aemsites/vitamix-forms/compare/v1.3.7...v1.4.0) (2026-08-25)


### Bug Fixes

* **feeds:** default FEED_SITE_BASE to www.vitamix.com (runtime-reachable) ([5a58040](https://github.com/aemsites/vitamix-forms/commit/5a580407c494a0123c1401b0b8927391e8de042b))
* **feeds:** don't shared-cache Bearer-gated feed responses ([2db8588](https://github.com/aemsites/vitamix-forms/commit/2db8588f4d6339098682b946e78efbbd306d0d49))
* **feeds:** fall back to defaults unless env host/url is a valid http(s) URL ([cbaa1d3](https://github.com/aemsites/vitamix-forms/commit/cbaa1d389f1f92e3fb02c0941580caf13990b0b6))
* **feeds:** surface the underlying error and catch fetch rejections ([7472d0d](https://github.com/aemsites/vitamix-forms/commit/7472d0d980c2d5aeff0831538ff7667c623c6b88))


### Features

* **feeds:** add bazaarvoice provider generating ProductFeed.xml ([67a2eea](https://github.com/aemsites/vitamix-forms/commit/67a2eeaa2a8639bbaffbe2c779af2f82d240dad2))
* **feeds:** add multi-provider product feed endpoint ([119b961](https://github.com/aemsites/vitamix-forms/commit/119b9618b11b4b7dd715430b3bec0a164b80e8c3))
* **feeds:** add openai provider (CSV, US-only) ([178aa5f](https://github.com/aemsites/vitamix-forms/commit/178aa5fec93937d3ac6c848bb373fda49fd51ee6))
* **feeds:** also emit BV category data as tab-delimited files for sheet paste ([b3e9ec7](https://github.com/aemsites/vitamix-forms/commit/b3e9ec7f08abb724fe6c43c1466586cc4c910300))
* **feeds:** extract Bazaarvoice category taxonomy into a lookup file ([0ef3a29](https://github.com/aemsites/vitamix-forms/commit/0ef3a2981193dc35f472f907dee92a49e0869c59))
* **feeds:** per-provider output shapes matching the reference feeds ([7e18f50](https://github.com/aemsites/vitamix-forms/commit/7e18f50eac9e9aee9475156630ea6ad22bfe117e))

## [1.3.7](https://github.com/aemsites/vitamix-forms/compare/v1.3.6...v1.3.7) (2026-08-23)


### Bug Fixes

* **submit:** normalize SMS opt-in so SFDC Mobile Opt Out isn't flipped ([eeb21fb](https://github.com/aemsites/vitamix-forms/commit/eeb21fb0ad20858e2be6cb1b76a76c362297b0e1)), closes [aemsites/vitamix#828](https://github.com/aemsites/vitamix/issues/828)

## [1.3.6](https://github.com/aemsites/vitamix-forms/compare/v1.3.5...v1.3.6) (2026-08-07)


### Bug Fixes

* **ebs-sync:** use persisted line discount allocations ([35cb107](https://github.com/aemsites/vitamix-forms/commit/35cb10798255abf33a9724b77abadb47aed9bf5a))

## [1.3.5](https://github.com/aemsites/vitamix-forms/compare/v1.3.4...v1.3.5) (2026-08-06)


### Bug Fixes

* **order-status:** mirror Magento status mapping ([3924e36](https://github.com/aemsites/vitamix-forms/commit/3924e36b7f2cf6321c725d25a9f1e07bfa751723))

## [1.3.4](https://github.com/aemsites/vitamix-forms/compare/v1.3.3...v1.3.4) (2026-07-31)


### Bug Fixes

* **ebs-sync:** reject unknown Chase AVS results ([a0e0a6e](https://github.com/aemsites/vitamix-forms/commit/a0e0a6e69fbfca8fc6e2f3cec749f2adca46a823))

## [1.3.3](https://github.com/aemsites/vitamix-forms/compare/v1.3.2...v1.3.3) (2026-07-28)


### Bug Fixes

* **ebs-sync:** add VBND codes to bundle lines ([13e81ed](https://github.com/aemsites/vitamix-forms/commit/13e81ed948f1c60c4be745043acae56366dbd989))

## [1.3.2](https://github.com/aemsites/vitamix-forms/compare/v1.3.1...v1.3.2) (2026-07-20)


### Bug Fixes

* **submit:** send newsletter country names ([b5e7829](https://github.com/aemsites/vitamix-forms/commit/b5e7829a1cd0da3c0d0a6863bd56593b348d7c6f))

## [1.3.1](https://github.com/aemsites/vitamix-forms/compare/v1.3.0...v1.3.1) (2026-07-17)


### Bug Fixes

* log submissions on stage ([c99bd6d](https://github.com/aemsites/vitamix-forms/commit/c99bd6d137f4c03f46ef9fdc5747ac1b56dcfe98))

# [1.3.0](https://github.com/aemsites/vitamix-forms/compare/v1.2.19...v1.3.0) (2026-07-17)


### Features

* recipe-notify action ([4424738](https://github.com/aemsites/vitamix-forms/commit/442473837f522107ff7e420581f7fccee86466e1))

## [1.2.19](https://github.com/aemsites/vitamix-forms/compare/v1.2.18...v1.2.19) (2026-07-16)


### Bug Fixes

* **submit:** pass through client-provided leadSource to EBS ([32bb3c4](https://github.com/aemsites/vitamix-forms/commit/32bb3c4bf3d04b872772ddbc17cf304544dfadcc))

## [1.2.18](https://github.com/aemsites/vitamix-forms/compare/v1.2.17...v1.2.18) (2026-06-24)


### Bug Fixes

* use custom.categories as an additional isCommercial signal ([fa7efb0](https://github.com/aemsites/vitamix-forms/commit/fa7efb050e24a03510a924febbb1d2bd7118f80f))

## [1.2.17](https://github.com/aemsites/vitamix-forms/compare/v1.2.16...v1.2.17) (2026-06-24)


### Bug Fixes

* strip -VB suffix on bundle items in ebs-sync ([453b995](https://github.com/aemsites/vitamix-forms/commit/453b995084c707f7454d1d96acec417f570b05e6))

## [1.2.16](https://github.com/aemsites/vitamix-forms/compare/v1.2.15...v1.2.16) (2026-06-15)


### Bug Fixes

* **ebs-sync:** resolve address validation like Magento ([f2832c5](https://github.com/aemsites/vitamix-forms/commit/f2832c560b48471a1c380c42fcd2a66fe5828e60))

## [1.2.15](https://github.com/aemsites/vitamix-forms/compare/v1.2.14...v1.2.15) (2026-06-12)


### Bug Fixes

* faster cron ([677f8e9](https://github.com/aemsites/vitamix-forms/commit/677f8e9afd3aa3d940df3cbe84c2b0c534282439))
* force deploy ([b60f682](https://github.com/aemsites/vitamix-forms/commit/b60f682890c0408c94a71fc3b5caa0d8d87c1f9e))

## [1.2.14](https://github.com/aemsites/vitamix-forms/compare/v1.2.13...v1.2.14) (2026-06-02)


### Bug Fixes

* correct warranty price ([09124bd](https://github.com/aemsites/vitamix-forms/commit/09124bd5ff255af3237474b3b5f656083f7d8c11))
* generic ebsError codes ([e0d7749](https://github.com/aemsites/vitamix-forms/commit/e0d77497a7da29d53a2876ea649a992b7302a2b5))

## [1.2.13](https://github.com/aemsites/vitamix-forms/compare/v1.2.12...v1.2.13) (2026-06-02)


### Bug Fixes

* add syncError ([04955ef](https://github.com/aemsites/vitamix-forms/commit/04955eff6a493559dd9eda6d1fa76efd68701f8e))

## [1.2.12](https://github.com/aemsites/vitamix-forms/compare/v1.2.11...v1.2.12) (2026-05-29)


### Bug Fixes

* log xml to ops-log ([098ef54](https://github.com/aemsites/vitamix-forms/commit/098ef543fa5200031f1e93c5b338c8e0633bd1a2))

## [1.2.11](https://github.com/aemsites/vitamix-forms/compare/v1.2.10...v1.2.11) (2026-05-27)


### Bug Fixes

* handle non-array delivery ([62878af](https://github.com/aemsites/vitamix-forms/commit/62878af0163669d9c3286bb51e42af3ed86ddaa7))

## [1.2.10](https://github.com/aemsites/vitamix-forms/compare/v1.2.9...v1.2.10) (2026-05-27)


### Bug Fixes

* order status cancelled ([b24b140](https://github.com/aemsites/vitamix-forms/commit/b24b14061d24d9167a2c967a94747e5b2d8dc7a1))

## [1.2.9](https://github.com/aemsites/vitamix-forms/compare/v1.2.8...v1.2.9) (2026-05-26)


### Bug Fixes

* giftMessage ([f701340](https://github.com/aemsites/vitamix-forms/commit/f7013404d2af182cf0eccb16211ab21bcd47db09))
* isCommercial by order item property presence ([577d3d5](https://github.com/aemsites/vitamix-forms/commit/577d3d56451a7dc08caa2ab26b3afc43af0fbcba))
* vitamixProductId lookup for warranty ([b8e84c2](https://github.com/aemsites/vitamix-forms/commit/b8e84c2b673f7f827c5a71ac2635b2f5a160bf10))

## [1.2.8](https://github.com/aemsites/vitamix-forms/compare/v1.2.7...v1.2.8) (2026-05-25)


### Bug Fixes

* handle bundles and warranties ([a559235](https://github.com/aemsites/vitamix-forms/commit/a55923526327bba1e05b478c195618a6c6eaaad8))

## [1.2.7](https://github.com/aemsites/vitamix-forms/compare/v1.2.6...v1.2.7) (2026-05-22)


### Bug Fixes

* readd other ebs endpoint ([ca42fdf](https://github.com/aemsites/vitamix-forms/commit/ca42fdfdbdc951945de0632405044b515fbe4ec6))

## [1.2.6](https://github.com/aemsites/vitamix-forms/compare/v1.2.5...v1.2.6) (2026-05-18)


### Bug Fixes

* force deploy ([6d74333](https://github.com/aemsites/vitamix-forms/commit/6d743330eaf165b19d21e1172ddaea13f7574aac))

## [1.2.5](https://github.com/aemsites/vitamix-forms/compare/v1.2.4...v1.2.5) (2026-05-18)


### Bug Fixes

* force deploy ([cbb55b9](https://github.com/aemsites/vitamix-forms/commit/cbb55b98108513400cca709a8a549023d528fb25))

## [1.2.4](https://github.com/aemsites/vitamix-forms/compare/v1.2.3...v1.2.4) (2026-05-18)


### Bug Fixes

* use syncedAt ([deb2963](https://github.com/aemsites/vitamix-forms/commit/deb29636fd1b13a30ffe380b0998ef3cb515b3f0))

## [1.2.3](https://github.com/aemsites/vitamix-forms/compare/v1.2.2...v1.2.3) (2026-05-18)


### Bug Fixes

* add logging ([c377e65](https://github.com/aemsites/vitamix-forms/commit/c377e65f3c63f1c8ecc4f4509cf400e42ae0d319))
* simplify env vars ([b7ee994](https://github.com/aemsites/vitamix-forms/commit/b7ee994aee9b6f71f63cb82a852cafb02d24b28e))

## [1.2.2](https://github.com/aemsites/vitamix-forms/compare/v1.2.1...v1.2.2) (2026-05-16)


### Bug Fixes

* unnest customer ([804c454](https://github.com/aemsites/vitamix-forms/commit/804c4545d37473598487e27bcc3b114a1ceddeae))

## [1.2.1](https://github.com/aemsites/vitamix-forms/compare/v1.2.0...v1.2.1) (2026-05-16)


### Bug Fixes

* tweaks ([e67f858](https://github.com/aemsites/vitamix-forms/commit/e67f858428620f08b76fd2ba32510d43b3594dd6))
* update workflow ([d5a1a7b](https://github.com/aemsites/vitamix-forms/commit/d5a1a7b39f6f2799a0b5be3846d56f9e264dd2cd))
* use stage commerce api ([e47c2d7](https://github.com/aemsites/vitamix-forms/commit/e47c2d770645ac5df534cc7220a8feaa245c74f3))
* use stage commerce api ([b9293c6](https://github.com/aemsites/vitamix-forms/commit/b9293c6652de9940ce4532338a108f264aab41eb))

# [1.2.0](https://github.com/aemsites/vitamix-forms/compare/v1.1.19...v1.2.0) (2026-05-16)


### Bug Fixes

* adapt profile ([cfc3697](https://github.com/aemsites/vitamix-forms/commit/cfc3697d1e732e9a1b3b066ff8c5b17ab3838d39))
* add env var ([c26b8e8](https://github.com/aemsites/vitamix-forms/commit/c26b8e8123e3a05347989be1c7ea458dd6760d28))
* more fields in sync ([18609e3](https://github.com/aemsites/vitamix-forms/commit/18609e37e90c969946dc3f33f0bb472a08b1392c))
* tweak response body ([c252408](https://github.com/aemsites/vitamix-forms/commit/c2524084fe899dd34ceabecc2506c8e676598ba1))


### Features

* add profile action/api ([9d379ce](https://github.com/aemsites/vitamix-forms/commit/9d379ce461c4f71ec82e485a8ab9bead1877012a))

## [1.1.19](https://github.com/aemsites/vitamix-forms/compare/v1.1.18...v1.1.19) (2026-05-14)


### Bug Fixes

* 06- for cj code prefix ([8433c90](https://github.com/aemsites/vitamix-forms/commit/8433c904874617d572fd7234503d878d23354a3f))
* handle paypal-express ([a0d7c78](https://github.com/aemsites/vitamix-forms/commit/a0d7c782d1254d5470f637a364150977b6201748))

## [1.1.18](https://github.com/aemsites/vitamix-forms/compare/v1.1.17...v1.1.18) (2026-05-14)


### Bug Fixes

* add cj prefix handling, coupon ([1d18ff2](https://github.com/aemsites/vitamix-forms/commit/1d18ff2b934a95b0ad43342870bb88eab5792634))

## [1.1.17](https://github.com/aemsites/vitamix-forms/compare/v1.1.16...v1.1.17) (2026-05-14)


### Bug Fixes

* add ability to trigger sync until ([9d2b5ff](https://github.com/aemsites/vitamix-forms/commit/9d2b5fff034be2aa6120355f874ac057f4d6446f))

## [1.1.16](https://github.com/aemsites/vitamix-forms/compare/v1.1.15...v1.1.16) (2026-05-14)


### Bug Fixes

* another tweak ([1ab0c7e](https://github.com/aemsites/vitamix-forms/commit/1ab0c7e50567ff4d33f8d0a669da25bbc10bd8f0))

## [1.1.15](https://github.com/aemsites/vitamix-forms/compare/v1.1.14...v1.1.15) (2026-05-14)


### Bug Fixes

* sync trigger api tweak ([00ba06c](https://github.com/aemsites/vitamix-forms/commit/00ba06c4a29ab0ce15767880958d23f63a33d008))

## [1.1.14](https://github.com/aemsites/vitamix-forms/compare/v1.1.13...v1.1.14) (2026-05-14)


### Bug Fixes

* add api for triggering past syncs ([a100744](https://github.com/aemsites/vitamix-forms/commit/a100744eacbcacc8b26ce33bbe8b89274d1fd816))

## [1.1.13](https://github.com/aemsites/vitamix-forms/compare/v1.1.12...v1.1.13) (2026-05-14)


### Bug Fixes

* read 15min in past from journals ([dd6ab6d](https://github.com/aemsites/vitamix-forms/commit/dd6ab6dc5368608b7947c16dba9ac0dd78816b3a))

## [1.1.12](https://github.com/aemsites/vitamix-forms/compare/v1.1.11...v1.1.12) (2026-05-14)


### Bug Fixes

* handle new payment method ([cef0ab3](https://github.com/aemsites/vitamix-forms/commit/cef0ab3a4001b57b6dc719175581868edc1ea58a))

## [1.1.11](https://github.com/aemsites/vitamix-forms/compare/v1.1.10...v1.1.11) (2026-05-13)


### Bug Fixes

* ops-log on order sync ([995a61d](https://github.com/aemsites/vitamix-forms/commit/995a61dc9ffd6c7a21db6b63f94bbc74e648bf46))
* order-sync log tweaks ([93fc462](https://github.com/aemsites/vitamix-forms/commit/93fc46210d9a250ad0babe99d5aeeb79bff7afc4))

## [1.1.10](https://github.com/aemsites/vitamix-forms/compare/v1.1.9...v1.1.10) (2026-05-12)


### Bug Fixes

* add keys, guard undefined env vars ([0e32c8f](https://github.com/aemsites/vitamix-forms/commit/0e32c8fd167dae618b6b806f92a625ae736413b9))
* adjust newsletter condition, add test ([6aa03c2](https://github.com/aemsites/vitamix-forms/commit/6aa03c2380fb77715b439831b410d19b20c5827b))
* call newsletter api from product-registration ([b765dc2](https://github.com/aemsites/vitamix-forms/commit/b765dc246c6d1a68c56fdc4a48777e0020a04b9b))

## [1.1.9](https://github.com/aemsites/vitamix-forms/compare/v1.1.8...v1.1.9) (2026-05-12)


### Bug Fixes

* advance since timestamp in ebs-sync ([5f2b65d](https://github.com/aemsites/vitamix-forms/commit/5f2b65de0e2ae74d7044c82de7498d2c52bb0e18))

## [1.1.8](https://github.com/aemsites/vitamix-forms/compare/v1.1.7...v1.1.8) (2026-05-12)


### Bug Fixes

* more newsletter properties ([764c363](https://github.com/aemsites/vitamix-forms/commit/764c363128ce4453fa38c2c4f95d6b8f502305de))
* newsletter api tweaks ([34775c3](https://github.com/aemsites/vitamix-forms/commit/34775c312a99a83b67e00a8a32b3c4abc51d6dc6))

## [1.1.7](https://github.com/aemsites/vitamix-forms/compare/v1.1.6...v1.1.7) (2026-05-12)


### Bug Fixes

* fraudscore tweaks ([9e96f3a](https://github.com/aemsites/vitamix-forms/commit/9e96f3ae14036c71f54843c7a986641d24b6f80c))

## [1.1.6](https://github.com/aemsites/vitamix-forms/compare/v1.1.5...v1.1.6) (2026-05-12)


### Bug Fixes

* datetime formatting tweaks, tz ([2b6059b](https://github.com/aemsites/vitamix-forms/commit/2b6059baab429e3ae902ef9c9065bbdec17e39a6))

## [1.1.5](https://github.com/aemsites/vitamix-forms/compare/v1.1.4...v1.1.5) (2026-05-12)


### Bug Fixes

* tweak date formatting ([22066e5](https://github.com/aemsites/vitamix-forms/commit/22066e57cb037ded1dead461683af8beabf8f156))

## [1.1.4](https://github.com/aemsites/vitamix-forms/compare/v1.1.3...v1.1.4) (2026-05-11)


### Bug Fixes

* add proxy token to ebs-sync ([a1160b0](https://github.com/aemsites/vitamix-forms/commit/a1160b0e7e58f5339f439164576249f84a458f27))

## [1.1.3](https://github.com/aemsites/vitamix-forms/compare/v1.1.2...v1.1.3) (2026-05-11)


### Bug Fixes

* send api key to ebs ([38d8aaa](https://github.com/aemsites/vitamix-forms/commit/38d8aaa65d991803b110c768798c6ace85a30f39))

## [1.1.2](https://github.com/aemsites/vitamix-forms/compare/v1.1.1...v1.1.2) (2026-05-11)


### Bug Fixes

* only retry on retriable errors ([e6fe820](https://github.com/aemsites/vitamix-forms/commit/e6fe820491cf6e526e33b339924fb49b9e8857d8))
* use proxyFetch for sync to ebs ([bfe385a](https://github.com/aemsites/vitamix-forms/commit/bfe385afca439d33a10e48856e47fc68d3fefd85))

## [1.1.1](https://github.com/aemsites/vitamix-forms/compare/v1.1.0...v1.1.1) (2026-05-11)


### Bug Fixes

* correct order journal api ([c9f61b3](https://github.com/aemsites/vitamix-forms/commit/c9f61b3b38aa2b133c1dd37acb8f15263a0772aa))
* more logs ([e752626](https://github.com/aemsites/vitamix-forms/commit/e752626fdd3f7f4d5fb7a49b187915d6f6a50cfb))

# [1.1.0](https://github.com/aemsites/vitamix-forms/compare/v1.0.24...v1.1.0) (2026-05-11)


### Bug Fixes

* deploy to stage ([ab28066](https://github.com/aemsites/vitamix-forms/commit/ab28066643840ef4edb95f21f1e9e249a32d04d1))
* derive order data from journal, flag missing properties ([f118859](https://github.com/aemsites/vitamix-forms/commit/f1188590902044e8ecbee5a0c13b79aa5a29c1c6))
* newsletter api ([90fa740](https://github.com/aemsites/vitamix-forms/commit/90fa740a9dd3440ceb7964c246404bf1a89efd12))
* refactor to use order list API ([c36e316](https://github.com/aemsites/vitamix-forms/commit/c36e316ccdaa7d5c1275cdd8b24f173a260e2d74))
* rework sync action ([726497a](https://github.com/aemsites/vitamix-forms/commit/726497a74eb381260e7ec4ffd0d665ff98d809d8))
* separate packages ([37cdde8](https://github.com/aemsites/vitamix-forms/commit/37cdde84b11f714ef8ce4f9d2daea4f6c728e68e))


### Features

* add order sync ([3dc826a](https://github.com/aemsites/vitamix-forms/commit/3dc826a069c671984c9a7b321906fde459512006))

## [1.0.24](https://github.com/aemsites/vitamix-forms/compare/v1.0.23...v1.0.24) (2026-04-14)


### Bug Fixes

* clean details in error response body ([dd7b012](https://github.com/aemsites/vitamix-forms/commit/dd7b012f0a3846acf46643127119160bbf9e7517))

## [1.0.23](https://github.com/aemsites/vitamix-forms/compare/v1.0.22...v1.0.23) (2026-04-14)


### Bug Fixes

* include details in 400 response body ([497c5f2](https://github.com/aemsites/vitamix-forms/commit/497c5f2a601d1d1b9bb7e131e2169f9c4fc49143))

## [1.0.22](https://github.com/aemsites/vitamix-forms/compare/v1.0.21...v1.0.22) (2026-04-14)


### Bug Fixes

* correct response object ([26a091a](https://github.com/aemsites/vitamix-forms/commit/26a091a272c33e3c06fa31aa5c51d2e49495f7ca))

## [1.0.21](https://github.com/aemsites/vitamix-forms/compare/v1.0.20...v1.0.21) (2026-04-14)


### Bug Fixes

* log error response ([99e3ce9](https://github.com/aemsites/vitamix-forms/commit/99e3ce9f3fbe28d5cc00c23ef414d3e12e60acd4))

## [1.0.20](https://github.com/aemsites/vitamix-forms/compare/v1.0.19...v1.0.20) (2026-04-13)


### Bug Fixes

* tweaks ([847c911](https://github.com/aemsites/vitamix-forms/commit/847c91120a4a4a136cf9919148e91c835f231e1b))

## [1.0.19](https://github.com/aemsites/vitamix-forms/compare/v1.0.18...v1.0.19) (2026-04-13)


### Bug Fixes

* handle stage formIds ([48e6e3c](https://github.com/aemsites/vitamix-forms/commit/48e6e3c60bfe1a33cf14b41744cd5ff373ae8db3))

## [1.0.18](https://github.com/aemsites/vitamix-forms/compare/v1.0.17...v1.0.18) (2026-04-13)


### Bug Fixes

* product registration validation ([2487f62](https://github.com/aemsites/vitamix-forms/commit/2487f629b5eba9a885fc69e1afe344f10b760857))
* purchasedOn date string ([b6107ea](https://github.com/aemsites/vitamix-forms/commit/b6107eaa7ff784c17a42db6c6fac882c35c3fb73))
* remove PII from order data ([8a827c6](https://github.com/aemsites/vitamix-forms/commit/8a827c66c08da8c607bd600a708f4a9d5697c351))

## [1.0.17](https://github.com/aemsites/vitamix-forms/compare/v1.0.16...v1.0.17) (2026-04-09)


### Bug Fixes

* transform responses ([66d9abd](https://github.com/aemsites/vitamix-forms/commit/66d9abd69c60a25d39fbbf94158aa6ef8fe26d61))

## [1.0.16](https://github.com/aemsites/vitamix-forms/compare/v1.0.15...v1.0.16) (2026-04-09)


### Bug Fixes

* log on errors ([730469f](https://github.com/aemsites/vitamix-forms/commit/730469fc0020f84120f958ba1198067484c1f91d))

## [1.0.15](https://github.com/aemsites/vitamix-forms/compare/v1.0.14...v1.0.15) (2026-04-09)


### Bug Fixes

* await in try ([2fcf2c0](https://github.com/aemsites/vitamix-forms/commit/2fcf2c01e2faaa88fc874e7787ca1d57ce9c7fc8))

## [1.0.14](https://github.com/aemsites/vitamix-forms/compare/v1.0.13...v1.0.14) (2026-04-09)


### Bug Fixes

* handle errors in proxyFetch ([7ee4aac](https://github.com/aemsites/vitamix-forms/commit/7ee4aac38662f6962e620c0930d7ec73a0fbb5f6))

## [1.0.13](https://github.com/aemsites/vitamix-forms/compare/v1.0.12...v1.0.13) (2026-04-09)


### Bug Fixes

* respond with errors ([755f8f2](https://github.com/aemsites/vitamix-forms/commit/755f8f2611725e6f03d4255b1de78d64d1942ed0))

## [1.0.12](https://github.com/aemsites/vitamix-forms/compare/v1.0.11...v1.0.12) (2026-04-09)


### Bug Fixes

* add to env ([f3fedf7](https://github.com/aemsites/vitamix-forms/commit/f3fedf746e08936da47c775d4dc382d54a23af57))

## [1.0.11](https://github.com/aemsites/vitamix-forms/compare/v1.0.10...v1.0.11) (2026-04-09)


### Bug Fixes

* add missing vars to deployment ([0be3481](https://github.com/aemsites/vitamix-forms/commit/0be3481ee050840303d267e0d00c228c854655a9))

## [1.0.10](https://github.com/aemsites/vitamix-forms/compare/v1.0.9...v1.0.10) (2026-04-09)


### Bug Fixes

* handle ebs after fixing data object ([2179869](https://github.com/aemsites/vitamix-forms/commit/2179869bda21f06d01b60a57b6cea7572e1c2c5a))

## [1.0.9](https://github.com/aemsites/vitamix-forms/compare/v1.0.8...v1.0.9) (2026-04-09)


### Bug Fixes

* types and responses ([a1cc95f](https://github.com/aemsites/vitamix-forms/commit/a1cc95fd9242d291e61644ce49f1ba043e7814c7))

## [1.0.8](https://github.com/aemsites/vitamix-forms/compare/v1.0.7...v1.0.8) (2026-04-09)


### Bug Fixes

* correct response ([080b78d](https://github.com/aemsites/vitamix-forms/commit/080b78dbbcdaa2d608f2c77feeff8a3dd901dd82))

## [1.0.7](https://github.com/aemsites/vitamix-forms/compare/v1.0.6...v1.0.7) (2026-04-09)


### Bug Fixes

* tweak input ([aa5ba10](https://github.com/aemsites/vitamix-forms/commit/aa5ba10f9c994b805fca37bcba7293d5da649f24))

## [1.0.6](https://github.com/aemsites/vitamix-forms/compare/v1.0.5...v1.0.6) (2026-04-09)


### Bug Fixes

* add ebs ([f4eb751](https://github.com/aemsites/vitamix-forms/commit/f4eb751496a87abab8fa40093d8b14cfb6e03fad))

## [1.0.5](https://github.com/aemsites/vitamix-forms/compare/v1.0.4...v1.0.5) (2026-03-30)


### Bug Fixes

* order email data ([e52dcbc](https://github.com/aemsites/vitamix-forms/commit/e52dcbc57b1913f26548550cea2f4e4dab2c6a9e))

## [1.0.4](https://github.com/aemsites/vitamix-forms/compare/v1.0.3...v1.0.4) (2026-03-13)


### Bug Fixes

* guard undefined referer ([f303f96](https://github.com/aemsites/vitamix-forms/commit/f303f96940098b11fa1df2ef17d69bb74a7f6bb8))
* more lax prod origin ([a884bb4](https://github.com/aemsites/vitamix-forms/commit/a884bb42354ce90e4dc278afae0c5faf695a3831))
* tweak condition ([2edd0af](https://github.com/aemsites/vitamix-forms/commit/2edd0afa454504e0b77ec98e5c1e659b2d30cda5))

## [1.0.3](https://github.com/aemsites/vitamix-forms/compare/v1.0.2...v1.0.3) (2026-03-13)


### Bug Fixes

* tweak log ([c551422](https://github.com/aemsites/vitamix-forms/commit/c5514228c906bbee9ae1228f7534db560c79b63e))

## [1.0.2](https://github.com/aemsites/vitamix-forms/compare/v1.0.1...v1.0.2) (2026-03-12)


### Bug Fixes

* force deploy, historical import script ([960bf6c](https://github.com/aemsites/vitamix-forms/commit/960bf6cab89f107f42158cb239617a28f2cf527e))

## [1.0.1](https://github.com/aemsites/vitamix-forms/compare/v1.0.0...v1.0.1) (2026-03-10)


### Bug Fixes

* split forms by month ([615a7a1](https://github.com/aemsites/vitamix-forms/commit/615a7a1f7f66ca17c366958661089099dfd9ab37))

# 1.0.0 (2026-03-06)


### Bug Fixes

* ci ([80b04ae](https://github.com/aemsites/vitamix-forms/commit/80b04ae9f6c384d5433cb4c7dff2301cca64f7d7))
* ci release, posrtdeploy tests ([0e644e8](https://github.com/aemsites/vitamix-forms/commit/0e644e82f04522a328eddd36d5f5c3b907b6dd3d))
* handle brand new sheets ([51edd5d](https://github.com/aemsites/vitamix-forms/commit/51edd5d6d441db923cc4b6874acb8caa6325c92f))
* push to stage form destinations ([802ae67](https://github.com/aemsites/vitamix-forms/commit/802ae67c3fea732b370d4a853cb431cf5bdaaf10))
* update config ([11e820e](https://github.com/aemsites/vitamix-forms/commit/11e820ea96b11f1d0fbe83b5dbeeceedf0818652))
* validation ([4335d89](https://github.com/aemsites/vitamix-forms/commit/4335d89e3b2616cf822187c4cc7a132c82ce9cb2))
* validation, proxy, ebs ([e7de832](https://github.com/aemsites/vitamix-forms/commit/e7de83285ea1e8957a077c62c76bd64ff820a839))
* workflow tweak ([91c392b](https://github.com/aemsites/vitamix-forms/commit/91c392b4c6312cfe3f20c7a75d6b64d2c1669603))
