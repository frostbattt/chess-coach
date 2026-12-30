Stockfish.js 19.0.2 | Lite, single-threaded WebAssembly | GPLv3
Copyright and contributor details are in the source files, AUTHORS and Copying.txt.

The archive contains the full upstream tree for tag v19.0.2.
https://github.com/nmrugg/stockfish.js/tree/6ab3d63f7fe06d609b113f1caff2eac039542843
https://codeload.github.com/nmrugg/stockfish.js/tar.gz/6ab3d63f7fe06d609b113f1caff2eac039542843

The included network matches EvalFileLiteName in src/evaluate.h and the entire
network in the initialized data segments of the distributed WebAssembly file.
https://tests.stockfishchess.org/api/nn/nn-61e7af4bb97d.nnue

To rebuild on Linux or WSL, install Node.js, npm, GNU Make and Emscripten
6.0.9 and activate the Emscripten environment. From this folder run

  tar -xzf stockfish.js-19.0.2.tar.gz
  cd stockfish.js-6ab3d63f7fe06d609b113f1caff2eac039542843
  cp ../nn-61e7af4bb97d.nnue src/
  npm install --include=dev
  npm run build-single-lite -- --do-not-verify-nets --strict-em-check

See README.md and build.js in the archive for build options. npm needs a
connection or cached dependencies for the build. Playing requires no download.

SHA-256 checksums of the supplied sources and upstream npm binaries
5AC4C607E2E16DB3E1A09F1B68C08C5F1F8E9BF0E5AB5A02824BD6D8D947A419  stockfish.js-19.0.2.tar.gz
61E7AF4BB97D51EEEB25D322916F86513B5CD3A827CE189C98C6E31946F99E5B  nn-61e7af4bb97d.nnue
2ECBA87750DC4DBD47085C1975610980F0CEDBA87EBAB2E47A91F43BA5C3404C  stockfish-19-lite-single.js
EE4F115BDB2D32CADF96CADA104A05B5EC257D7AD6F57582190B49BC71F096DE  stockfish-19-lite-single.wasm
