# Pathwise | AI Career Guidance System
Third-year Artificial Intelligence mini project

## Run on Windows
1. Extract the entire ZIP into a writable folder. Install Python 3.9 or later with pip if missing.
2. Double-click Start_Windows.bat. It creates a virtual environment and installs Flask on first use. Internet is needed for installation. Keep the terminal open.
3. Open http://127.0.0.1:5050/ if the browser does not open automatically. Stop with Ctrl+C.

## Manual setup on Windows, Linux or macOS
Open a terminal in the directory containing app.py. Use python3 instead of python if needed.

    python -m venv .venv

Activate with .venv\Scripts\activate.bat in Windows Command Prompt or source .venv/bin/activate on Linux/macOS. Then run

    python -m pip install -r requirements.txt
    python app.py

## Project structure
- app.py handles Flask routes and serves the interface.
- engine.py validates inputs and evaluates the decision tree.
- data/careers.json defines the vocabulary and six role profiles.
- storage.py creates reports.sqlite3 automatically on first archive access.
- templates/index.html, static/style.css and static/app.js implement the three-step interface.
- tests/test_app.py checks the rules, API, database and static assets.
- PROJECT_REPORT.md explains the method and demo.

## Tests
Run python -m unittest discover -s tests -v after activating the environment. Tests use a temporary database.
For a manual check, try continuing without a skill, edit selections, save a report, restart the app, open Saved reports, view and delete the report. Print / Save PDF opens the browser print dialog.

## Privacy
Use locally. Saved reports are shared across users of this installation. Delete individual reports from Saved reports after a classroom demo. Start over only clears the current selections.
