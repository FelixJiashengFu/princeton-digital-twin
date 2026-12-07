"""Build dist/history-data.js from source/history.json.

The history layer has three parts:
  1. years      - official completion year per OSM building id (Princeton Facilities chronology)
  2. milestones - official institutional milestones (Princeton Profile)
  3. era styles - colour bands used by the time machine

Buildings without an official year are NOT invented: they stay unyearly and the
time machine renders them as translucent "ghost" volume. See README for the
honesty rules that govern this file.
"""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
raw = json.loads((ROOT / 'source/history.json').read_text(encoding='utf-8'))
data = json.loads((ROOT / 'dist/campus-data.json').read_text(encoding='utf-8'))
ids = {b['id'] for b in data['buildings']}

years = {}
missing = []
for entry in raw['buildings']:
    bid = entry['id']
    if bid not in ids:
        missing.append(bid)
        continue
    years[bid] = {'y': entry['year'], 'n': entry['name']}
    if entry.get('architect'):
        years[bid]['a'] = entry['architect']
    if entry.get('note'):
        years[bid]['note'] = entry['note']

out = {
    'source': raw['source'],
    'sourceTitle': raw['sourceTitle'],
    'milestoneSource': raw['milestoneSource'],
    'milestoneSourceTitle': raw['milestoneSourceTitle'],
    'years': years,
    'milestones': raw['milestones'],
    'eras': raw['eras'],
    'unyearly': len(data['buildings']) - len(years),
}
js = 'window.HISTORY_DATA=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
(ROOT / 'dist/history-data.js').write_text(js, encoding='utf-8', newline='\n')
print(json.dumps({
    'yeared': len(years),
    'unyearly': out['unyearly'],
    'milestones': len(out['milestones']),
    'eras': len(out['eras']),
    'unknownIds': missing,
}, ensure_ascii=False))
