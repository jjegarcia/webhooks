App: https://jjegarcia.github.io/webhooks/

Practice gives immediate feedback. Ninja and Battle show blue dots for submitted guesses
without revealing whether they are correct until the round ends. In Ninja, the round
ends when all hooks on the selected side are found or Stop round is pressed; the
results show the number of unique right and wrong guesses and missed hooks. Battle
reveals results when time runs out or Stop round is pressed. Its keyboard remains
available until then, even if all hooks have been found. At the end, the hook board lists correct words for that side,
marking found and missed answers.
Keyboard dots appear on the left for before-root guesses and on the right for
after-root guesses; both remain visible when switching sides.
At the end of Ninja and Battle rounds, gray dots mark correct hooks that were not guessed.
Stop round ends play immediately and reveals the results. In Ninja, choose a side
before selecting Start round; it remains locked during play. A side without hooks
cannot be started. After a round, select New round to prepare another round.
In Practice, use Switch side to guess before or after the root.
Battle lets you choose a root length; the selection is saved and each round picks a
random side and playable root of that length.
Only the selected side is played and counted; the root picker is hidden.
Spanish uses the Spanish hook tables and treats CH, LL, Ñ, and RR as single
tiles. Physical keys 1–4 select them, and Ñ can also be typed directly.
Switching languages starts a fresh round and clears the current score and progress.
The selected language is saved in the browser and restored on the next visit.

## Advertising

The web game can show a responsive Google AdSense unit above the game controls.
It stays hidden unless the visitor has allowed advertising and both GitHub
Actions repository variables are configured:

- `VITE_ADSENSE_CLIENT_ID` — your AdSense publisher ID (`ca-pub-...`)
- `VITE_ADSENSE_SLOT_ID` — the numeric ID of an approved display ad unit

Configure these under **Settings → Secrets and variables → Actions → Variables**.
They are public identifiers embedded in the site bundle, not secrets. Ad serving
requires AdSense approval for the site and any required consent messaging and
`ads.txt` setup for the hosting domain. The site's privacy banner is not a
Google-certified consent management platform (CMP). Google requires a
certified CMP integrated with the IAB Transparency and Consent Framework for
serving ads to users in the EEA, UK, and Switzerland; configure an appropriate
CMP and check current Google requirements before serving ads there. GitHub Pages
project sites may require a custom domain to satisfy the hosting provider's
domain-level setup requirements.

## Google Analytics

1. The default GA4 web stream measurement ID is `G-R7BKQZHK20`. To use another
   stream, set `VITE_GA4_MEASUREMENT_ID` under **Settings → Secrets and
   variables → Actions → Variables** in this repository. For local development,
   set it in an uncommitted `.env.local` file. Measurement IDs are public
   identifiers, not secrets. An invalid override disables analytics.
2. Deploy the site: Vite embeds the ID at build time. The site loads the Google
   tag itself after analytics consent, so do not add another tag to `index.html`.
   The Google Tag Manager container ID `GTM-NL33HXWC` is not used by this setup.
3. In the GA4 web stream, disable **Enhanced measurement** to avoid extra
   measurement events that can include full URLs.
4. Visit the deployed site, allow analytics, and check **Reports → Realtime**
   or DebugView in Google Analytics. Data may take time to appear.

Google Analytics is loaded only after the visitor allows it. The AdSense library
is included in `index.html` and loads on every page visit as required by the
AdSense setup; the responsive ad unit is still rendered only after advertising
consent and configuration. If Auto ads are enabled in AdSense, the head script
may also serve ads independently of that unit, so ensure your consent setup
covers it. The choices are saved in browser storage and can be changed using
**Privacy settings** at the bottom of the page. Rejecting analytics stops
further analytics events in open tabs. Rejecting advertising reloads tabs that
have loaded the responsive ad unit, but the head script loads again on the new
page; this cannot recall data already sent or prevent account-level Auto ads.
If browser storage fails, the banner reports that the choice may not persist
and advertising may continue running until reload. The banner does not replace
any legally required or Google-required consent management.

Practice is available without consent. Ninja and Battle require consent to each
configured service; attempting to select either mode opens privacy settings.
Withdrawing consent during one of those modes ends the current round and
returns the player to Practice. These restrictions do not apply to a service
that is not configured.

The site sends one page view per page load after consent, without the URL query
or fragment, plus `mode_selected`, `round_started`, and `round_ended` events.
Events include the game mode and, for an ending, whether it was completed,
stopped, or timed out. Practice starts are recorded on the first guess; controlled
round starts are recorded when play starts. Resets, language changes, and mode
changes do not produce round-end events. Guesses and words are not sent as
custom event parameters. GA4 also collects its standard automatic events and
device and session information. Register `mode` and `reason` as event-scoped
custom dimensions in GA4 if you want to use them in standard reports.
