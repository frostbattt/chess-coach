@echo off
cd /d "%~dp0"
echo Keep this window open while using Chess Coach. Press Ctrl+C to stop.
node serve.cjs --open
if errorlevel 1 pause
