@echo off
echo Starting FIMS Server...
cd /d "%~dp0"
echo Server Directory: %~dp0
echo.

REM Try to find node in common locations if not in PATH
set NODE_EXE=node
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    if exist "C:\Program Files\nodejs\node.exe" (
        set NODE_EXE="C:\Program Files\nodejs\node.exe"
    ) else (
        echo Node.js not found in PATH or C:\Program Files\nodejs\
        echo Please install Node.js or add it to PATH.
        pause
        exit /b 1
    )
)

echo Using Node executable: %NODE_EXE%
echo.

REM Run the server
%NODE_EXE% dist/server.js

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Server crashed with error code %ERRORLEVEL%.
)
pause
