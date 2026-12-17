"""Build Pinterest_Research.xlsx from the raw research files in ./raw.

Inputs (all collected 17 Dec 2026):
  raw/erank-pinterest-keywords.json   eRank Keyword Tool, marketplace=pinterest (USA; UK batch)
  raw/pinterest-public-pins.json      public pin pages on www.pinterest.com (saves, repins, ...)
  raw/erank-etsy-top-listings.json    eRank "top listings" for Etsy USA search
Nothing in the workbook is typed in by hand except the judgement inputs
(buyer intent, relevance) which are marked as estimates.
"""
import json, re, math
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from openpyxl.comments import Comment

KW = json.load(open('raw/erank-pinterest-keywords.json'))
PINS = [p for p in json.load(open('raw/pinterest-public-pins.json')) if p['ok']]
ETSY = json.load(open('raw/erank-etsy-top-listings.json'))

SHOP = {
 'money':   ('Money Planner App', 4637356268, 17.99),
 'sheet':   ('Budget Spreadsheet 2027', 4638227534, 17.99),
 'booktr':  ('Book Tracker', 4638359248, 12.99),
 'adhdbud': ('ADHD Budget Planner App', 4639097620, 10.99),
 'planner': ('ADHD Digital Planner 2027', 4639690279, 6.99),
 'journal': ('Digital Reading Journal', 4639988726, 3.99),
 'debt':    ('Debt Payoff Spreadsheet', 4640497519, 5.99),
 'savings': ('Savings Challenge Bundle', 4640517636, 3.99),
 'kawaii':  ('Kawaii Critters (12-month savings)', 4641312921, 1.99),
 'bloom':   ('Bloom (12-month savings)', 4641347511, 2.99),
}
def link(p): return f'https://www.etsy.com/listing/{SHOP[p][1]}'

# keyword -> (product key, buyer intent 1-5, relevance 1-5, pin group, etsy keyword)
# intent/relevance are OUR estimates (blue cells in the sheet, editable).
RULES = [
 (r'book tracker|reading tracker|reading log|tbr', 'booktr', 4, 5, 'book tracker spreadsheet', 'book tracker spreadsheet'),
 (r'reading challenge|reading bingo|reading goals|reading wrap', 'journal', 3, 5, 'reading challenge', 'digital reading journal'),
 (r'digital reading journal|goodnotes reading journal', 'journal', 5, 5, 'digital reading journal', 'digital reading journal'),
 (r'reading journal|book journal|book review', 'journal', 3, 5, 'reading journal ideas', 'digital reading journal'),
 (r'books to read', 'booktr', 1, 2, 'reading journal ideas', 'book tracker spreadsheet'),
 (r'dopamine', 'planner', 3, 4, 'dopamine menu', 'dopamine menu'),
 (r'brain dump', 'planner', 3, 4, 'brain dump', 'adhd digital planner'),
 (r'adhd planner|planner for adhd|adhd digital planner|adhd organization|adhd tips', 'planner', 4, 5, 'adhd digital planner', 'adhd digital planner'),
 (r'adhd budget', 'adhdbud', 4, 5, 'adhd budget planner', 'budget planner app'),
 (r'2027 planner|planner 2027|digital planner|goodnotes|ipad planner|undated', 'planner', 4, 4, '2027 digital planner', 'digital planner 2027'),
 (r'weekly planner|daily planner|productivity', 'planner', 2, 3, '2027 digital planner', 'digital planner 2027'),
 (r'habit tracker', 'planner', 3, 3, 'habit tracker', 'adhd digital planner'),
 (r'new year|goal|life reset', 'planner', 2, 3, 'new year reset', 'digital planner 2027'),
 (r'debt', 'debt', 3, 5, 'debt payoff', 'debt payoff tracker'),
 (r'12 month|monthly savings', 'bloom', 4, 5, '12 month savings challenge', '12 month savings challenge'),
 (r'kawaii|cute', 'kawaii', 2, 3, 'cute savings challenge', '12 month savings challenge'),
 (r'savings challenge|envelope|cash stuffing|saving money challenge|money saving challenge|10k|1000 savings', 'savings', 4, 5, 'savings challenge', 'savings challenge printable'),
 (r'saving money|savings tracker|how to save', 'savings', 2, 3, 'savings challenge', 'savings challenge printable'),
 (r'budget app|budget planner app', 'money', 5, 5, 'adhd budget planner', 'budget planner app'),
 (r'budget spreadsheet|google sheets budget|budget template|budget planner template', 'sheet', 4, 5, 'budget spreadsheet', 'budget spreadsheet'),
 (r'budget|budgeting', 'sheet', 3, 4, 'budget planner 2027', 'budget spreadsheet'),
]
EXCLUDE = re.compile(r'travel|wedding|teen|kids|crypto|notion|hobonichi|gothic|finch|korean|spanish|christian|spicy|kindle|classic|horror|fantasy|\bbl\b|romance|mystery|ya books|nonfiction|smarter|spring|celestial|desk|png|junk|stickers|title|2025|2026|bujo|icon|key\b|reels|black girl|celestial|black|november|christmas|cover|gif|excel template|montly|buckets|bullet|biweekly zero|i pad')

def classify(k):
    for pat, prod, intent, rel, pg, ek in RULES:
        if re.search(pat, k): return prod, intent, rel, pg, ek
    return None

MONTHS = ['202509','202510','202511','202512','202601','202602','202603','202604','202605','202606','202607','202608','202609','202610','202611']
MLAB = ['Sep 25','Oct 25','Nov 25','Dec 25','Jan 26','Feb 26','Mar 26','Apr 26','May 26','Jun 26','Jul 26','Aug 26','Sep 26','Oct 26','Nov 26']

# related-keyword suggestions: Pinterest visual annotations of the pins in the same group + eRank related terms
def suggestions(k, group):
    ann = []
    for p in PINS:
        if p['keyword'] == group:
            for a in (p.get('annot') or []):
                if a.lower() not in [x.lower() for x in ann]: ann.append(a)
    rel = [x for x in KW['usa'] if x != k and (k.split()[0] in x) and KW['usa'][x]['avg'] >= 20][:4]
    return ('eRank related: ' + ', '.join(rel) + ' | ' if rel else '') + 'Pinterest tags: ' + ', '.join(ann[:6])

def best_pin(group):
    c = [p for p in PINS if p['keyword'] == group]
    c.sort(key=lambda p: -(p['saves'] or 0))
    return c[0] if c else None

def pin_type(p):
    d = (p['domain'] or '').lower()
    if 'etsy.com' in d: return 'Etsy listing pin'
    if d.startswith('uploaded') or not d: return 'Uploaded image (no link)'
    if any(s in d for s in ['payhip', 'gumroad', 'kit.co', 'notion', 'creativefabrica']): return 'Shop page (non-Etsy)'
    return 'Blog / website'

def fmt_pin(p):
    t = (p['title'] or '').strip()
    hook = []
    if re.search(r'\bfree\b', t, re.I): hook.append('free offer')
    if re.search(r'\d', t): hook.append('number in headline')
    if re.search(r'how to|ideas|tips|things|checklist|guide|list', t, re.I): hook.append('how-to / list')
    if p['is_video']: hook.append('video')
    return ', '.join(hook) or 'product name only'

def etsy_favs(p):
    m = re.search(r'has ([\d,]+) favorites', p.get('visual') or '')
    return int(m.group(1).replace(',', '')) if m else None

def clean_visual(v):
    v = re.sub(r'This .*? item by .*? has [\d,]+ favorites from Etsy shoppers\.\s*', '', v or '')
    v = re.sub(r'Ships from .*?\.\s*Listed on [A-Za-z]{3} \d+, \d{4}\s*\|?\s*', '', v)
    return v.strip(' |')[:300]

# ---------------------------------------------------------------- styles
F = 'Arial'
H = Font(name=F, bold=True, color='FFFFFF', size=10)
HF = PatternFill('solid', fgColor='5B3A5E')
B = Font(name=F, size=10)
BL = Font(name=F, size=10, color='0000FF')
BOLD = Font(name=F, size=10, bold=True)
TITLE = Font(name=F, size=14, bold=True, color='5B3A5E')
LINK = Font(name=F, size=10, color='1155CC', underline='single')
YEL = PatternFill('solid', fgColor='FFF2CC')
GRN = PatternFill('solid', fgColor='E2EFDA')
thin = Side(style='thin', color='D9D9D9')
BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
WRAP = Alignment(wrap_text=True, vertical='top')

def header(ws, row, cols, widths):
    for i, (c, w) in enumerate(zip(cols, widths), 1):
        x = ws.cell(row, i, c); x.font = H; x.fill = HF; x.alignment = Alignment(wrap_text=True, vertical='center'); x.border = BOX
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.row_dimensions[row].height = 42
    ws.freeze_panes = ws.cell(row + 1, 2)

def put(ws, r, c, v, font=B, fill=None, fmt=None, url=None):
    x = ws.cell(r, c, v); x.font = LINK if url else font; x.border = BOX; x.alignment = WRAP
    if fill: x.fill = fill
    if fmt: x.number_format = fmt
    if url: x.hyperlink = url
    return x

wb = Workbook()

# ================================================================ Keywords
ws = wb.active; ws.title = 'Keywords'
ws['A1'] = 'Pinterest keyword opportunities: QuietWinsMoney'; ws['A1'].font = TITLE
ws['A2'] = ('Source: eRank Keyword Tool, marketplace = Pinterest, pulled 17 Dec 2026 (some rows 15 Dec 2026). Monthly values are eRank estimates of Pinterest searches. '
            'Blue cells = our judgement (buyer intent, relevance): edit them and the score updates. Black = measured data or formulas.')
ws['A2'].font = Font(name=F, size=9, italic=True); ws.merge_cells('A2:N2'); ws['A2'].alignment = WRAP; ws.row_dimensions[2].height = 30
cols = ['Keyword', 'Country', 'Trend direction (YoY, Sep–Nov)', 'Seasonality (measured peak)', 'Weekly interest', 'Monthly interest (eRank avg searches)',
        'Yearly interest (sum Dec 25–Nov 26)', 'Search suggestions (eRank related + Pinterest tags)', 'Pinterest pin URL (top-saved pin we found)',
        'Visible engagement of that pin', 'Competitor design observations', 'Etsy competitor URL (rank #1 on Etsy USA)', 'Relevant product in my store',
        'Opportunity score (0-100)',
        'Pinterest competition (eRank)', 'Buyer intent 1-5 (estimate)', 'Relevance 1-5 (estimate)', 'Volume pts (0-10)', 'Season pts (0-10)', 'Competition penalty (0-5)', 'Data source'] + MLAB
widths = [26, 8, 16, 18, 10, 12, 12, 40, 30, 20, 44, 30, 26, 11, 12, 9, 9, 8, 8, 9, 16] + [7] * 15
HR = 4
header(ws, HR, cols, widths)
MC0 = len(cols) - 15 + 1  # first month column index

rows = []
for k, v in KW['usa'].items():
    c = classify(k)
    if not c or EXCLUDE.search(k): continue
    if v['avg'] <= 1 and not v['comp']: continue
    if 'books to read' in k and k != 'books to read': continue
    rows.append((k, v, c))
# keep every keyword with measured volume or known competition; order by avg searches
rows.sort(key=lambda x: (-x[1]['avg'], -(x[1]['comp'] or 0)))

r = HR + 1
for k, v, (prod, intent, rel, group, ek) in rows:
    t = [v['trend'].get(m, 0) for m in MONTHS]
    mcol = lambda i: get_column_letter(MC0 + i)
    put(ws, r, 1, k, BOLD); put(ws, r, 2, 'USA')
    s25 = f'SUM({mcol(0)}{r}:{mcol(2)}{r})'; s26 = f'SUM({mcol(12)}{r}:{mcol(14)}{r})'
    put(ws, r, 3, f'=IF({s25}+{s26}<100,"Too thin to call",IF({s26}>1.2*{s25},"Up",IF({s26}<0.8*{s25},"Down","Flat")))')
    peak = max(range(15), key=lambda i: t[i]) if max(t) > 0 else None
    tot = sum(t[3:15]) or 1
    janshare = (t[3] + t[4]) / tot
    season = 'No measurable months' if peak is None else f'Peak {MLAB[peak]}' + (f'; Dec+Jan = {janshare:.0%} of year' if janshare >= 0.3 else '')
    put(ws, r, 4, season)
    put(ws, r, 5, 'n/a', font=Font(name=F, size=9, color='808080'))
    x = put(ws, r, 6, v['avg'], fmt='#,##0');
    if v['avg_label'] == '< 20': x.value = v['avg']; x.comment = Comment('eRank shows "< 20" for this keyword: treat as very low.', 'research')
    put(ws, r, 7, f'=SUM({mcol(3)}{r}:{mcol(14)}{r})', fmt='#,##0')
    put(ws, r, 8, suggestions(k, group))
    bp = best_pin(group)
    if bp:
        put(ws, r, 9, bp['url'], url=bp['url'])
        put(ws, r, 10, f"{bp['saves'] or 0:,} saves · {bp['repins'] or 0:,} repins · {bp['comments'] or 0} comments (pin for '{group}')")
        put(ws, r, 11, f"{pin_type(bp)}; headline: \"{(bp['title'] or '').strip()[:80]}\"; hook: {fmt_pin(bp)}; Pinterest's visual description: {clean_visual(bp['visual'])[:160]}")
    et = (ETSY.get(ek) or [None])[0]
    if et: put(ws, r, 12, et['url'], url=et['url'])
    put(ws, r, 13, f'{SHOP[prod][0]} (${SHOP[prod][2]})', url=None).hyperlink = link(prod)
    vc, sc, cc, ic, rc = 'R', 'S', 'T', 'P', 'Q'
    put(ws, r, 14, f'=ROUND(3*{vc}{r}+2.5*{sc}{r}+5*{ic}{r}+4*{rc}{r}-2*{cc}{r},0)', font=BOLD, fill=GRN)
    put(ws, r, 15, v['comp'] if v['comp'] else 'unknown', fmt='#,##0')
    put(ws, r, 16, intent, font=BL, fill=YEL); put(ws, r, 17, rel, font=BL, fill=YEL)
    put(ws, r, 18, f'=MIN(10,ROUND(LOG10(F{r}+1)*3,1))')
    put(ws, r, 19, f'=MIN(10,ROUND(LOG10({mcol(3)}{r}+{mcol(4)}{r}+1)*2.5,1))')
    put(ws, r, 20, f'=IF(ISNUMBER(O{r}),MAX(0,MIN(5,ROUND(LOG10(O{r}+1)-1,1))),2.5)')
    put(ws, r, 21, v['src'])
    for i, val in enumerate(t): put(ws, r, MC0 + i, val, fmt='#,##0')
    r += 1
LAST_USA = r - 1
# UK block
uk_note = 'eRank returned no Pinterest UK search data ("Unknown"). Pinterest Trends (UK) needs a login.'
for k, v in KW['uk'].items():
    put(ws, r, 1, k, BOLD); put(ws, r, 2, 'UK')
    put(ws, r, 3, 'Not available'); put(ws, r, 4, 'Not available'); put(ws, r, 5, 'n/a'); put(ws, r, 6, 'n/a'); put(ws, r, 7, 'n/a')
    put(ws, r, 8, uk_note)
    put(ws, r, 15, v['comp'] if v['comp'] else 'unknown', fmt='#,##0')
    put(ws, r, 21, v['src'] + ' (country=uk)')
    r += 1
ws.auto_filter.ref = f'A{HR}:{get_column_letter(len(cols))}{LAST_USA}'
r += 1
ws.cell(r, 1, 'Opportunity score formula').font = BOLD
ws.cell(r + 1, 1, 'Score = 3×Volume pts + 2.5×Season pts + 5×Buyer intent + 4×Relevance − 2×Competition penalty (max 100). '
        'Volume pts = 3×log10(avg monthly searches); Season pts = 2.5×log10(Dec 25 + Jan 26 searches), because we post for the Dec–Jan window; '
        'Competition penalty = log10(eRank Pinterest competition) − 1, or 2.5 when unknown. The score is an estimate to sort ideas, not a forecast.').font = Font(name=F, size=9)
ws.merge_cells(start_row=r + 1, start_column=1, end_row=r + 1, end_column=14); ws.cell(r + 1, 1).alignment = WRAP; ws.row_dimensions[r + 1].height = 40
for rr in range(HR + 1, LAST_USA + 1): ws.row_dimensions[rr].height = 60

# ================================================================ Competitor Pins
wp = wb.create_sheet('Competitor Pins')
wp['A1'] = 'Competitor pins: public Pinterest pin pages'; wp['A1'].font = TITLE
wp['A2'] = ('Pins were found with domain-filtered web search, then each public pin page on www.pinterest.com was opened on 17 Dec 2026 and its own data read: '
            'saves, repins, comments, created date, link domain, dominant colour and Pinterest\'s own visual description of the image. We did not view the images; '
            'design notes come from Pinterest\'s visual description and the headline.')
wp['A2'].font = Font(name=F, size=9, italic=True); wp.merge_cells('A2:N2'); wp['A2'].alignment = WRAP; wp.row_dimensions[2].height = 40
pc = ['Search keyword', 'Pin URL', 'Headline (pin title)', 'Saves', 'Repins', 'Comments', 'Created', 'Pin type', 'Links to', 'Headline hook',
      'Dominant colour', 'Pinterest visual description (design)', 'Etsy favourites shown on pin', 'Pinterest related tags', 'Pinner followers', 'Video?']
header(wp, 4, pc, [20, 30, 36, 9, 9, 9, 12, 18, 22, 18, 10, 50, 11, 34, 10, 7])
from email.utils import parsedate_to_datetime
r = 5
for p in sorted(PINS, key=lambda p: (p['keyword'], -(p['saves'] or 0))):
    put(wp, r, 1, p['keyword']); put(wp, r, 2, p['url'], url=p['url']); put(wp, r, 3, (p['title'] or '').strip())
    put(wp, r, 4, p['saves'] or 0, fmt='#,##0'); put(wp, r, 5, p['repins'] or 0, fmt='#,##0'); put(wp, r, 6, p['comments'] or 0)
    try: put(wp, r, 7, parsedate_to_datetime(p['created']).replace(tzinfo=None), fmt='yyyy-mm-dd')
    except Exception: put(wp, r, 7, p['created'] or '')
    put(wp, r, 8, pin_type(p)); put(wp, r, 9, p['domain'] or ''); put(wp, r, 10, fmt_pin(p))
    col = p['color'] or ''
    x = put(wp, r, 11, col)
    if re.fullmatch(r'#[0-9a-fA-F]{6}', col): x.fill = PatternFill('solid', fgColor=col[1:])
    put(wp, r, 12, clean_visual(p['visual'])); put(wp, r, 13, etsy_favs(p), fmt='#,##0')
    put(wp, r, 14, ', '.join(p.get('annot') or [])); put(wp, r, 15, p.get('pinner_followers'), fmt='#,##0'); put(wp, r, 16, 'yes' if p['is_video'] else 'no')
    wp.row_dimensions[r].height = 48
    r += 1
PL = r - 1
wp.auto_filter.ref = f'A4:P{PL}'
r += 1
wp.cell(r, 1, 'Summary by pin type (formulas)').font = BOLD
put(wp, r + 1, 1, 'Pin type', BOLD); put(wp, r + 1, 2, 'Pins', BOLD); put(wp, r + 1, 3, 'Average saves', BOLD); put(wp, r + 1, 4, 'Max saves', BOLD)
for i, t in enumerate(['Etsy listing pin', 'Blog / website', 'Uploaded image (no link)', 'Shop page (non-Etsy)']):
    rr = r + 2 + i
    put(wp, rr, 1, t); put(wp, rr, 2, f'=COUNTIF($H$5:$H${PL},A{rr})')
    put(wp, rr, 3, f'=IFERROR(AVERAGEIF($H$5:$H${PL},A{rr},$D$5:$D${PL}),0)', fmt='#,##0')
    put(wp, rr, 4, f'=SUMPRODUCT(MAX(($H$5:$H${PL}=A{rr})*$D$5:$D${PL}))', fmt='#,##0')
rr = r + 6
put(wp, rr, 1, 'Headline has "free"'); put(wp, rr, 2, f'=COUNTIF($J$5:$J${PL},"*free*")'); put(wp, rr, 3, f'=IFERROR(AVERAGEIF($J$5:$J${PL},"*free*",$D$5:$D${PL}),0)', fmt='#,##0')
put(wp, rr + 1, 1, 'Headline is how-to / list'); put(wp, rr + 1, 2, f'=COUNTIF($J$5:$J${PL},"*how-to*")'); put(wp, rr + 1, 3, f'=IFERROR(AVERAGEIF($J$5:$J${PL},"*how-to*",$D$5:$D${PL}),0)', fmt='#,##0')
put(wp, rr + 2, 1, 'Headline = product name only'); put(wp, rr + 2, 2, f'=COUNTIF($J$5:$J${PL},"product name only")'); put(wp, rr + 2, 3, f'=IFERROR(AVERAGEIF($J$5:$J${PL},"product name only",$D$5:$D${PL}),0)', fmt='#,##0')
put(wp, rr + 3, 1, 'All pins'); put(wp, rr + 3, 2, f'=COUNTA($B$5:$B${PL})'); put(wp, rr + 3, 3, f'=AVERAGE($D$5:$D${PL})', fmt='#,##0'); put(wp, rr + 3, 4, f'=MAX($D$5:$D${PL})', fmt='#,##0')
SUMROW = r

# ================================================================ Etsy competitors
we = wb.create_sheet('Etsy Competitors')
we['A1'] = 'Etsy competitors: top-ranked listings per keyword (Etsy USA search)'; we['A1'].font = TITLE
we['A2'] = 'Source: eRank "keyword top listings", Etsy USA, 17 Dec 2026. Rank = Etsy search order at that moment. Prices are in the currency eRank returned (the shopper\'s view can differ).'
we['A2'].font = Font(name=F, size=9, italic=True); we.merge_cells('A2:J2')
ec = ['Etsy keyword', 'Rank', 'Listing title', 'Shop', 'Price', 'Currency', 'Listing URL', 'Our matching product', 'Our price (USD)', 'Positioning notes (from title)']
header(we, 4, ec, [22, 6, 60, 20, 8, 8, 34, 26, 9, 40])
MAPE = {'adhd digital planner': 'planner', 'digital planner 2027': 'planner', 'dopamine menu': 'planner', 'digital reading journal': 'journal',
        'book tracker spreadsheet': 'booktr', 'budget spreadsheet': 'sheet', 'debt payoff tracker': 'debt', 'savings challenge printable': 'savings',
        '12 month savings challenge': 'bloom', 'budget planner app': 'adhdbud'}
def notes(t):
    n = []
    tl = t.lower()
    for w, lab in [('adhd', 'ADHD angle'), ('2027', 'dated 2027'), ('undated', 'undated'), ('dark', 'dark mode'), ('goodnotes', 'GoodNotes'), ('android', 'Android'),
                   ('google sheets', 'Google Sheets'), ('excel', 'Excel'), ('offline', 'offline'), ('subscription', 'no-subscription claim'), ('a6', 'A6 binder'),
                   ('printable', 'printable'), ('hyperlink', 'hyperlinked'), ('bundle', 'bundle'), ('snowball', 'snowball/avalanche'), ('paycheck', 'paycheck budget'),
                   ('tbr', 'TBR'), ('series', 'series tracker'), ('stats', 'yearly stats'), ('cute', 'cute style'), ('coach', 'authority claim (coach)')]:
        if w in tl: n.append(lab)
    return ', '.join(n)
r = 5
for k, ls in ETSY.items():
    for L in ls:
        put(we, r, 1, k); put(we, r, 2, L['rank']); put(we, r, 3, L['title']); put(we, r, 4, L['shop_name'])
        put(we, r, 5, L['price'], fmt='0.00'); put(we, r, 6, L['currency_code']); put(we, r, 7, L['url'], url=L['url'])
        p = MAPE[k]; x = put(we, r, 8, SHOP[p][0]); x.hyperlink = link(p); x.font = LINK
        put(we, r, 9, SHOP[p][2], fmt='0.00'); put(we, r, 10, notes(L['title']))
        r += 1
we.auto_filter.ref = f'A4:J{r-1}'

# ================================================================ Top 15
TOP = json.load(open('top15.json'))
wt = wb.create_sheet('Top 15')
wt['A1'] = 'Top 15 Pinterest opportunities: ranked pin concepts'; wt['A1'].font = TITLE
wt['A2'] = 'Score = the keyword\'s Opportunity score on the Keywords sheet (live formula lookup). Concepts follow the save patterns measured on the Competitor Pins sheet.'
wt['A2'].font = Font(name=F, size=9, italic=True); wt.merge_cells('A2:J2')
tc = ['Rank', 'Main keyword', 'Score', 'Avg monthly searches (USA)', 'Dec 25 + Jan 26 searches', 'Why this one (evidence)', 'Pin concept', 'Supporting keywords for title/description', 'Etsy product to link', 'Product URL']
header(wt, 4, tc, [6, 22, 8, 11, 11, 54, 50, 36, 24, 30])
r = 5
for i, T in enumerate(TOP, 1):
    put(wt, r, 1, i, BOLD); put(wt, r, 2, T['kw'], BOLD)
    rng = f'Keywords!$A${HR+1}:$A${LAST_USA}'
    put(wt, r, 3, f'=INDEX(Keywords!$N${HR+1}:$N${LAST_USA},MATCH(B{r},{rng},0))', BOLD, GRN)
    put(wt, r, 4, f'=INDEX(Keywords!$F${HR+1}:$F${LAST_USA},MATCH(B{r},{rng},0))', fmt='#,##0')
    dcol, jcol = get_column_letter(MC0 + 3), get_column_letter(MC0 + 4)
    put(wt, r, 5, f'=INDEX(Keywords!${dcol}${HR+1}:${dcol}${LAST_USA},MATCH(B{r},{rng},0))+INDEX(Keywords!${jcol}${HR+1}:${jcol}${LAST_USA},MATCH(B{r},{rng},0))', fmt='#,##0')
    put(wt, r, 6, T['why']); put(wt, r, 7, T['concept']); put(wt, r, 8, T['support'])
    put(wt, r, 9, SHOP[T['prod']][0]); put(wt, r, 10, link(T['prod']), url=link(T['prod']))
    wt.row_dimensions[r].height = 110
    r += 1
wt.freeze_panes = 'C5'

# ================================================================ Sources & Limits
wl = wb.create_sheet('Sources & Limits')
wl['A1'] = 'Sources, method and limits'; wl['A1'].font = TITLE
wl.column_dimensions['A'].width = 28; wl.column_dimensions['B'].width = 110
items = [
 ('Research date', '17 December 2026 (some eRank rows 15 Dec 2026, marked in the Data source column).'),
 ('Pinterest search volume (USA)', 'eRank Keyword Tool with marketplace = Pinterest, country = USA: average monthly searches, clicks, competition, and month-by-month estimates Sep 2025 – Nov 2026. These are eRank estimates, not Pinterest\'s own numbers.'),
 ('Pinterest UK', 'LIMIT: eRank returned "Unknown" for every Pinterest UK metric (20 core keywords tested). Only "reading journal" had a UK competition figure (75,481). No UK volume or trend is reported here.'),
 ('Pinterest Trends (trends.pinterest.com)', 'LIMIT: needs a logged-in Pinterest account. Not used. If you log in yourself and send screenshots (USA and UK, 12-month view), we can add real Pinterest Trends curves. We never ask for a password.'),
 ('Pinterest search results page', 'LIMIT: the search page builds its results with JavaScript after login, so it cannot be read here. We found pins through web search restricted to pinterest.com instead.'),
 ('Competitor pins', '83 pin URLs found, 78 pin pages read (5 did not load). Saves, repins, comments, created date, link domain, dominant colour and Pinterest\'s visual description come from each public pin page. We did not look at the pin images themselves.'),
 ('Etsy competitors', 'eRank "top listings" for 10 product keywords, Etsy USA, top 8 each (80 listings). Etsy.com itself is not reachable from this workspace.'),
 ('Not used', 'No sales numbers, no private analytics, no data from our Pinterest or Etsy accounts. The Pinterest Trends typeahead was not accessed.'),
 ('Measured vs estimate', 'Measured: eRank values, pin saves/repins/comments, Etsy ranks and prices. Observation: design notes (from Pinterest\'s visual descriptions and headlines). Estimate: buyer intent, relevance, opportunity score (blue cells, editable).'),
 ('Trend direction', 'Compares eRank Pinterest searches for Sep–Nov 2026 against Sep–Nov 2025 (Up = +20% or more, Down = −20% or more). eRank monthly values are spiky; below 100 searches in total we say "Too thin to call".'),
 ('Weekly interest', 'Not available: eRank gives monthly numbers only, and Pinterest Trends (weekly) needs a login.'),
]
for i, (a, b) in enumerate(items, 3):
    wl.cell(i, 1, a).font = BOLD; c = wl.cell(i, 2, b); c.font = B; c.alignment = WRAP; wl.row_dimensions[i].height = 45
wl.cell(15, 1, 'Raw files').font = BOLD
wl.cell(15, 2, 'raw/erank-pinterest-keywords.json · raw/pinterest-public-pins.json · raw/erank-etsy-top-listings.json · raw/pinurls.txt · raw/fetchpins.py · raw/parsepin.py').font = B

wb.move_sheet('Top 15', offset=-3)
wb.save('Pinterest_Research.xlsx')
print('keywords USA', LAST_USA - HR, 'pins', PL - 4)
