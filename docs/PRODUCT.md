# Bramble: Cozy Focus Timer — product spec

## One line
A cozy pomodoro focus timer where Bramble, a little hedgehog, curls up on your desk while you focus — and uncurls with a treasure stuck to his spines when you finish.

## Why it can work (from the Starter Story interview with the Cat on Chair founder)
- Pomodoro timers are a commodity; the win is personality, a cute character and game-like collection/customization (Animal Crossing style) that gives people reasons to come back.
- "Replicate the physical experience" of a pet keeping you company. Cat on Chair: cat jumps on chair, leaves a gift on success, trash on failure, tap to pet, customization shop.
- Cat on Chair (founder's claims): $18K in the last 30 days, ~$80K over 8–9 months, 127K downloads, free app with Pro: lifetime $29.99 (most sales), annual $19.99, family sharing up to 6. Growth came organically: Red Note, Instagram "app collection" posts (one hit 2M+ views), then Threads in Taiwan.

## Our original twist (not a copy)
- Character: Bramble the hedgehog (original art, flat vector, warm autumn palette). Hedgehogs curl into a ball to nap → the focus state.
- Reward: when the session completes, Bramble uncurls and a "find" is stuck on his spines (berry, acorn, leaf, mushroom, clover, feather, snail shell, pinecone, sea glass, golden acorn…). Rarer finds for longer sessions. Finds collect in the **Forage Basket**.
- Give up early → he comes back with a **burr** stuck on him (a playful fail item).
- Tap Bramble → he squeaks, bounces and shows a heart (haptic).
- Currency: **acorns**, 1 per focused minute (+ bonus on streaks). Spend in the **Shop** on friends (hedgehog coats), nooks (the cushion/bed he naps in) and scenes (backgrounds).
- **Journal**: focus history, streak, today's minutes vs daily goal, weekly chart.

## Screens
Onboarding (3 short pages + name your hedgehog + daily goal) → soft paywall (dismissible) → Focus (timer, character, scene) · Basket · Shop · Journal · Settings · Paywall.

## Free vs Pro
Free: full timer (5–60 min presets), Bramble + 2 friends earnable with acorns, 3 scenes, 2 nooks, all common/uncommon finds, 7-day journal.
Pro ("Bramble Pro"): every friend, scene and nook unlocked, rare & legendary finds, custom timer up to 180 min, auto-start breaks, full journal history and stats, strict mode, supports an indie developer. Family Sharing on.

## Pricing (RevenueCat, entitlement `pro`, offering `default`)
- Annual: $19.99/year with a 3-day free trial (`$rc_annual`)
- Lifetime: $29.99 one-time (`$rc_lifetime`)
- Monthly: $3.99/month (`$rc_monthly`)

## Paywall moments
1. End of onboarding (soft, dismissible).
2. Tapping any Pro item in the Shop / a locked find / custom timer.
3. After the 3rd completed session ("Bramble found something special…").
4. Settings → Bramble Pro.

## Tech
Expo (SDK 58) + React Native, expo-router, react-native-svg art drawn in code, AsyncStorage (local-only data, no account, no server), expo-notifications (session-end local notification), expo-haptics, expo-keep-awake, RevenueCat (react-native-purchases). No backend → $0 running cost.
