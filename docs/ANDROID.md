# Chess Coach for Android

Download Chess-Coach-Android.apk from the private release and open it on Android 8 or newer with a current system WebView. The APK includes all lessons, graphics, sounds, Stockfish and its corresponding source. No server setup is needed. The Android package requests no permissions. External links stay disabled.

Phone and computer profiles are separate. Use Progress → Settings & backup → Export progress on the original device, then Import as new player on the destination. Keep the backup private. When upgrading, install over the existing package without uninstalling it.

## Rebuild on Windows

Use Node 22, PowerShell 7 and JDK 21. Obtain the following inputs for artifacts/android. The build script checks their SHA-256 values.

- Google Maven com.android.tools.build:aapt2:8.7.3-12006047 windows classifier
- Google Maven com.android.tools.build:apksig:8.7.3
- Google Maven com.android.tools:r8:8.7.18
- Android API 35 public android.jar from AOSP platform/prebuilts/sdk

From the project root run node scripts/mobile.cjs then pwsh -NoProfile -File desktop/android/build.ps1. The build uses a private keystore under LocalAppData/ChessCoachSigning. Preserve the original signing identity for updates. Never commit private keys, credentials or profile data. The original certificate SHA-256 is c0b054b12f418142fc3e53c72d955279b8d36fabd141c2ad734ddf8128f3f9ed.

Extract the APK as ZIP to an empty test directory, then run node tests/android-offline.cjs with the path to its extracted assets directory. This exercises the local app in an isolated browser. Verify WebView startup, navigation, system file pickers, backup round-trip and upgrade behavior on Android hardware separately.
