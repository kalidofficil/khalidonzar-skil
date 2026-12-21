from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.table import Table, TableStyleInfo
from openpyxl.formatting.rule import ColorScaleRule

OUT = '/home/user/khalidonzar-skil/etsy-shop/research/winning-products/winning-products-2026-12-21.xlsx'
F = 'Arial'
H = Font(name=F, bold=True, color='FFFFFF', size=10)
HF = PatternFill('solid', fgColor='3B2A4A')
B = Font(name=F, size=10)
BB = Font(name=F, size=10, bold=True)
BLUE = Font(name=F, size=10, color='0000FF')
T = Font(name=F, size=14, bold=True, color='3B2A4A')
NOTE = Font(name=F, size=9, italic=True, color='666666')
thin = Side(style='thin', color='DDDDDD')
BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
WR = Alignment(wrap_text=True, vertical='top')

def header(ws, row, cols):
    for i, c in enumerate(cols, 1):
        x = ws.cell(row=row, column=i, value=c)
        x.font, x.fill, x.alignment, x.border = H, HF, Alignment(wrap_text=True, vertical='center'), BOX

wb = Workbook()

# ---------------- Top 10 ----------------
ws = wb.active
ws.title = 'Top 10'
ws['A1'] = 'QuietWinsMoney: top 10 product ideas in our niche (research 2026-12-21)'
ws['A1'].font = T
ws['A2'] = ('Scores are our judgement (0 = bad, 3 = great) from the measured data in the other sheets. '
            'Blue numbers are inputs: change a score and Total and Rank update.')
ws['A2'].font = NOTE
cols = ['Rank', 'Product idea', 'Format', 'Main keyword', 'Searches / mo (eRank)', 'Competing listings (eRank)', 'KD (eRank)',
        'Best seller now: est. sales / mo (ProfitTree)', 'Its listing age (ProfitTree)', 'New listings selling? (evidence)',
        'Demand 0-3', 'Low competition 0-3', 'New listings sell 0-3', 'Gap / fits our shop 0-3', 'Season timing 0-3', 'Total /15',
        'Do we have it?', 'Next step']
header(ws, 4, cols)
rows = [
 ['ADHD Cleaning Planner bundle', 'Printable PDF + GoodNotes', 'cleaning schedule', 1428, 12448, 47, 128, 8,
  'ADHD cleaning bundle, age 8: 128/mo; editable cleaning schedule, age 12: 39/mo',
  2, 3, 3, 3, 3, 'No', 'Build first. Room-by-room + daily/weekly/monthly + chore chart, ADHD-friendly. Peak Jan-Mar.'],
 ['Debt Payoff Tracker (snowball + avalanche)', 'Google Sheets / Excel', 'debt payoff tracker', 2206, 6874, 25, 120, 21,
  'Age 13-15 listings: 45-75/mo; Dec 2025 peak 4,720 searches on "debt tracker"',
  2, 3, 2, 2, 3, 'Yes (Debt Payoff Spreadsheet 4640497519)', 'Improve listing now: title/tags with "debt snowball", thumbnail, Jan push on Pinterest.'],
 ['ADHD Life Planner App (all-in-one)', 'Offline web app (HTML)', 'adhd planner', 6040, 36504, 39, 287, 3,
  'Budget app age 3: 287/mo at $15.99; life planner app age 2: 136/mo at $32.45',
  3, 2, 3, 2, 2, 'Partly (Money Planner App, ADHD Budget App)', 'Bundle our apps into one ADHD life app: tasks, habits, brain dump, budget.'],
 ['2027 Vision Board Kit', 'Printable + GoodNotes stickers', 'vision board', 2693, 36239, 56, 60, 20,
  'Vision board kit 2027, age 0: 45/mo; manifestation board age 12-13: 42/mo',
  3, 2, 2, 2, 3, 'Partly (Vision Planner app)', 'Fast win before end of Jan: our own images only (no copied photos).'],
 ['2027 Friday Savings Challenge (single)', 'Printable PDF (A6 + Letter)', 'savings challenge', 2388, 95032, 80, 117, 1,
  'Friday challenge age 1: 117/mo; 4 more listings age 1-3: 52-65/mo',
  3, 0, 3, 2, 3, 'Bundle yes (4640517636); single no', 'Pull the Friday challenge out as a cheap single listing that points to the bundle.'],
 ['ADHD Brain Dump pages', 'Printable + GoodNotes', 'brain dump', 1479, 31625, 67, 52, 7,
  'Brain dump printable age 7: 52/mo; emotional brain dump age 2: 42/mo',
  2, 2, 2, 3, 1, 'Pages inside planner only', 'Small listing from our planner pages; add a night-time version.'],
 ['Movie & TV Journal (digital, dark mode)', 'GoodNotes PDF', 'movie journal', 338, 8461, 70, 36, 37,
  'Market is small (72 listings, ~498 sales/mo); a $9.26 sheet age 3 sells 26/mo',
  1, 2, 2, 3, 2, 'No (reuse Reading Journal design)', 'Reuse the reading journal kit: watchlist, reviews, ratings. Low effort.'],
 ['ADHD Habit Tracker spreadsheet', 'Google Sheets', 'habit tracker', 4218, 152834, 78, 170, 23,
  'Habit tracker sheet age 23: 170/mo but at $0.50 sale price',
  3, 1, 1, 2, 3, 'No', 'Only with a clear angle (ADHD, dark mode). Price war at the top.'],
 ['Medication & Symptom Tracker', 'Printable + Google Sheets', 'medication tracker', 779, 23050, 74, 61, 30,
  'Age 11-13 listings: 33-42/mo; steady searches all year',
  1, 2, 2, 2, 2, 'No', 'Plain tracker only. No medical claims, no health advice.'],
 ['Home Management Binder (ADHD)', 'Printable PDF', 'home binder', '<20', None, None, 96, 22,
  'Binder at $18 (age 22): 96/mo, found in the cleaning-schedule search',
  1, 2, 1, 2, 2, 'No', 'Premium tier of the Cleaning Planner later (cleaning + meals + bills).'],
]
r0 = 5
for i, row in enumerate(rows):
    r = r0 + i
    vals = [None] + row[:9] + row[9:14] + [None] + row[14:]
    for c, v in enumerate(vals, 1):
        cell = ws.cell(row=r, column=c, value=v)
        cell.font, cell.border, cell.alignment = B, BOX, WR
    for c in range(11, 16):
        ws.cell(row=r, column=c).font = BLUE
        ws.cell(row=r, column=c).alignment = Alignment(horizontal='center', vertical='top')
    ws.cell(row=r, column=16, value=f'=SUM(K{r}:O{r})').font = BB
    ws.cell(row=r, column=16).alignment = Alignment(horizontal='center', vertical='top')
    ws.cell(row=r, column=1, value=f'=RANK(P{r},$P${r0}:$P${r0+len(rows)-1})+COUNTIF($P${r0}:P{r},P{r})-1').font = BB
    ws.cell(row=r, column=1).alignment = Alignment(horizontal='center', vertical='top')
    for c in (5, 6, 8):
        ws.cell(row=r, column=c).number_format = '#,##0'
rl = r0 + len(rows) - 1
ws.conditional_formatting.add(f'P{r0}:P{rl}', ColorScaleRule(start_type='num', start_value=6, start_color='F8D7DA',
                                                             mid_type='num', mid_value=10, mid_color='FFF3CD',
                                                             end_type='num', end_value=15, end_color='C8E6C9'))
n = rl + 2
notes = [
 'How to read: Searches and competing listings are eRank figures (Etsy, avg per month, Sep 2025 - Nov 2026). '
 'Sales per month and listing age are ProfitTree ESTIMATES, not real Etsy data.',
 'Listing age is the number ProfitTree shows; it looks like months (new 2027 listings show 0-3), but ProfitTree does not say the unit.',
 'Rank ties are broken by row order. Many top sellers use big "sale" prices; we do not copy that (no fake discounts).',
]
for k, t in enumerate(notes):
    ws.cell(row=n + k, column=2, value=t).font = NOTE
widths = [6, 30, 20, 18, 11, 12, 7, 13, 10, 38, 8, 10, 9, 9, 8, 8, 22, 46]
for i, w in enumerate(widths, 1):
    ws.column_dimensions[get_column_letter(i)].width = w
ws.row_dimensions[4].height = 48
ws.freeze_panes = 'C5'

# ---------------- Keywords ----------------
kw = wb.create_sheet('Keywords (eRank)')
kw['A1'] = 'eRank keyword data, pulled 2026-12-21 (measured by eRank, Etsy US)'
kw['A1'].font = T
header(kw, 3, ['Keyword', 'Avg searches / mo', 'Competing listings', 'Keyword difficulty', 'Nov 2026 searches', 'Peak month (searches)', 'Notes'])
K = [
 ('digital planner', 19188, 916330, 84, None, None, ''),
 ('wedding planner', 7445, 89610, 54, None, None, 'Outside our brand'),
 ('budget planner', 6615, 117929, 63, None, 'Jan (8,740)', ''),
 ('adhd planner', 6040, 36504, 39, None, 'May 2026 (10,740)', ''),
 ('habit tracker', 4218, 152834, 78, None, 'Jan (8,720)', ''),
 ('digital stickers', 3922, 565447, 100, None, None, ''),
 ('weekly planner', 3314, 207368, 90, 1200, 'Apr 2026 (7,730)', ''),
 ('meal planner', 2918, 129167, 82, None, None, ''),
 ('vision board', 2693, 36239, 56, None, 'Nov-Jan (~7,700)', ''),
 ('reading journal', 2518, 77431, 74, None, 'Dec (7,730)', ''),
 ('savings challenge', 2388, 95032, 80, 2330, 'Nov 2025 (5,720)', ''),
 ('debt payoff tracker', 2206, 6874, 25, 3210, 'Dec/Jan (4,720)', 'Best demand vs competition'),
 ('fitness planner', 2091, 67094, 75, None, 'Jan (3,720)', ''),
 ('gratitude journal', 2012, 68468, 77, None, None, ''),
 ('book tracker', 1906, 91877, 84, None, None, ''),
 ('travel planner', 1883, 88301, 84, None, None, ''),
 ('teacher planner', 1864, 60718, 76, None, 'May', ''),
 ('student planner', 1788, 88983, 85, None, None, ''),
 ('bill tracker', 1725, 74432, 82, None, None, ''),
 ('brain dump', 1479, 31625, 67, None, None, ''),
 ('digital journal', 1455, 815493, 100, None, None, ''),
 ('prayer journal', 1434, 69849, 84, None, None, ''),
 ('cleaning schedule', 1428, 12448, 47, None, 'Apr (3,720)', ''),
 ('chore chart', 1346, 64964, 84, None, None, ''),
 ('2027 planner', 1121, 264055, 100, 2520, 'Oct 2026 (4,680)', 'Rising since May 2026'),
 ('debt tracker', 1040, 74185, 93, 10, 'Dec 2025 (4,720)', ''),
 ('cash envelopes', 883, 47381, 86, 1140, 'Jan 2026 (2,470)', ''),
 ('paycheck budget', 865, 40303, 83, None, None, ''),
 ('symptom tracker', 812, 18685, 68, 10, 'Sep 2025 (4,400)', ''),
 ('mood tracker', 799, 39862, 85, None, None, ''),
 ('savings tracker', 788, 137029, 100, None, None, ''),
 ('medication tracker', 779, 23050, 74, 1130, 'Apr 2026 (1,200)', 'Steady most months'),
 ('goal planner', 772, 185792, 100, None, None, ''),
 ('bible study journal', 705, 33822, 84, None, None, ''),
 ('cleaning planner', 432, 28308, 91, 10, 'Nov 2025 (1,520)', ''),
 ('pregnancy planner', 361, 12572, 77, 1510, None, ''),
 ('movie journal', 338, 8461, 70, None, 'Dec (2,710)', ''),
 ('ramadan planner', 329, 7959, 69, 1270, 'Jan 2026 (2,640)', 'Ramadan 2027 starts ~Feb 8'),
 ('goodnotes stickers', 253, 80284, 100, None, None, ''),
 ('visual schedule', 236, 27062, 100, None, None, ''),
 ('debt snowball tracker', 227, 24859, 100, 10, 'Dec 2025 (1,180)', ''),
 ('sinking funds tracker', 196, 31367, 100, None, None, ''),
 ('wedding budget', 180, 36498, 100, 0, 'Mar/Jul 2026 (1,060)', ''),
 ('adhd journal', 148, 13492, 98, 10, None, ''),
 ('dopamine menu', 146, 311, 16, None, None, 'Tiny but almost no competition'),
 ('digital wedding planner', 146, 21797, 100, 10, 'Sep 2026 (1,150)', ''),
 ('100 envelope challenge', 120, 4346, 78, 10, 'Jan 2026 (1,170)', ''),
 ('adhd budget', 120, 2540, 66, 120, 'Apr 2026 (1,150)', ''),
 ('adhd cleaning schedule', 112, 3488, 75, 0, 'May 2026 (1,270)', ''),
 ('adhd workbook', 93, 3692, 80, 10, None, ''),
 ('baby tracker', 77, 18589, 100, 10, None, ''),
 ('recipe book template', 27, None, None, None, None, ''),
 ('postpartum planner', 23, 1392, 89, 0, None, ''),
 ('self care journal', '<20', 77864, None, None, None, ''),
 ('adhd cleaning checklist', '<20', 3932, None, None, None, ''),
 ('adhd chore chart', '<20', 3734, None, None, None, ''),
 ('routine chart', '<20', None, None, None, None, ''),
 ('home binder', '<20', None, None, None, None, ''),
 ('no spend challenge', '<20', 3211, 100, None, None, ''),
 ('plant care journal', '<20', 1568, 100, None, None, ''),
]
for i, row in enumerate(K):
    r = 4 + i
    for c, v in enumerate(row, 1):
        cell = kw.cell(row=r, column=c, value=v)
        cell.font, cell.border = B, BOX
        if c in (2, 3, 5):
            cell.number_format = '#,##0'
last = 3 + len(K)
tab = Table(displayName='Keywords', ref=f'A3:G{last}')
tab.tableStyleInfo = TableStyleInfo(name='TableStyleLight9', showRowStripes=True)
kw.add_table(tab)
kw.cell(row=last + 2, column=1, value='Blank = eRank gave no figure for that column in our pull. "<20" = fewer than 20 searches a month.').font = NOTE
for i, w in enumerate([26, 14, 16, 12, 14, 22, 32], 1):
    kw.column_dimensions[get_column_letter(i)].width = w
kw.freeze_panes = 'A4'

# ---------------- Competitors ----------------
cp = wb.create_sheet('Best sellers (ProfitTree)')
cp['A1'] = 'Top digital listings per keyword: ProfitTree ESTIMATES, pulled 2026-12-21'
cp['A1'].font = T
header(cp, 3, ['Keyword searched', 'Listing (short)', 'Shop', 'Price $', 'Est. sales / mo', 'Est. revenue / mo $', 'Listing age', 'Reviews', 'Link'])
C = [
 ('debt payoff tracker', 'Debt snowball calculator, Google Sheets', 'PlanOrganizedCo', 3.38, 120, 405.6, 21, 153, 1867491346),
 ('debt payoff tracker', 'Debt snowball / avalanche calculator', 'MyProductiveLifeCo', 8.88, 101, 896.88, 50, 1040, 1332624229),
 ('debt payoff tracker', 'Debt payoff tracker, snowball avalanche', 'JrenDigital', 8.65, 84, 726.6, 28, 655, 1762787854),
 ('debt payoff tracker', 'Paycheck budget + debt bundle', 'ComputedPlanning', 12.47, 75, 935.25, 15, 61, 4368511100),
 ('cleaning schedule', 'ADHD cleaning planner bundle (Canva)', 'LinkDigitalStudio', 8.5, 128, 1088, 8, 57, 4489996178),
 ('cleaning schedule', 'Home management binder', 'khdigitaldesignsco', 18, 96, 1728, 22, 48, 1868543961),
 ('cleaning schedule', 'Editable cleaning planner', 'SimplyMinimalDigital', 2.97, 80, 237.6, 24, 436, 1826831428),
 ('cleaning schedule', 'ADHD editable cleaning schedule', 'BaileysWonderland', 2.99, 39, 116.61, 12, 27, 4424561599),
 ('adhd planner', 'ADHD budget planner browser app', 'MasterMoneyBudget', 15.99, 287, 4589.13, 3, 53, 4571744366),
 ('adhd planner', 'Habit tracker spreadsheet', 'ProductivePenguinCo', 1.24, 170, 210.8, 23, 91, 1860122165),
 ('adhd planner', 'ADHD life planner app, all in one', 'FrameworkPlanningCo', 32.45, 136, 4413.2, 2, 15, 4599889742),
 ('adhd planner', '2027 ADHD digital planner', 'TwinklePlanners', 2.98, 99, 295.02, 18, 24, 4327974223),
 ('vision board', 'reMarkable notebook incl. vision board', 'StudioPiksels', 11.22, 60, 673.2, 20, 80, 1883107676),
 ('vision board', 'Vision board kit, 2027 collage stickers', 'PixelMystic', 2.75, 45, 123.75, 0, 3, 4631749342),
 ('vision board', '2027 manifestation board printable', 'BoomCraftz', 7.45, 42, 312.9, 13, 41, 4401062046),
 ('medication tracker', 'Medication log printable', 'BumbleBeeTemplateCo', 2.45, 61, 149.45, 30, 73, 1753469055),
 ('medication tracker', 'Daily medication tracker', 'DigiPlannerLab', 2.7, 55, 148.5, 16, 51, 4344896137),
 ('medication tracker', 'Symptom & wellness tracker sheet', 'HeyMorning', 17.98, 36, 647.28, 26, 48, 1804606255),
 ('brain dump', '2027 digital planner app', 'ThePlanParlour', 45.13, 120, 5415.6, 1, 10, 4618258933),
 ('brain dump', 'Brain dump to-do printable', 'PixelTemplateKing', 3, 52, 156, 7, 18, 4498329841),
 ('brain dump', 'Emotional brain dump printable', 'NanZieStudio', 3.59, 42, 150.78, 2, 3, 4590990650),
 ('savings challenge', '2027 Friday savings challenge', 'MindfulMamaBudgets', 2.97, 117, 347.49, 1, 11, 4623137453),
 ('savings challenge', '2027 Friday savings challenge A6', 'CaffeinatedDigitals', 0.99, 65, 64.35, 2, 5, 4589858313),
 ('savings challenge', '2027 savings challenge bundle', 'WhimsicalArtGraphics', 1.99, 60, 119.4, 3, 7, 4585418339),
 ('movie journal', 'Christmas movies list page', 'LittleBirdieCanada', 1.39, 36, 50.04, 37, 46, 1588672776),
 ('movie journal', 'Movie & TV tracker Google Sheets', 'Evelibrary', 9.26, 26, 240.76, 3, 3, 4581982465),
 ('movie journal', 'Movie & TV journal bundle (41 trackers)', 'LittleBirdieCanada', 14.58, 18, 262.44, 10, 19, 4456188148),
]
for i, row in enumerate(C):
    r = 4 + i
    vals = list(row[:8]) + [f'https://www.etsy.com/listing/{row[8]}']
    for c, v in enumerate(vals, 1):
        cell = cp.cell(row=r, column=c, value=v)
        cell.font, cell.border = B, BOX
    cp.cell(row=r, column=4).number_format = '$#,##0.00'
    cp.cell(row=r, column=6).number_format = '$#,##0'
    cp.cell(row=r, column=9).hyperlink = vals[8]
last = 3 + len(C)
tab2 = Table(displayName='BestSellers', ref=f'A3:I{last}')
tab2.tableStyleInfo = TableStyleInfo(name='TableStyleLight9', showRowStripes=True)
cp.add_table(tab2)
m = last + 2
cp.cell(row=m, column=1, value='Market totals per keyword (ProfitTree, digital listings only)').font = BB
header(cp, m + 1, ['Keyword', 'Listings', 'Shops', 'Est. sales / mo (all)', 'Est. revenue / mo $ (all)', 'Avg sales per listing', 'Niche score'])
M = [('adhd planner', 1096, 623, 8750, 95336.62, 38), ('savings challenge', 1416, 399, 8166, 30936.26, 38),
     ('debt payoff tracker', 284, 222, 2391, 22240.93, 43), ('vision board', 301, 213, 2063, 13802.96, 43),
     ('cleaning schedule', 247, 182, 2014, 13582.68, 45), ('brain dump', 187, 127, 1427, 20625.35, 45),
     ('medication tracker', 174, 154, 1190, 6126.82, 46), ('movie journal', 72, 51, 498, 2151.25, 50)]
for i, (k, l, s, ms, mr, ns) in enumerate(M):
    r = m + 2 + i
    for c, v in enumerate([k, l, s, ms, mr, f'=D{r}/B{r}', ns], 1):
        cell = cp.cell(row=r, column=c, value=v)
        cell.font, cell.border = B, BOX
    cp.cell(row=r, column=2).number_format = '#,##0'
    cp.cell(row=r, column=4).number_format = '#,##0'
    cp.cell(row=r, column=5).number_format = '$#,##0'
    cp.cell(row=r, column=6).number_format = '0.0'
cp.cell(row=m + 2 + len(M) + 1, column=1,
        value='All sales and revenue figures are ProfitTree estimates. Prices are what ProfitTree saw, often a sale price.').font = NOTE
for i, w in enumerate([20, 38, 22, 9, 12, 14, 10, 9, 42], 1):
    cp.column_dimensions[get_column_letter(i)].width = w
cp.freeze_panes = 'A4'

# ---------------- Sources ----------------
so = wb.create_sheet('Sources & limits')
so['A1'] = 'Sources and limits'
so['A1'].font = T
lines = [
 ('eRank (Pro), bulk keyword stats', '60 keywords, pulled 2026-12-21. Avg searches and trend are eRank figures for Etsy, Sep 2025 - Nov 2026.'),
 ('ProfitTree (Free plan), product finder', '8 searches x 10 credits = 80 of 200 weekly credits. Digital listings only, top 10 by est. monthly sales.'),
 ('What is measured', 'Search counts, competing listings, keyword difficulty (eRank).'),
 ('What is an estimate', 'Monthly sales, revenue, niche score, listing age (ProfitTree). Etsy does not publish sales per listing.'),
 ('Not used', 'EverBee (no balance), CraftRank (no live allowance until 2027-01-06), Pinterest data (not available to us).'),
 ('Scores', 'Our own 0-3 judgement per column on the Top 10 sheet. Change the blue numbers to re-rank.'),
 ('Rules', 'We build our own designs only. No copied titles, images or wording from these listings. No medical claims.'),
]
for i, (a, b) in enumerate(lines):
    so.cell(row=3 + i, column=1, value=a).font = BB
    so.cell(row=3 + i, column=2, value=b).font = B
    so.cell(row=3 + i, column=2).alignment = WR
so.column_dimensions['A'].width = 36
so.column_dimensions['B'].width = 100

wb.save(OUT)
print(OUT)
