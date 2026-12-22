"""Search skills.sh. Usage: python3 search.py "term" ["another term" ...]"""
import json
import sys
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor


def search(term):
    url = 'https://skills.sh/api/search?' + urllib.parse.urlencode({'q': term, 'limit': 8})
    try:
        request = urllib.request.Request(url, headers={'User-Agent': 'skill-search'})
        with urllib.request.urlopen(request, timeout=20) as r:
            return json.load(r).get('skills', [])
    except (OSError, ValueError) as e:
        return e


terms = sys.argv[1:]
if not terms:
    sys.exit(__doc__)
failed = False
with ThreadPoolExecutor(4) as pool:
    for term, found in zip(terms, pool.map(search, terms)):
        print(f'== {term}')
        if isinstance(found, Exception):
            failed = True
            print(f'  search failed: {found}')
        elif not found:
            print('  nothing found')
        else:
            for s in found:
                print(f"  {s.get('name')} | {s.get('source')} | {s.get('installs')} installs")
sys.exit(failed)
