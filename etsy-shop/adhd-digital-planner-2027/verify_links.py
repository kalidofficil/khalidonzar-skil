"""Check that every link in a planner PDF points to a real page. Usage: python3 verify_links.py file.pdf ..."""
import sys
from pypdf import PdfReader
bad = 0
for f in sys.argv[1:]:
    r = PdfReader(f)
    dests = r.named_destinations
    pages = {p.indirect_reference.idnum: i for i, p in enumerate(r.pages)}
    n = 0; broken = []; no_link_pages = []
    for i, p in enumerate(r.pages):
        annots = p.get('/Annots') or []
        if not annots: no_link_pages.append(i + 1)
        for a in annots:
            a = a.get_object()
            if a.get('/Subtype') != '/Link': continue
            n += 1
            d = a.get('/Dest')
            act = a.get('/A')
            if d is None and act is not None:
                if act.get('/S') == '/URI': broken.append((i + 1, 'external ' + str(act.get('/URI')))); continue
                d = act.get('/D')
            if d is None: broken.append((i + 1, 'no dest')); continue
            name = str(d) if not isinstance(d, list) else None
            if name is not None and name not in dests: broken.append((i + 1, name))
    print(f"{f.split('/')[-1]}: {len(r.pages)} pages, {n} links, {len(broken)} broken, pages without links: {no_link_pages}")
    for b in broken[:10]: print('   ', b)
    bad += len(broken)
sys.exit(1 if bad else 0)
