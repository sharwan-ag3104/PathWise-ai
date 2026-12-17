@echo off
cd /d "%~dp0"
set "PY=py -3"
py -3 --version >nul 2>&1 || set "PY=python"
%PY% -c "import sys; assert sys.version_info >= (3,9)" || goto fail
if not exist ".venv\Scripts\python.exe" %PY% -m venv .venv
if not exist ".venv\Scripts\python.exe" goto fail
".venv\Scripts\python.exe" -c "import flask" >nul 2>&1
if errorlevel 1 ".venv\Scripts\python.exe" -m pip install -r requirements.txt
".venv\Scripts\python.exe" app.py
pause
exit /b
:fail
echo Install Python 3.9 or newer with pip and venv, then retry.
pause
