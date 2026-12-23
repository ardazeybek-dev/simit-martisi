@echo off
rem Double-click: opens the ad and purchase code, adds the native plugins
cd /d "%~dp0.."
python app\money.py all on
pause
