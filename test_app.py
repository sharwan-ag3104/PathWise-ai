import tempfile
import unittest
from pathlib import Path

from app import app
from engine import CATALOG, recommend


class GuidanceTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        app.config.update(TESTING=True, DATABASE=Path(folder.name) / 'test.db')
        self.client = app.test_client()
        self.sample = dict(skills=['SQL'], interests=['Explore data'])

    def test_assets(self):
        for url in ['/', '/static/app.js', '/static/style.css']:
            with self.client.get(url) as response:
                self.assertEqual(response.status_code, 200)

    def test_perfect_profiles(self):
        for role in CATALOG['roles']:
            result = recommend(role)['winners']
            self.assertEqual(len(result), 1)
            self.assertEqual(result[0]['name'], role['name'])
            self.assertEqual(result[0]['score'], 12)

    def test_every_pair(self):
        for s in CATALOG['skills']:
            for i in CATALOG['interests']:
                best = recommend(dict(skills=[s], interests=[i]))['winners'][0]
                self.assertIn(best['score'], [3, 5])

    def test_tie(self):
        response = self.client.post('/api/recommend', json=self.sample)
        self.assertEqual([r['name'] for r in response.json['winners']],
                         ['Data Scientist', 'Data Analyst'])

    def test_partial(self):
        best = recommend(dict(skills=['Python'], interests=['Build websites']))
        self.assertEqual(best['winners'][0]['tier'], 1)

    def test_tree_before_score(self):
        report = recommend(dict(skills=['Python','SQL','Statistics','JavaScript'],
                                interests=['Build websites']))
        self.assertEqual(report['ranking'][0]['name'], 'Web Developer')
        self.assertEqual(report['ranking'][1]['score'], 6)

    def test_invalid(self):
        for value in [[], ['unknown'], ['SQL','SQL'], 'SQL', [None]]:
            response = self.client.post('/api/recommend', json=dict(self.sample, skills=value))
            self.assertEqual(response.status_code, 400)

    def test_archive(self):
        url = '/api/reports'
        response = self.client.post(url, json=self.sample)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(self.client.get(url).json[0]['report']['profile'], self.sample)
        item = url + '/' + str(response.json['id'])
        self.assertEqual(self.client.delete(item).status_code, 204)
        self.assertEqual(self.client.delete(item).status_code, 404)
        self.assertEqual(self.client.get(url).json, [])
