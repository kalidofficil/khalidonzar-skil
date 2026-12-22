"""Check every link in the planner PDFs. Internal links must point to a real page.
External links are allowed only for the "Add to calendar" buttons (Google Calendar and Outlook),
and their date must match the date of the page they are on.
Usage: python3 verify_links.py file.pdf ..."""
import re, sys
from pypdf import PdfReader
OK_URI = re.compile(r'^https://(calendar\.google\.com/calendar/render\?action=TEMPLATE&dates=(\d{8})/\d{8}|outlook\.live\.com/calendar/0/deeplink/compose\?allday=true&startdt=(\d{4})-(\d\d)-(\d\d))$')
bad = 0
for f in sys.argv[1:]:
    r = PdfReader(f)
    dests = r.named_destinations
    page_of = {}
    for name, d in dests.items():
        try: page_of[r.get_page_number(d.page)] = str(name).lstrip('/')
        except Exception: pass
    n = ext = 0; broken = []; no_link_pages = []
    for i, p in enumerate(r.pages):
        annots = p.get('/Annots') or []
        if not annots: no_link_pages.append(i + 1)
        for a in annots:
            a = a.get_object()
            if a.get('/Subtype') != '/Link': continue
            n += 1
            d = a.get('/Dest'); act = a.get('/A')
            if d is None and act is not None:
                if act.get('/S') == '/URI':
                    uri = str(act.get('/URI')); m = OK_URI.match(uri); ext += 1
                    day = (m.group(2) or (m.group(3) + m.group(4) + m.group(5))) if m else None
                    if not m or page_of.get(i) != 'd' + day: broken.append((i + 1, 'external ' + uri, page_of.get(i)))
                    continue
                d = act.get('/D')
            if d is None: broken.append((i + 1, 'no dest')); continue
            name = str(d) if not isinstance(d, list) else None
            if name is not None and name not in dests: broken.append((i + 1, name))
    print(f"{f.split('/')[-1]}: {len(r.pages)} pages, {n} links ({ext} calendar), {len(broken)} broken, pages without links: {no_link_pages}")
    for b in broken[:10]: print('   ', b)
    bad += len(broken)
sys.exit(1 if bad else 0)
