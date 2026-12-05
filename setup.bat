@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
    echo Node.js is required. Install Node.js 18 or later, then run setup.bat again.
    exit /b 1
)

node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 18 ? 0 : 1)"
if errorlevel 1 (
    echo Node.js 18 or later is required.
    exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
    echo npm is required. Reinstall Node.js with npm, then run setup.bat again.
    exit /b 1
)

set "PYTHON_CMD="
py -3.12 --version >nul 2>&1
if not errorlevel 1 set "PYTHON_CMD=py -3.12"

if not defined PYTHON_CMD (
    py -3 --version >nul 2>&1
    if not errorlevel 1 set "PYTHON_CMD=py -3"
)

if not defined PYTHON_CMD (
    where python >nul 2>&1
    if not errorlevel 1 set "PYTHON_CMD=python"
)

if not defined PYTHON_CMD (
    echo Python 3.9 or later is required. Install Python and run setup.bat again.
    exit /b 1
)

%PYTHON_CMD% -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 9) else 1)"
if errorlevel 1 (
    echo Python 3.9 or later is required.
    exit /b 1
)

if not exist ".venv-windows\Scripts\python.exe" (
    echo Creating Windows Python environment...
    %PYTHON_CMD% -m venv .venv-windows
    if errorlevel 1 (
        echo Failed to create the Python environment.
        exit /b 1
    )
)

echo Installing backend dependencies...
".venv-windows\Scripts\python.exe" -m pip install --upgrade pip
if errorlevel 1 (
    echo Failed to upgrade pip.
    exit /b 1
)
".venv-windows\Scripts\python.exe" -m pip install -r requirements.txt
if errorlevel 1 (
    echo Failed to install backend dependencies. Check your internet connection and Python version.
    exit /b 1
)

echo Installing frontend dependencies...
call npm install
if errorlevel 1 (
    echo Failed to install frontend dependencies. Check your internet connection and Node.js installation.
    exit /b 1
)

echo.
echo Setup completed. Run start.bat to launch the application.
exit /b 0
