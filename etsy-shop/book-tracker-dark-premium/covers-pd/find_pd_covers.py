import json, sys, time, urllib.request, urllib.parse, urllib.error, os
UA = {'User-Agent': 'Mozilla/5.0 book-cover-research/1.0 (personal project)'}
def get(u, js=True):
    for k in range(4):
        try:
            d = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40).read()
            return json.loads(d) if js else d
        except urllib.error.HTTPError as e:
            print('http', e.code, file=sys.stderr, flush=True); time.sleep(60 * (k + 1))
    return None
def api(**p):
    p.update(format='json')
    return get('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(p))
B = json.load(open('/home/user/khalidonzar-skil/etsy-shop/book-tracker/books.json'))
hits = json.load(open('hits.json')) if os.path.exists('hits.json') else {}
for i, b in enumerate(B):
    if i in (42, 44, 45) or str(i) in hits: continue
    r = api(action='query', list='search', srnamespace=6, srsearch=f'"{b["title"]}" cover', srlimit=15) or {}
    hits[str(i)] = [x['title'] for x in r.get('query', {}).get('search', [])]
    json.dump(hits, open('hits.json', 'w'))
    print(i, b['title'], len(hits[str(i)]), file=sys.stderr, flush=True)
    time.sleep(20)
# licences + thumbs in batches of 40 titles
allt = sorted({t for v in hits.values() for t in v})
info = json.load(open('info.json')) if os.path.exists('info.json') else {}
todo = [t for t in allt if t not in info]
for s in range(0, len(todo), 40):
    r = api(action='query', titles='|'.join(todo[s:s + 40]), prop='imageinfo', iiprop='url|size|extmetadata', iiurlwidth=500) or {}
    for pg in r.get('query', {}).get('pages', {}).values():
        if 'imageinfo' not in pg: continue
        ii = pg['imageinfo'][0]; md = ii.get('extmetadata', {})
        info[pg['title']] = dict(w=ii['width'], h=ii['height'], lic=md.get('LicenseShortName', {}).get('value', ''),
                                 thumb=ii.get('thumburl'), page=ii.get('descriptionurl'), date=md.get('DateTimeOriginal', {}).get('value', '')[:80],
                                 desc=md.get('ImageDescription', {}).get('value', '')[:160])
    json.dump(info, open('info.json', 'w'))
    print('info', len(info), file=sys.stderr, flush=True)
    time.sleep(20)
print('DONE', file=sys.stderr)
