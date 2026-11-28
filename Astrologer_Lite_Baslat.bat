@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Astrologer (Riffs ^& Rivets) baslatiliyor...
start "" "%~dp0.venv\Scripts\pythonw.exe" "%~dp0run_desktop.py"
