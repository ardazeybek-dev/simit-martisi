@echo off
rem Double-click: comments the ad and purchase code out again, removes the native plugins
cd /d "%~dp0.."
python app\money.py all off
pause
