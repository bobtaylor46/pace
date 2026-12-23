@echo off
rem PACE // starts a local server for the hub and every lab, then opens the hub.
rem Keep this window open while you use PACE; close it to stop the server.
title PACE
cd /d "%~dp0"
python shared\serve.py 8765 --open
if errorlevel 1 pause
