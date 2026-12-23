@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Cai Node.js 22 hoac 24 tu nodejs.org & pause & exit /b 1)
powershell.exe -NoProfile -Command "$k=Read-Host 'OpenAI API key (an khi nhap)' -AsSecureString; $env:OPENAI_API_KEY=[System.Net.NetworkCredential]::new('', $k).Password; node server.mjs"
pause
