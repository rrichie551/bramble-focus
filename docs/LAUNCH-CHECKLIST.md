# Bramble launch checklist

Everything in the code, store copy, images and marketing plan is ready. These steps happen in your own accounts, so they're yours to do. They're in the order that works best.

## 1. Fill in your details (5 minutes)
- `app.json` → `expo.extra.legal`: your privacy policy URL and support email. Host `landing/privacy.html` (fill in the bracketed parts first) and `landing/index.html` for free on GitHub Pages or Cloudflare Pages.
- `app.json` → `ios.bundleIdentifier` and `android.package` are `com.brambleapp.focus`. Change them now if you want your own (they can't change after the first upload).
- Check that the name "Bramble" is free for you to use: search the App Store, Google Play and the USPTO trademark search (I found no focus app with this name, but I couldn't check trademarks).

## 2. Create the store products (15 minutes)
Use the same product IDs on both stores so RevenueCat stays simple.

| Product | App Store Connect | Google Play Console | Price (US) |
|---|---|---|---|
| Yearly | Auto-renewable subscription `bramble_pro_yearly`, group "Bramble Pro", 3-day free trial as an introductory offer | Subscription `bramble_pro`, base plan `yearly` (auto-renewing, 1 year), offer: 3-day free trial | $19.99 |
| Monthly | Auto-renewable subscription `bramble_pro_monthly`, same group | Same subscription `bramble_pro`, base plan `monthly` | $3.99 |
| Lifetime | Non-consumable `bramble_pro_lifetime` | One-time product `bramble_pro_lifetime` | $29.99 |

- Turn on **Family Sharing** for all three in App Store Connect.
- Fill in each product's display name and description, and add the review screenshot (use `store-assets/raw/ios-6.9in-3.png`).

## 3. Set up RevenueCat (10 minutes)
1. New project "Bramble", add an **App Store** app (bundle ID above, upload your In-App Purchase key .p8) and a **Play Store** app (package name above, upload the Google service account JSON).
2. Entitlement: **`pro`**. Attach all three products on both stores to it.
3. Offering: **`default`**, marked Current, with packages **`$rc_annual`** (yearly), **`$rc_lifetime`** (lifetime) and **`$rc_monthly`** (monthly).
4. Copy the public SDK keys (`appl_…` and `goog_…`) into `eas.json` → `build.production.env`. They're public keys, safe in the repo.
5. Optional, free: turn on RevenueCat Experiments later to test the paywall (see `docs/marketing/launch-plan.md`).

Until the keys are in, the app runs in "preview mode": the paywall works but purchases are simulated, and it says so on screen.

## 4. Build with EAS (20 minutes, mostly waiting)
```bash
npm install
npx eas-cli@latest login          # your Expo account (free plan is enough)
npx eas-cli@latest init           # links the project, writes the project ID into app.json
npx eas-cli@latest build --platform all --profile production
```
EAS asks to create your iOS certificates and Android keystore. Let it manage them.

## 5. App Store Connect
1. My Apps → New App: name **Bramble: Cozy Focus Timer**, primary language English (US), bundle ID above, SKU `bramble-focus`.
2. Paste the copy from `docs/marketing/store-listing.md`: subtitle, promotional text, description, keywords, What's New. Category: Productivity, secondary Education.
3. Screenshots: `store-assets/ios-6.9in/1-6.png` (iPhone 6.9") and `store-assets/ios-ipad-13in/1-6.png` (iPad 13").
4. App Privacy: Data collected → **Purchases > Purchase History** (used for App Functionality, not linked to identity, not used for tracking). Nothing else. Answer "No" to tracking.
5. Age rating questionnaire: all "None" → 4+.
6. Add the three in-app purchases to the version, then upload the build: `npx eas-cli@latest submit --platform ios`.
7. Review notes: "No login needed. Pro can be tested with a sandbox account from the paywall (Settings > Bramble Pro)."
8. Submit for review.

## 6. Google Play Console
1. Create app: **Bramble: Cozy Focus Timer**, app, free.
2. Store listing: title, short and full description from `store-listing.md`; icon `store-assets/play-icon-512.png`; feature graphic `store-assets/play-feature-graphic.png`; phone screenshots `store-assets/android-phone/1-6.png`; 10" tablet `store-assets/android-tablet-10in/1-6.png`.
3. App content: privacy policy URL, ads = No, data safety = purchase history collected (app functionality, not shared), target audience 13+, content rating questionnaire.
4. New personal developer accounts must run a **closed test with at least 12 testers for 14 days** before production. Start this on day 1; the launch plan uses it as your beta.
5. Upload: `npx eas-cli@latest submit --platform android` (goes to the internal track as a draft, per `eas.json`), then promote to closed testing.

## 7. Before you press submit
- Install the TestFlight / internal build on your own phone, buy each plan with a sandbox / license-test account, then Restore. Check the price on the paywall matches the store.
- Look at the simulator screenshots from the GitHub Actions runs (Actions tab → artifacts).
