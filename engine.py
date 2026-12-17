"""Explainable rule-based career matching."""
import json
from pathlib import Path

CATALOG = json.loads((Path(__file__).parent / 'data/careers.json').read_text(encoding='utf8'))


def branch(skills, interests):
    """Decision tree. Leaves are ordered by evidence type."""
    if skills:
        if interests:
            return 2, 'Skills and interests match'
        return 1, 'Skills only'
    if interests:
        return 1, 'Interests only'
    return 0, 'No matches'


def validate(profile):
    if not isinstance(profile, dict):
        raise ValueError('Expected a profile.')
    for key in ('skills', 'interests'):
        values = profile.get(key)
        if not isinstance(values, list) or not values:
            raise ValueError('Select at least one item in each group.')
        if any(v not in CATALOG[key] for v in values) or len(values) != len(set(values)):
            raise ValueError('Unknown or duplicate selection.')
    return {k: profile[k] for k in ('skills', 'interests')}


def recommend(profile):
    facts = validate(profile)
    rows = []
    for role in CATALOG['roles']:
        skills = [v for v in role['skills'] if v in facts['skills']]
        interests = [v for v in role['interests'] if v in facts['interests']]
        tier, reason = branch(skills, interests)
        score = 2 * len(skills) + 3 * len(interests)
        rows.append(dict(**role, tier=tier, reason=reason, score=score,
                         matched=skills + interests, ns=len(skills), ni=len(interests),
                         gap=[v for v in role['skills'] if v not in skills]))

    def priority(row):
        return row['tier'], row['score']

    rows.sort(key=priority, reverse=True)
    winners = [row for row in rows if priority(row) == priority(rows[0])]
    return dict(profile=facts, ranking=rows, winners=winners)
