# Bramble: Cozy Focus Timer

A cozy pomodoro timer for iOS and Android. Bramble the hedgehog curls up on your desk while you focus, and wakes up with a treasure stuck to his spines when you finish. Give up early and he comes back with a burr.

- **Focus**: 15–60 minute presets (custom up to 180 with Pro), optional label, session-end notification, keep-awake, strict mode (Pro).
- **Rewards**: 21 finds across 4 rarities (longer sessions = better odds), acorns (1 per minute, streak bonus).
- **Shop**: 8 hedgehog friends, 6 nooks, 7 scenes. Some earnable with acorns, some Pro.
- **Journal**: daily goal, streak, weekly chart, history (7 days free, full with Pro).
- **Paywall**: RevenueCat (`pro` entitlement, yearly with 3-day trial / lifetime / monthly), shown at the end of onboarding, on Pro items, after the 3rd session and in Settings.
- **No backend, no account.** Data stays on the device (AsyncStorage). Running cost: $0.

All art is original and drawn in code with `react-native-svg` (`src/art`).

## Run it
```bash
npm install
npx expo start            # press w for web, or use a development build for iOS/Android
npm test                  # 37 unit + UI tests
npx tsc --noEmit
```
RevenueCat needs a development build (not Expo Go). Without API keys the app runs in preview mode with simulated purchases.

## Tests
- `__tests__/` – Jest: timer, rewards, streaks, state, and full UI flows (onboarding, session, give up, paywall triggers, shop, journal).
- `tools/screen-test.mjs` – opens the web build on 11 phone and tablet sizes (iPhone SE to iPad Pro landscape, small Androids, a foldable cover screen), walks every flow and fails on overflow, off-screen controls or small tap targets.
- `.maestro/smoke.yaml` + `.github/workflows/` – the same flow on real Android emulators (small phone, Pixel 7 Pro, Pixel Tablet) and iOS simulators (iPhone SE, iPhone 16 Pro Max, iPad), with screenshots saved as build artifacts.

## Launch
- `docs/LAUNCH-CHECKLIST.md` – store products, RevenueCat, EAS build and submission steps.
- `docs/marketing/` – store listing copy (8 languages), paywall copy, 30-day zero-budget launch plan, 25 TikTok/Reels scripts, creator outreach drafts, SEO landing copy.
- `store-assets/` – App Store and Google Play screenshots, icon, feature graphic.
- `landing/` – one-page website and privacy policy draft.
- `tools/store-assets.mjs` – regenerates the store images and icons from the app itself.
