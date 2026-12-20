# Bramble Pro: paywall copy

Draft copy for the RevenueCat paywall and the four paywall moments in PRODUCT.md. Everything here is written to pass Apple's subscription rules (App Review Guideline 3.1.2) and Google Play's subscription policy, but check the final screen against the current guidelines before you submit.

## Rules this copy follows

1. **The price you pay is the biggest number on the plan.** "$19.99 per year" is shown larger than "3 days free" or "$1.67 a month". Apple rejects paywalls where the trial or a per-month breakdown is more prominent than the billed amount.
2. **Never hard-code prices.** Use RevenueCat's localized `priceString` for every plan, so a user in Taiwan sees NT$ and a user in Germany sees euros. The dollar amounts below are U.S. examples.
3. **Always visible:** a clear close or "Not now" button on soft paywalls, "Restore purchases", and links to Terms of Use and Privacy Policy.
4. **Honest about what happens.** No fake countdown timers, no "only today" unless it is true, no made-up user counts or reviews.
5. **Lifetime is presented as a real option, not hidden.** Cat on Chair's founder said most of their sales came from the lifetime plan at $29.99 (video 041, founder's claim), and Vaulter's founder said about 60% of purchases and over 80% of revenue were lifetime (video 019, founder's claim). People who dislike subscriptions are a big part of this audience.

## Headline and subheadline variants

Run these as an A/B test (see "A/B tests" in launch-plan.md). Start with A.

| Variant | Headline | Subheadline | Angle |
|---|---|---|---|
| A | Give Bramble the whole forest | Every friend, nook and scene, plus rare and legendary finds on your longer sessions. | Character and collection |
| B | Focus longer, collect more | Sessions up to 3 hours, strict mode, auto-start breaks and your full focus history. | Outcome and power-user |
| C | Made by one person who gets distracted too | Bramble Pro unlocks everything and keeps this little hedgehog growing. | Indie, warmth |

Personalized version of A for the end of onboarding (uses what they told you in onboarding; State Shift's founder said pulling onboarding answers into the paywall copy helped, video 006):

> **[Hedgehog name] is ready for your [goal] minutes a day**
> Unlock every friend, nook and scene, and give [hedgehog name] a chance at rare finds.

## Feature bullets

Keep 5 bullets on the main paywall. Icons are small drawings from the app (acorn, coat, sparkle, clock, book).

- **Every friend, nook and scene** unlocked right away
- **Rare and legendary finds** on longer sessions
- **Custom sessions up to 180 minutes**, plus auto-start breaks
- **Strict mode** for when you really need to stay off your phone
- **Your full Journal**: every session, streak and stat, not just the last 7 days

Optional sixth line, small and below the bullets:
- Family Sharing included, and you support an independent developer

## Plan labels

Show three plan cards. Default selection is itself an A/B test; start with Yearly selected because it carries the trial.

| Plan | Card title | Main price line | Small line | Badge |
|---|---|---|---|---|
| Yearly (`$rc_annual`) | Yearly | $19.99 per year | 3-day free trial, then $19.99 per year. That works out to about $1.67 a month. | 3 days free |
| Lifetime (`$rc_lifetime`) | Lifetime | $29.99 once | Pay once, keep Pro forever. No subscription. About the cost of 1.5 years of Yearly. | Pay once |
| Monthly (`$rc_monthly`) | Monthly | $3.99 per month | Cancel anytime. | (none) |

Button text by selected plan:
- Yearly: **Start my 3-day free trial**
- Lifetime: **Get Pro forever**
- Monthly: **Subscribe for $3.99 a month**

Below the button: **Not now** (soft paywalls only) · Restore purchases · Terms · Privacy

## Trial and subscription disclosure text

Place this directly under the purchase button, at a readable size (not grey-on-grey, not tiny). Swap in RevenueCat's localized price strings.

**iOS, Yearly with trial selected:**
> Free for 3 days, then $19.99 per year. Your subscription renews automatically each year unless you cancel at least 24 hours before the end of the free trial or the current period. Payment is charged to your Apple ID when the trial ends. Cancel anytime in Settings > your name > Subscriptions.

**iOS, Monthly selected:**
> $3.99 per month. Renews automatically each month unless you cancel at least 24 hours before the end of the current period. Payment is charged to your Apple ID at confirmation of purchase. Cancel anytime in Settings > your name > Subscriptions.

**iOS, Lifetime selected:**
> $29.99 one-time purchase. No subscription and no renewals. Pro stays unlocked on your Apple ID, and Family Sharing lets your family use it too.

**Android, Yearly with trial selected:**
> Free for 3 days, then $19.99 per year. Renews automatically until you cancel. Cancel anytime in the Google Play Store under Payments and subscriptions. If you cancel during the trial, you will not be charged.

**Android, Monthly / Lifetime:** same as the iOS lines, with "Google Play account" instead of "Apple ID" and the Play cancellation path.

**Trial reminder (recommended):** schedule a local notification 24 hours before the trial ends: "Your Bramble Pro trial ends tomorrow. Keep Pro, or cancel anytime in your subscription settings." This costs a few conversions but prevents angry reviews and refunds, which matter more for a small app's rating. Only schedule it if the user allowed notifications.

## Copy for the 4 paywall moments

### Moment 1: end of onboarding (soft, dismissible)

Shown after they name their hedgehog and set a daily goal. The close button must be visible from the first frame.

- **Headline:** [Hedgehog name] is ready for your [goal] minutes a day
- **Subheadline:** Start free for 3 days and unlock every friend, nook and scene, or keep going with the free version.
- **Bullets:** the 5 feature bullets above
- **Primary button:** Start my 3-day free trial
- **Secondary text button:** Continue with free
- **Note under plans:** Everything you need to focus is free. Pro is for collectors and long sessions.

Why soft and not hard: Bramble's growth depends on people sharing a cute app with friends, and Levla's founder said a soft paywall with a trial was a deliberate choice for word of mouth (video 005, founder's claim). The free version must feel generous so people post about it.

### Moment 2: tapping a Pro item, a locked find, or the custom timer

Contextual, small sheet (half height), always dismissible. Show the exact item they tapped.

**Pro friend, nook or scene in the Shop:**
- **Headline:** [Item name] is part of Bramble Pro
- **Body:** Unlock it now, along with every other friend, nook and scene.
- **Button:** See Pro options · **Dismiss:** Maybe later

**Locked rare or legendary find in the Basket:**
- **Headline:** This one only turns up for Pro foragers
- **Body:** With Pro, longer sessions can bring back rare and legendary finds like this one.
- **Button:** See Pro options · **Dismiss:** Not now

**Custom timer:**
- **Headline:** Need a longer session?
- **Body:** Pro lets you set any length up to 180 minutes, with auto-start breaks.
- **Button:** See Pro options · **Dismiss:** Keep my presets

### Moment 3: after the 3rd completed session

This is the moment users have just felt the reward three times, which is the "paywall after the wow" idea from SoundBoost's founder (video 004). Show it after the find reveal animation finishes, never in the middle of it.

Honesty rule: only say Bramble "found" something if the app actually holds a real rare find for this user. Recommended design: the rare find is kept as a sparkly mystery slot in the Basket, and is given immediately if they go Pro. If they dismiss, the slot stays visible as a gentle reminder.

- **Headline:** Bramble found something special…
- **Body:** He sniffed out a rare find on your 3rd session. Rare and legendary finds are part of Bramble Pro. Unlock Pro and it goes straight into your Basket.
- **Primary button:** Unlock my rare find
- **Secondary text button:** Leave it for later
- **Small line:** 3 days free on Yearly, or pay once with Lifetime.

### Moment 4: Settings, Bramble Pro

Full page, calm, no pressure. This is where people who already like the app come to buy, so lead with the indie story.

- **Headline:** Bramble Pro
- **Subheadline:** Hi, I'm [your first name]. I make Bramble on my own. Pro unlocks everything in the app and helps me keep adding new friends, finds and scenes.
- **Bullets:** the 5 feature bullets, plus "Family Sharing included"
- **Plans:** Yearly, Lifetime, Monthly (Lifetime can be the default here; test it)
- **Footer:** Restore purchases · Terms · Privacy · Already Pro? Thank you, truly.

For users who are already Pro, this screen becomes a thank-you card: "You're a Pro forager. Thank you for supporting Bramble." with a link to manage the subscription.

## Extra copy you will need

**Restore success:** Welcome back! Bramble Pro is unlocked.
**Restore found nothing:** We couldn't find a Pro purchase on this account. If you bought Pro on another account or platform, sign in to that account in your device settings and try again.
**Purchase error:** Something went wrong with the store. You have not been charged. Please try again in a moment.
**Trial started toast:** Your 3-day trial has started. Enjoy everything in the forest!
**Lifetime purchase toast:** Pro is yours forever. Bramble is doing a happy little bounce.

**Win-back (lapsed subscribers, shown in-app or as an Apple/Google win-back offer if you set one up):**
- **Headline:** Bramble saved your spot on the cushion
- **Body:** Come back to Pro at a lower price for your first year. Your finds and acorns on this device are still here.
- Only use this if a real discounted offer exists in the store for that user.

**Family Sharing line (iOS):** Pro is shared with up to 5 family members in your Apple Family Sharing group at no extra cost.
