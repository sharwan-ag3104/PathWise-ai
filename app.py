"""Local web application. Run python app.py."""
from pathlib import Path
from threading import Timer
import webbrowser

from flask import Flask, jsonify, render_template, request
import storage
from engine import CATALOG, recommend

app = Flask(__name__)
app.config.update(DATABASE=Path(__file__).parent / 'reports.sqlite3', MAX_CONTENT_LENGTH=16384)


@app.get('/')
def home():
    catalog = {key: CATALOG[key] for key in ('skills', 'interests')}
    return render_template('index.html', catalog=catalog)


@app.post('/api/recommend')
@app.post('/api/reports')
def analyze():
    try:
        report = recommend(request.get_json(silent=True))
    except ValueError as error:
        return jsonify(error=str(error)), 400
    if request.path == '/api/reports':
        return jsonify(id=storage.save(app.config['DATABASE'], report)), 201
    return jsonify(report)


@app.get('/api/reports')
def history():
    return jsonify(storage.read(app.config['DATABASE']))


@app.delete('/api/reports/<int:report_id>')
def delete(report_id):
    if storage.remove(app.config['DATABASE'], report_id):
        return '', 204
    return jsonify(error='Report not found.'), 404


if __name__ == '__main__':
    Timer(1.2, webbrowser.open, args=['http://127.0.0.1:5050/']).start()
    app.run(host='127.0.0.1', port=5050)
