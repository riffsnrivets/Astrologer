@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Astrologer Web Sunucusu (Riffs ^& Rivets) baslatiliyor: http://127.0.0.1:8765
start "" "http://127.0.0.1:8765"
"%~dp0.venv\Scripts\python.exe" -m uvicorn backend.main:app --host 127.0.0.1 --port 8765
