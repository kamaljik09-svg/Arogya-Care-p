# AarogyaCare Sync (Android)

Copies steps, heart rate and sleep from Health Connect into the signed-in user's account
(`users/{uid}/steps`, `heartRate`, `sleep`, `source: "healthConnect"`). Manual sync, last 7 days.

This code has not been compiled into an APK or run on a phone. Only `Mapping.kt` was compiled and tested.

## Build
1. Firebase console: add an Android app with package `in.aarogyacare.companion`, add your SHA-1 and SHA-256
   (needed for Google and phone sign-in), download `google-services.json` into `android/app/`.
2. Open `android/` in Android Studio (JDK 17 or newer). The Gradle wrapper is not included:
   let Android Studio create it, or run `gradle wrapper --gradle-version 8.14.3`.
3. `./gradlew test assembleDebug`
4. App Check: register the debug token from Logcat; for release, enable the Play Integrity provider.

## Test on a phone
- Without consent on the website, Sync must refuse and read nothing.
- Allow only steps: only steps are copied.
- Press Sync twice: the number of documents must not grow.
- Compare step totals with the Health Connect app.

## Before publishing on Google Play
Declare the three health permissions in Play Console with a reason for each, publish a privacy policy
link (in the listing and in the app), and complete the health apps declaration. Google reviews these.
