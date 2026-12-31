Chess Coach Mobile 1.0 • Android and iPhone

This is an installable web app. Opening index.html directly or viewing the ZIP on GitHub will not install it.

Set up once
1. Extract the ZIP. Serve the contents of site/ at the root of a dedicated, trusted HTTPS website, including licenses/. Keep it private. Serve .wasm as application/wasm and .js as text/javascript. No database or backend is needed.
2. Alternatively, on Android use a local static web server app, choose site/ as its root, bind only to 127.0.0.1 and open http://127.0.0.1:8080/ on that phone using your chosen port. Keep the same address and port for updates.
3. Open the address in Chrome on Android or Safari on iPhone. Wait for Ready offline. Use the browser menu on Android or Share on iPhone and select Add to Home Screen. Choose Install or Open as Web App if offered.
4. Launch from the new icon while connected. Wait for Ready offline there too. Close the app, switch to airplane mode and reopen to confirm. Keep the site available for updates and to restore cached files if the phone clears them.

Progress lives on each device. To copy it from Windows, export a backup in Progress, transfer it privately and use Import as new player in the installed app. There is no automatic sync. Export regularly before clearing browser data or changing addresses.

Developers on Windows can build with node scripts/mobile.cjs and test with node tests/mobile-offline.cjs after installing project dependencies. The release includes the Stockfish license and corresponding source in site/licenses.
