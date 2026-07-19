@echo off
echo Starting FIMS Server in Development Mode...
cd /d "%~dp0"
echo Server Directory: %~dp0
echo.

REM Robust command using local nodemon and ts-node
node node_modules\nodemon\bin\nodemon.js --exec "node -r ts-node/register" src/server.ts

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Server crashed with error code %ERRORLEVEL%.
    pause
)
