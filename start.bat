@echo off
setlocal
cd /d "%~dp0"

if not exist ".venv-windows\Scripts\python.exe" (
    echo Python environment not found. Run setup.bat first.
    exit /b 1
)

if not exist "node_modules\vite\bin\vite.js" (
    echo Frontend dependencies not found. Run setup.bat first.
    exit /b 1
)

start "Career Guidance API" /D "%CD%" "%CD%\.venv-windows\Scripts\python.exe" -m backend.run
start "Career Guidance Frontend" /D "%CD%" cmd /k "npm run dev"

timeout /t 3 /nobreak >nul
start "" "http://127.0.0.1:5173"
exit /b 0
