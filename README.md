# DV MUSIC

**Your Music. Your World.**

Premium black-and-purple Android music streaming application built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Capacitor 8** (Android 16 / API 36), and **Firebase Authentication + Cloud Firestore**.

---

## App Identity

- **App Name:** DV MUSIC
- **Brand Initials:** DV
- **Tagline:** Your Music. Your World.
- **Android Application ID:** `com.dv.music`
- **Target SDK:** Android 16 (`API 36`) / Min SDK `24`
- **Category:** Music & Audio

---

## Included Screens (17)

1. Splash Screen
2. Onboarding Screen
3. Login Screen
4. Registration Screen
5. Home Screen
6. Search Screen
7. Trending Music
8. Music Categories
9. Artist Details
10. Album Details
11. Music Player (full-screen modal + persistent mini-player)
12. Playlist Screen (list + detail + create/rename/delete/add/remove)
13. Favourite Songs
14. Recently Played
15. Music Library
16. User Profile
17. Settings Screen

---

## Local Mode & Live Firebase Setup (₹0 Spark Plan)

The app works **immediately** in offline-first mode (real accounts, favourites, playlists, recently played, settings persisted locally, plus 12 original bundled royalty-free demo audio tracks).

To connect your own free **Firebase Spark** project:

1. Create a free project at [Firebase Console](https://console.firebase.google.com).
2. Enable **Authentication → Email/Password** and **Google** (for Google Sign-In).
3. Create a **Cloud Firestore** database (Standard edition, free Spark tier).
4. Copy the contents of `firestore.rules` into **Firestore → Rules** and publish.
5. Copy `.env.example` to `.env` and fill in your Firebase Web App values:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - *(Optional)* `VITE_YOUTUBE_API_KEY` (YouTube Data API v3 free tier: 10,000 units/day)
6. Rebuild (`npm run build && npx cap sync android`).

### Online Songs (YouTube Data API v3 — ₹0 Free Tier)

DV MUSIC includes an official, YouTube ToS-compliant **Online Songs** screen (`/youtube`):
- Uses the official **YouTube Data API v3** for search & **Trending Music India** (`chart=mostPopular`, costs only 1 quota unit).
- Uses the official visible **YouTube embedded player** (`youtube.com/embed/...`) in both expanded and floating mini modes — no audio ripping or hidden playback.
- Works **without an API key** for direct YouTube links (`youtu.be/...`, `youtube.com/watch?v=...`, or 11-character video IDs).
- To unlock full song search on your phone: open **Google Cloud Console → APIs & Services → Library → enable YouTube Data API v3 → Credentials → Create API Key**, then paste it into **Settings → YouTube Data API v3** (stored locally on your device) OR save it as GitHub Secret `VITE_YOUTUBE_API_KEY`.

> **Note:** Firebase Cloud Storage is intentionally omitted by default because it requires upgrading to the Blaze (card-linked) billing plan. Demo audio and artwork are bundled directly under `public/` so your project stays strictly **₹0 with no card required**.

---

## Build Android APK & Signed AAB From Your Phone (₹0)

Push this repository to GitHub (free account). The workflow in `.github/workflows/android-build.yml` builds automatically on GitHub Actions:

- **Debug APK (for testing on your phone):** Generated on every push to `main`. Download `dv-music-debug-apk` from the **Actions** tab and install.
- **Signed Release AAB (for Google Play):**
  1. Generate a keystore once in a terminal / GitHub Codespace:
     ```bash
     keytool -genkey -v -keystore dv-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias dvmusic
     base64 -w 0 dv-release.jks
     ```
  2. Add these GitHub **Repository Secrets** (Settings → Secrets and variables → Actions):
     - `DV_KEYSTORE_BASE64`
     - `DV_KEYSTORE_PASSWORD`
     - `DV_KEY_ALIAS` (`dvmusic`)
     - `DV_KEY_PASSWORD`
     - Plus your `VITE_FIREBASE_*` keys if using live Firebase.
  3. Trigger **DV MUSIC Android Build → Run workflow → Build Signed Release AAB = true**.
  4. Download `dv-music-release-aab` from Actions artifacts.

Never commit `.jks` files or `.env` files to Git.

---

## Current Google Play Checklist (2026)

- [x] `targetSdkVersion = 36` (Android 16)
- [x] `compileSdkVersion = 36`, `minSdkVersion = 24`
- [x] Edge-to-edge safe-area insets handled via Capacitor 8 `SystemBars` CSS insets
- [x] Adaptive launcher icons & splash screens
- [x] Foreground media playback service (`FOREGROUND_SERVICE_MEDIA_PLAYBACK`)
- [x] Royalty-free bundled demonstration audio
- [ ] Paid Google Play Console developer account (`US$25` one-time) when ready to publish
- [ ] 14-day closed test with 12+ opted-in testers (required for new personal Play accounts)
- [ ] Declare `mediaPlayback` foreground service under **Play Console → Policy → App content**
- [ ] Add hosted Privacy Policy URL before submission

---

## Useful Commands

```bash
npm run dev              # Start web dev server
npx tsc --noEmit         # TypeScript check
npx vitest run           # Run unit & UI tests
npm run build            # Build production web bundle
npx cap sync android     # Sync web assets into Android project
cd android && ./gradlew assembleDebug   # Build Android Debug APK
```
