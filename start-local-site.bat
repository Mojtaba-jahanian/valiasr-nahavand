@echo off
setlocal
cd /d "%~dp0"
set PORT=8000

where py >nul 2>nul
if %errorlevel%==0 goto run_py

where python >nul 2>nul
if %errorlevel%==0 goto run_python

echo.
echo Python 3 was not found on this computer.
echo Install Python 3 or publish this folder to GitHub Pages.
echo.
pause
exit /b 1

:run_py
start "" "http://localhost:%PORT%/python.html"
py -m http.server %PORT% --bind 127.0.0.1
goto end

:run_python
start "" "http://localhost:%PORT%/python.html"
python -m http.server %PORT% --bind 127.0.0.1

:end
pause
