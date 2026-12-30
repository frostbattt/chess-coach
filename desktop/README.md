# Windows desktop

Launch release/Chess Coach/Chess Coach.exe. Keep its folder intact. Share only release/Chess-Coach-Windows-x64.zip. Use a separate Windows login for privacy on a shared device. Player selection is for convenience and has no password. Backups and the original browser data are outside release.

The personal and shared builds use separate LocalAppData folders, Chess Coach and Chess Coach Community. Keep these names, the coach.invalid origin, and the IndexedDB identifiers stable. Progress survives replacing application files. The daily session stopwatch is local to each installation. Restore a backup through Progress → Import as new player. There is no automatic browser sync.

## Rebuild on Windows x64 with PowerShell 7

1. Run npm.cmd run build in the project root.
2. Extract Microsoft.Web.WebView2 1.0.4402.50 from NuGet to artifacts/wv/sdk if missing. The downloaded nupkg SHA-256 was CE932A5FC2E49A050839434EEC3D31F8FF0B7CB8E2FFCC79CB541B256F4B1F2B. Use the Microsoft .NET Framework compiler installed with Windows.
3. Run ./desktop/package.ps1 -Personal and ./desktop/package.ps1 separately. The second build omits the personal sound recordings and uses synthesized cues. It includes Stockfish source and the Lite network. Keep the complete ZIP together.
4. Run ./desktop/verify.ps1 for the ZIP checks. Run ./desktop/package.ps1 -TestBuild and the Test executable to exercise both workers offline in an isolated profile. Standard builds exclude the test harness. The migration build is for one-time empty-profile transfer only. Use normal profile import for future restores.

No browser server, development tools or Node installation is needed for use. Windows requires WebView2 Runtime and .NET Framework 4.8. Builds are unsigned. The ZIP does not include Windows runtime installers.
