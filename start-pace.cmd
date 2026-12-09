@echo off
rem PACE // starts a local server for the hub and every lab, then opens the hub.
rem Keep this window open while you use PACE; close it to stop the server.
cd /d "%~dp0"
start "" http://127.0.0.1:8765/
python shared\serve.py 8765
