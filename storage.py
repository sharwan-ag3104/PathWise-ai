"""Local SQLite report archive."""
import json
import sqlite3
from contextlib import contextmanager


@contextmanager
def database(path):
    connection = sqlite3.connect(path)
    try:
        with connection:
            connection.execute("""CREATE TABLE IF NOT EXISTS reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                created TEXT DEFAULT CURRENT_TIMESTAMP,
                report TEXT NOT NULL)""")
            yield connection
    finally:
        connection.close()


def save(path, report):
    with database(path) as db:
        return db.execute('INSERT INTO reports(report) VALUES (?)',
                          (json.dumps(report),)).lastrowid


def read(path):
    with database(path) as db:
        return [dict(id=i, created=date, report=json.loads(data))
                for i, date, data in db.execute('SELECT * FROM reports ORDER BY id DESC')]


def remove(path, report_id):
    with database(path) as db:
        return db.execute('DELETE FROM reports WHERE id=?', (report_id,)).rowcount
