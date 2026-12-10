"""
build_spreadsheet.py: makes the Cozy Paycheck Budget 2027 spreadsheet (QuietWinsMoney)

    python3 build_spreadsheet.py                 # buyer copy, Blush theme
    python3 build_spreadsheet.py --theme night   # buyer copy, Cozy Night (dark) theme
    python3 build_spreadsheet.py --today 2027-01-15 --out preview.xlsx
                                                 # pretends today is 15 Jan 2027 (for mockups/tests)

Only Excel-2007-era functions (SUMIFS, SUMPRODUCT, INDEX, MATCH, COUNTIF, EDATE, EOMONTH,
CHOOSE, REPT), so the same file works in Google Sheets, Excel and LibreOffice.
Conditional formatting only looks at cells on its own tab (Google Sheets needs that).

How the paycheck math works
  * Paydays come from Start Here: first payday + how often you are paid.
    Weekly = every 7 days, Every 2 weeks = every 14 days, Monthly = same date each month,
    Twice a month = the 15th and the last day of each month.
  * A paycheck "covers" the days from its payday to the day before the next payday.
  * Bills due in that window (by due day of the month) are taken from that paycheck.
  * Savings jars take the same amount from every paycheck.
  * Ready to spend = paycheck - bills due - savings jars.  Left = ready to spend - what you logged.
"""
import argparse
import datetime as dt
import os

from openpyxl import Workbook
from openpyxl.chart import BarChart, Reference
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter as L
from openpyxl.worksheet.datavalidation import DataValidation

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--theme', choices=['blush', 'night'], default='blush')
ap.add_argument('--today', help='pretend today is YYYY-MM-DD (mockups and tests only)')
ap.add_argument('--blank', action='store_true', help='no example data')
ap.add_argument('--out')
args = ap.parse_args()
OUT = args.out or os.path.join(HERE, 'Cozy-Paycheck-Budget-2027' + ('-Cozy-Night' if args.theme == 'night' else '') + '.xlsx')

# ---- Brand palette (QuietWinsMoney: brand-kit.js) -------------------------------------------
if args.theme == 'blush':
    P = dict(bg='FBF4F2', card='FFFFFF', ink='2E1F2A', muted='6B5763', rose='A3506B', roseInk='7E3550',
             input='F8DCDC', line='EEE2DE', mint='DDF1EA', mintInk='076A5A', sand='FBF0D6', sandInk='9A5B00',
             lav='ECE6F6', lavInk='6B55A6', sky='E2EEF5', skyInk='2C6A8A', head='2E1F2A', headInk='FBF4F2',
             soft='F8DCDC', softInk='7E3550')
else:  # Cozy Night: the same family, dark plum
    P = dict(bg='241821', card='2E1F2A', ink='F6E9E6', muted='C9B3BE', rose='E58FA9', roseInk='F3B6C7',
             input='4A2C3B', line='45303D', mint='1F4A40', mintInk='8FE0C8', sand='4A3A1E', sandInk='F2C77A',
             lav='3A3150', lavInk='C9B8F2', sky='1F3A48', skyInk='9CCFE8', head='A3506B', headInk='FFFFFF',
             soft='4A2C3B', softInk='F3B6C7')
HEAD, BODY = 'Georgia', 'Arial'
YEAR_LABEL = '2027'


def fill(c):
    return PatternFill('solid', start_color=c, end_color=c)


def font(size=11, bold=False, color=None, name=BODY, italic=False):
    return Font(name=name, size=size, bold=bold, italic=italic, color=color or P['ink'])


side = Side(style='thin', color=P['line'])
BOX = Border(left=side, right=side, top=side, bottom=side)
BOTTOM = Border(bottom=side)
MONEY = '#,##0.00;-#,##0.00;"–"'
MONEY0 = '#,##0;-#,##0;"–"'
DATE = 'ddd, mmm d'
LEFT = Alignment(horizontal='left', vertical='center', wrap_text=True)
CENTER = Alignment(horizontal='center', vertical='center', wrap_text=True)
RIGHT = Alignment(horizontal='right', vertical='center')

wb = Workbook()


def sheet(name, tab, widths, rows=80, cols=None):
    ws = wb.create_sheet(name) if wb.worksheets[0].title != 'Sheet' else wb.worksheets[0]
    ws.title = name
    ws.sheet_properties.tabColor = tab
    ws.sheet_view.showGridLines = False
    ws.sheet_view.zoomScale = 110
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[L(i)].width = w
    ncols = cols or len(widths) + 2
    for r in range(1, rows + 1):
        for c in range(1, ncols + 1):
            ws.cell(r, c).fill = fill(P['bg'])
            ws.cell(r, c).font = font()
    return ws


def title(ws, text, sub, col='B'):
    ws[f'{col}1'] = text
    ws[f'{col}1'].font = Font(name=HEAD, size=24, bold=True, color=P['roseInk'] if args.theme == 'blush' else P['rose'])
    ws.row_dimensions[1].height = 40
    ws[f'{col}2'] = sub
    ws[f'{col}2'].font = font(11, color=P['muted'], italic=True)
    ws.row_dimensions[2].height = 20


def header_row(ws, row, c1, labels, color=None):
    for i, lab in enumerate(labels):
        c = ws.cell(row, c1 + i, lab)
        c.fill = fill(color or P['head'])
        c.font = font(10, bold=True, color=P['headInk'])
        c.alignment = CENTER
        c.border = BOX
    ws.row_dimensions[row].height = 34


def cell(ws, ref, value=None, fmt=None, f=None, bg=None, al=None, border=True):
    c = ws[ref]
    if value is not None:
        c.value = value
    if fmt:
        c.number_format = fmt
    c.font = f or font()
    c.fill = fill(bg or P['card'])
    c.alignment = al or LEFT
    if border:
        c.border = BOX
    return c


def dv_list(ws, formula, ref, prompt=None):
    dv = DataValidation(type='list', formula1=formula, allow_blank=True)
    if prompt:
        dv.promptTitle, dv.prompt, dv.showInputMessage = 'Pick one', prompt, True
    ws.add_data_validation(dv)
    dv.add(ref)


# =============================================================================
# Cell addresses shared by every tab
# =============================================================================
SH = "'Start Here'"
CUR, FREQ, FIRST, USUAL = f'{SH}!$D$8', f'{SH}!$D$9', f'{SH}!$D$10', f'{SH}!$D$11'
CAT_FIRST, CAT_N = 31, 10
CATS = f"{SH}!$C${CAT_FIRST}:$C${CAT_FIRST + CAT_N - 1}"
T, YR, FREQC = 'Lists!$B$3', 'Lists!$B$4', 'Lists!$B$5'   # today, year, pay-frequency code

PC0, PCN = 8, 53                       # Paychecks: first data row, rows (2027 can have 53 Fridays)
PC1 = PC0 + PCN - 1
PAYDAYS = f'Paychecks!$C${PC0}:$C${PC1}'
B0, BN = 8, 30                         # Bills
B1 = B0 + BN - 1
SP0, SPN = 8, 400                      # Spending
SP1 = SP0 + SPN - 1
J0, JN = 8, 12                         # Savings jars
J1 = J0 + JN - 1
JAR_TOTAL = f"'Savings Jars'!$E${J1 + 2}"
MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September',
          'October', 'November', 'December']
FREQS = ['Weekly', 'Every 2 weeks', 'Twice a month (15th + last day)', 'Monthly']
CURRENCIES = ['$', '€', '£', 'A$', 'C$', '¥', '₹', 'MAD', 'CHF', 'R', 'kr', 'zł']

# ---- Example data --------------------------------------------------------------------------
EX_CUR, EX_FREQ, EX_FIRST, EX_PAY = '$', 'Every 2 weeks', dt.date(2027, 1, 8), 1850
CATEGORIES = ['🛒 Groceries', '⛽ Gas & transport', '🍔 Eating out', '☕ Coffee & treats', '🏠 Home',
              '💊 Health', '🎁 Gifts', '🐾 Pets', '🎉 Fun', '✨ Other']
BILLS = [  # name, amount, due day, type, autopay
    ('Rent', 1150, 1, 'Home', 'No'), ('Music app', 11, 5, 'Subscriptions', 'Yes'),
    ('Phone', 45, 8, 'Phone & internet', 'Yes'), ('Student loan', 180, 10, 'Debt', 'Yes'),
    ('Car insurance', 110, 12, 'Insurance', 'Yes'), ('Water', 40, 14, 'Utilities', 'No'),
    ('Internet', 60, 15, 'Phone & internet', 'Yes'), ('Credit card', 60, 18, 'Debt', 'No'),
    ('Electricity', 85, 20, 'Utilities', 'No'), ('Streaming', 16, 22, 'Subscriptions', 'Yes'),
    ('Gym', 25, 25, 'Subscriptions', 'Yes'), ('Car payment', 285, 28, 'Transport', 'Yes'),
]
BILL_TYPES = ['Home', 'Utilities', 'Phone & internet', 'Transport', 'Insurance', 'Subscriptions',
              'Debt', 'Kids & family', 'Health', 'Other']
JARS = [  # name, goal, already saved, per paycheck
    ('🛟 Emergency fund', 1000, 150, 60), ('🎄 Christmas 2027', 600, 0, 25),
    ('🚗 Car repairs', 500, 80, 25), ('🎁 Birthdays & gifts', 300, 0, 15),
    ('🌴 Summer trip', 1200, 100, 55),
]
SPENDS = [  # date, amount, category index, note
    ((1, 8), 86.40, 0, 'Big grocery shop'), ((1, 9), 42.00, 1, 'Gas'), ((1, 9), 5.75, 3, 'Latte'),
    ((1, 10), 23.80, 2, 'Tacos with Sam'), ((1, 11), 18.99, 4, 'Storage boxes'), ((1, 12), 31.20, 0, 'Top-up shop'),
    ((1, 13), 4.50, 3, ''), ((1, 14), 12.60, 5, 'Pharmacy'), ((1, 14), 27.99, 7, 'Cat food'),
    ((1, 15), 15.00, 8, 'Movie night'),
]
if args.blank:
    BILLS, JARS, SPENDS = [], [], []

# =============================================================================
# Tab: Start Here
# =============================================================================
st = sheet('Start Here', P['rose'], [3, 5, 38, 30, 46], rows=60)
title(st, 'Cozy Paycheck Budget ' + YEAR_LABEL, 'ADHD-friendly · one paycheck at a time · by QuietWinsMoney')


def band(ws, row, text, bg, ink, c1='B', c2='E', size=13):
    ws.merge_cells(f'{c1}{row}:{c2}{row}')
    c = ws[f'{c1}{row}']
    c.value = text
    c.font = Font(name=HEAD, size=size, bold=True, color=ink)
    c.fill = fill(bg)
    c.alignment = Alignment(vertical='center', indent=1)
    ws.row_dimensions[row].height = 30


def note(ws, row, text, c1='C', c2='E', color=None, height=None, italic=False, size=10.5):
    ws.merge_cells(f'{c1}{row}:{c2}{row}')
    c = ws[f'{c1}{row}']
    c.value = text
    c.font = font(size, color=color or P['ink'], italic=italic)
    c.alignment = Alignment(wrap_text=True, vertical='top')
    if height:
        ws.row_dimensions[row].height = height


band(st, 4, '☕  3 small steps · about 5 minutes', P['soft'], P['softInk'])
note(st, 5, 'Pink cells are yours to type in. Everything else fills itself in. '
            'It comes with example numbers so you never start from a blank page: just type over them.',
     height=32, color=P['muted'])

band(st, 7, 'Step 1 · Your pay', P['mint'], P['mintInk'])
step1 = [(8, 'Currency', EX_CUR, None), (9, 'How often are you paid?', EX_FREQ, None),
         (10, 'First payday of the year', EX_FIRST, 'mmmm d, yyyy'), (11, 'Usual paycheck (after tax)', EX_PAY, MONEY)]
for r, lab, val, fmt in step1:
    cell(st, f'C{r}', lab, f=font(11, bold=True), bg=P['card'])
    cell(st, f'D{r}', val, fmt, f=font(12, bold=True, color=P['roseInk'] if args.theme == 'blush' else P['ink']),
         bg=P['input'], al=CENTER)
    st.row_dimensions[r].height = 24
st['E8'], st['E9'], st['E10'], st['E11'] = ('Pick from the list.', 'Pick from the list.',
                                            'Your first payday in ' + YEAR_LABEL + '.',
                                            'What usually lands in your bank. You can change any single paycheck later.')
for r in range(8, 12):
    st[f'E{r}'].font = font(9.5, color=P['muted'], italic=True)
    st[f'E{r}'].alignment = LEFT
dv_list(st, '"' + ','.join(CURRENCIES) + '"', 'D8')
dv_list(st, '"' + ','.join(FREQS) + '"', 'D9', 'Twice a month = paid on the 15th and the last day.')

band(st, 13, 'Step 2 · Your monthly bills', P['sand'], P['sandInk'])
note(st, 14, 'Open the Bills tab. Type each bill, how much it is and the day of the month it is due (1 to 31). '
             'The planner works out which paycheck pays which bill.', height=32)
band(st, 16, 'Step 3 · Each payday, open Today', P['lav'], P['lavInk'])
note(st, 17, 'Today shows the one number that matters: what is left to spend until your next payday. '
             'When you buy something, add one line on the Spending tab (date, amount, category). That is it.',
     height=32)

band(st, 19, '🗺️  What each tab does', P['soft'], P['softInk'])
tabs = [('Today', 'Your calm home screen: left to spend, safe per day, the next bill, your wins. Made to read on a phone.'),
        ('Paychecks', 'Every payday of the year with its bills, savings and what is left. Tight paychecks show up early.'),
        ('Bills', 'Your monthly bills. Tick ✓ each month when one is paid.'),
        ('Bill Calendar', 'Pick a month and see bills and paydays on a calendar.'),
        ('Spending', 'One line per spend. Takes 10 seconds.'),
        ('Savings Jars', 'Sinking funds and goals, filled a little from every paycheck.'),
        ('Year', 'Your whole year, month by month, with a chart.')]
for i, (name, what) in enumerate(tabs):
    r = 20 + i
    cell(st, f'C{r}', name, f=font(10.5, bold=True), bg=P['card'])
    st.merge_cells(f'D{r}:E{r}')
    cell(st, f'D{r}', what, f=font(10, color=P['muted']), bg=P['card'])
    st.row_dimensions[r].height = 22

band(st, 29, '🏷️  Your spending categories (rename any of them)', P['sky'], P['skyInk'])
note(st, 30, 'Ten is plenty. Fewer choices means less thinking each time you log a spend.', color=P['muted'], italic=True)
for i in range(CAT_N):
    r = CAT_FIRST + i
    cell(st, f'C{r}', CATEGORIES[i] if i < len(CATEGORIES) else None, f=font(11), bg=P['input'])

band(st, 42, '💡  Good to know', P['mint'], P['mintInk'])
tips = ['Yearly bills (car registration, Amazon Prime, gifts): make a Savings Jar for each, so a little goes aside every paycheck.',
        'A paycheck was different this time? Type the real amount over it on the Paychecks tab. Clear the cell to go back to your usual pay.',
        'Twice-a-month pay means the 15th and the last day of each month.',
        'Works for any year: change the first payday and the whole planner moves with it.',
        'Google Sheets: if the emoji look like boxes, that is just your font. Everything still works.',
        'This planner is a budgeting tool, not financial advice.']
for i, t in enumerate(tips):
    note(st, 43 + i, '•  ' + t, height=30)

# =============================================================================
# Hidden tab: Lists (today, year, pay frequency code, lists for drop-downs)
# =============================================================================
ls = wb.create_sheet('Lists')
ls['A1'] = 'Helper values. Please do not edit.'
ls['A2'], ls['B2'] = 'Pretend today is (leave blank)', dt.date.fromisoformat(args.today) if args.today else None
ls['B2'].number_format = 'yyyy-mm-dd'
ls['A3'], ls['B3'] = 'Today', '=IF(B2="",TODAY(),B2)'
ls['A4'], ls['B4'] = 'Year', f'=IF(ISNUMBER({FIRST}),YEAR({FIRST}),{YEAR_LABEL})'
ls['A5'], ls['B5'] = 'Pay frequency code', f'=IFERROR(MATCH({FREQ},$D$2:$D$5,0),2)'
ls['B3'].number_format = 'yyyy-mm-dd'
for i, f_ in enumerate(FREQS):
    ls[f'D{2 + i}'] = f_
for i, m in enumerate(MONTHS):
    ls[f'F{2 + i}'] = m
ls.sheet_state = 'hidden'

# =============================================================================
# Tab: Today (phone-friendly: two narrow columns)
# =============================================================================
td = sheet('Today', P['mintInk'], [2, 30, 18, 14], rows=45, cols=8)
title(td, 'Today 🌿', '')
td['B2'] = f'=TEXT({T},"dddd, mmmm d")'
# hidden helpers in column H
H = {'idx': 'H1', 'start': 'H2', 'end': 'H3', 'left': 'H4', 'count': 'H5', 'first': 'H6'}
td['G1'], td['H1'] = 'idx', f'=MAX(1,COUNTIF({PAYDAYS},"<="&{T}))'
td['G2'], td['H2'] = 'start', f'=INDEX(Paychecks!$C${PC0}:$C${PC1},$H$1)'
td['G3'], td['H3'] = 'end', f'=INDEX(Paychecks!$D${PC0}:$D${PC1},$H$1)'
td['G4'], td['H4'] = 'left', f'=INDEX(Paychecks!$J${PC0}:$J${PC1},$H$1)'
td['G5'], td['H5'] = 'count', f'=COUNT({PAYDAYS})'
td['G6'], td['H6'] = 'before first payday', f'=IF({T}<$H$2,1,0)'
for r in range(1, 7):
    td[f'H{r}'].number_format = 'yyyy-mm-dd' if r in (2, 3) else 'General'
td.column_dimensions['G'].hidden = True
td.column_dimensions['H'].hidden = True

td.merge_cells('B4:D4')
cell(td, 'B4', f'=IF($H$6=1,"Your first paycheck: ","Paycheck "&$H$1&" of "&$H$5&" · ")&TEXT($H$2,"mmm d")&" – "&TEXT($H$3,"mmm d")',
     f=font(11, bold=True, color=P['lavInk']), bg=P['lav'], al=CENTER)
td.row_dimensions[4].height = 26
td.merge_cells('B6:D6')
cell(td, 'B6', 'LEFT TO SPEND UNTIL PAYDAY', f=font(10, bold=True, color=P['muted']), bg=P['card'], al=CENTER, border=False)
td.merge_cells('B7:D7')
cell(td, 'B7', f'={CUR}&TEXT($H$4,"#,##0.00")', f=Font(name=HEAD, size=40, bold=True, color=P['mintInk']),
     bg=P['card'], al=CENTER, border=False)
td.row_dimensions[7].height = 62
td.merge_cells('B8:D8')
cell(td, 'B8', '=IF($H$4<0,"A little over this time. That is OK: look at the next paycheck together.","You are doing fine. Keep going, one spend at a time.")',
     f=font(10, italic=True, color=P['muted']), bg=P['card'], al=CENTER, border=False)
td.row_dimensions[8].height = 28

rows = [
    (10, 'Safe to spend per day', f'=IF($H$4<=0,{CUR}&"0",{CUR}&TEXT($H$4/MAX(1,$H$3-MAX({T},$H$2)+1),"#,##0.00"))', P['mint'], P['mintInk']),
    (11, f'=IF($H$6=1,"Days until your first payday","Days until next payday")', f'=IF($H$6=1,$H$2-{T},$H$3+1-{T})', P['sky'], P['skyInk']),
    (12, 'Bills still due before payday', f'={CUR}&TEXT(SUMIFS(Bills!$C${B0}:$C${B1},Bills!$S${B0}:$S${B1},"<="&$H$3),"#,##0.00")', P['sand'], P['sandInk']),
    (13, 'Next bill', f'=IF(COUNT(Bills!$S${B0}:$S${B1})=0,"No bills yet",INDEX(Bills!$B${B0}:$B${B1},MATCH(MIN(Bills!$S${B0}:$S${B1}),Bills!$S${B0}:$S${B1},0))&" · "&TEXT(MIN(Bills!$S${B0}:$S${B1}),"mmm d")&" · "&{CUR}&TEXT(INDEX(Bills!$C${B0}:$C${B1},MATCH(MIN(Bills!$S${B0}:$S${B1}),Bills!$S${B0}:$S${B1},0)),"#,##0"))', P['soft'], P['softInk']),
]
for r, lab, val, bg, ink in rows:
    cell(td, f'B{r}', lab, f=font(11, bold=True), bg=P['card'])
    td.merge_cells(f'C{r}:D{r}')
    cell(td, f'C{r}', val, f=font(13, bold=True, color=ink), bg=bg, al=CENTER)
    td.row_dimensions[r].height = 30

band(td, 15, 'Gentle wins ✨', P['lav'], P['lavInk'], 'B', 'D', 12)
wins = [(16, 'Paychecks finished in the green', f'=SUM(Paychecks!$N${PC0}:$N${PC1})&" 🌱"'),
        (17, 'Saved in your jars so far', f"={CUR}&TEXT(SUM('Savings Jars'!$F${J0}:$F${J1}),\"#,##0\")"),
        (18, 'Bills ticked off this year', f'=COUNTIF(Bills!$G${B0}:$R${B1},"✓")&" ✓"'),
        (19, 'Spends logged this paycheck', f'=COUNTIFS(Spending!$B${SP0}:$B${SP1},">="&$H$2,Spending!$B${SP0}:$B${SP1},"<="&$H$3)')]
for r, lab, val in wins:
    cell(td, f'B{r}', lab, f=font(11), bg=P['card'])
    td.merge_cells(f'C{r}:D{r}')
    cell(td, f'C{r}', val, f=font(12, bold=True, color=P['lavInk']), bg=P['card'], al=CENTER)
    td.row_dimensions[r].height = 24

band(td, 21, 'Where it went this paycheck', P['soft'], P['softInk'], 'B', 'D', 12)
for i in range(CAT_N):
    r = 22 + i
    cell(td, f'B{r}', f"=IF({SH}!$C${CAT_FIRST + i}=\"\",\"\",{SH}!$C${CAT_FIRST + i})", f=font(10.5), bg=P['card'])
    cell(td, f'C{r}', f'=IF(B{r}="","",SUMIFS(Spending!$C${SP0}:$C${SP1},Spending!$D${SP0}:$D${SP1},B{r},Spending!$B${SP0}:$B${SP1},">="&$H$2,Spending!$B${SP0}:$B${SP1},"<="&$H$3))',
         MONEY, f=font(10.5, bold=True), bg=P['card'], al=RIGHT)
    cell(td, f'D{r}', f'=IF(OR(B{r}="",N(C{r})=0),"",REPT("▮",MAX(1,ROUND(10*C{r}/MAX($C$22:$C$31),0))))',
         f=font(10, color=P['rose']), bg=P['card'])
td.conditional_formatting.add('B7', FormulaRule(formula=['$H$4<0'], font=Font(name=HEAD, size=40, bold=True, color=P['rose'])))

# =============================================================================
# Tab: Paychecks
# =============================================================================
pc = sheet('Paychecks', P['lavInk'], [2, 6, 15, 15, 13, 13, 13, 14, 13, 13, 24], rows=PC1 + 6, cols=12)
title(pc, 'Paychecks ' + YEAR_LABEL, 'Every payday, what it has to cover, and what is left. Pink = you can type over it.')
pc.merge_cells('B4:K4')
cell(pc, 'B4', f'="This year: "&COUNT(C{PC0}:C{PC1})&" paychecks · "&{CUR}&TEXT(SUM(E{PC0}:E{PC1}),"#,##0")&" coming in · "&SUM(N{PC0}:N{PC1})&" finished in the green so far 🌱"',
     f=font(11, bold=True, color=P['mintInk']), bg=P['mint'], al=CENTER, border=False)
pc.row_dimensions[4].height = 26
labels = ['#', 'Payday', 'Covers until', 'Paycheck', 'Bills due', 'Savings jars', 'Ready to spend', 'Spent', 'Left', 'How it went']
header_row(pc, PC0 - 1, 2, labels)
for i, c in enumerate(['E', 'F', 'G', 'H', 'I', 'J']):
    pc[f'{c}{PC0 - 1}'] = f'="{labels[i + 3]} ("&{CUR}&")"'


def raw_payday(n):
    """Formula text for the n-th payday (n may be an expression)."""
    F = FIRST
    semi_idx = f'(({n})-1+IF(DAY({F})>15,1,0))'
    semi = (f'IF(MOD({semi_idx},2)=0,DATE(YEAR({F}),MONTH({F})+INT({semi_idx}/2),15),'
            f'EOMONTH(DATE(YEAR({F}),MONTH({F})+INT({semi_idx}/2),1),0))')
    return f'CHOOSE({FREQC},{F}+7*(({n})-1),{F}+14*(({n})-1),{semi},EDATE({F},({n})-1))'


def bills_between(s, e):
    """Sum of monthly bills whose due date falls between s and e (a window spans at most 2 months)."""
    amt, day = f'Bills!$C${B0}:$C${B1}', f'Bills!$D${B0}:$D${B1}'
    ls_, le_ = f'DAY(EOMONTH({s},0))', f'DAY(EOMONTH({e},0))'
    d_s = f'DATE(YEAR({s}),MONTH({s}),{day}-({day}>{ls_})*({day}-{ls_}))'
    d_e = f'DATE(YEAR({e}),MONTH({e}),{day}-({day}>{le_})*({day}-{le_}))'
    return (f'SUMPRODUCT({amt},({day}>0)*((({d_s}>={s})*({d_s}<={e}))'
            f'+(MONTH({e})<>MONTH({s}))*(({d_e}>={s})*({d_e}<={e}))))')


for k in range(PCN):
    r, n = PC0 + k, k + 1
    pc[f'O{r}'] = f'=IFERROR({raw_payday(n)},"")'                      # raw payday
    pc[f'L{r}'] = f'=IFERROR({raw_payday(n + 1)},"")'                  # next payday
    pc[f'M{r}'] = f'=IF(C{r}="",0,IF(AND({T}>=C{r},{T}<=D{r}),1,0))'  # current paycheck flag
    pc[f'N{r}'] = f'=IF(C{r}="",0,IF(AND({T}>D{r},J{r}>=0),1,0))'     # finished in the green flag
    vals = {
        'B': (f'=IF(C{r}="","",{n})', 'General'),
        'C': (f'=IF(O{r}="","",IF(YEAR(O{r})={YR},O{r},""))', DATE),
        'D': (f'=IF(C{r}="","",L{r}-1)', DATE),
        'E': (f'=IF(C{r}="","",{USUAL})', MONEY),
        'F': (f'=IF(C{r}="","",{bills_between(f"C{r}", f"D{r}")})', MONEY),
        'G': (f'=IF(C{r}="","",{JAR_TOTAL})', MONEY),
        'H': (f'=IF(C{r}="","",E{r}-F{r}-G{r})', MONEY),
        'I': (f'=IF(C{r}="","",SUMIFS(Spending!$C${SP0}:$C${SP1},Spending!$B${SP0}:$B${SP1},">="&C{r},Spending!$B${SP0}:$B${SP1},"<="&D{r}))', MONEY),
        'J': (f'=IF(C{r}="","",H{r}-I{r})', MONEY),
        'K': (f'=IF(C{r}="","",IF({T}<C{r},IF(H{r}<0,"💗 Tight one: plan ahead","Coming up"),IF(J{r}>=0,IF({T}>D{r},"🌱 Finished in the green","🌿 On track"),"💗 Over by "&{CUR}&TEXT(-J{r},"#,##0"))))', 'General'),
    }
    for col, (v, fmt) in vals.items():
        bg = P['input'] if col in 'EG' else P['card']
        c = cell(pc, f'{col}{r}', v, fmt, f=font(10.5, bold=col in 'HJ'), bg=bg,
                 al=CENTER if col in 'BK' else (RIGHT if col in 'EFGHIJ' else LEFT))
    pc.row_dimensions[r].height = 20
for col in 'LMNO':
    pc.column_dimensions[col].hidden = True
rng = f'B{PC0}:K{PC1}'
pc.conditional_formatting.add(rng, FormulaRule(formula=[f'$M{PC0}=1'], fill=fill(P['sand']), font=font(10.5, bold=True, color=P['sandInk'])))
pc.conditional_formatting.add(f'J{PC0}:J{PC1}', FormulaRule(formula=[f'AND(ISNUMBER(J{PC0}),J{PC0}<0)'], font=font(10.5, bold=True, color=P['rose'])))
pc.conditional_formatting.add(f'H{PC0}:H{PC1}', FormulaRule(formula=[f'AND(ISNUMBER(H{PC0}),H{PC0}<0)'], fill=fill(P['soft']), font=font(10.5, bold=True, color=P['rose'])))
pc.conditional_formatting.add(rng, FormulaRule(formula=[f'$C{PC0}=""'], fill=fill(P['bg']), font=font(10.5, color=P['bg']), border=Border()))
pc.freeze_panes = f'C{PC0}'

# =============================================================================
# Tab: Bills
# =============================================================================
bw = [2, 20, 11, 9, 16, 9] + [5.2] * 12 + [12, 6]
bl = sheet('Bills', P['sandInk'], bw, rows=B1 + 6, cols=21)
title(bl, 'Bills', 'Monthly bills. Type the day of the month it is due (1 to 31). Tick ✓ when paid. Yearly bills go in Savings Jars.')
bl.merge_cells('B4:F4')
cell(bl, 'B4', f'="Monthly bills: "&{CUR}&TEXT(SUM(C{B0}:C{B1}),"#,##0.00")&" · "&COUNT(C{B0}:C{B1})&" bills"',
     f=font(11, bold=True, color=P['sandInk']), bg=P['sand'], al=CENTER, border=False)
bl.merge_cells('G4:R4')
cell(bl, 'G4', f'=COUNTIF(G{B0}:R{B1},"✓")&" ticked off this year ✓"', f=font(11, bold=True, color=P['mintInk']), bg=P['mint'], al=CENTER, border=False)
bl.row_dimensions[4].height = 26
header_row(bl, B0 - 1, 2, ['Bill', 'Amount', 'Due day', 'Type', 'Autopay?'] + [m[:3] for m in MONTHS] + ['Next due'])
bl[f'C{B0 - 1}'] = f'="Amount ("&{CUR}&")"'
CALM = "'Bill Calendar'!$J$3"
for k in range(BN):
    r = B0 + k
    b = BILLS[k] if k < len(BILLS) else (None,) * 5
    cell(bl, f'B{r}', b[0], f=font(10.5, bold=True), bg=P['input'])
    cell(bl, f'C{r}', b[1], MONEY, bg=P['input'], al=RIGHT)
    cell(bl, f'D{r}', b[2], '0', bg=P['input'], al=CENTER)
    cell(bl, f'E{r}', b[3], bg=P['input'])
    cell(bl, f'F{r}', b[4], bg=P['input'], al=CENTER)
    for m in range(12):
        cell(bl, f'{L(7 + m)}{r}', None, f=font(11, bold=True, color=P['mintInk']), bg=P['card'], al=CENTER)
    this_m = f'DATE(YEAR({T}),MONTH({T}),MIN(D{r},DAY(EOMONTH({T},0))))'
    next_m = f'DATE(YEAR(EDATE({T},1)),MONTH(EDATE({T},1)),MIN(D{r},DAY(EOMONTH({T},1))))'
    paid = f'AND(YEAR({T})={YR},INDEX($G{r}:$R{r},MONTH({T}))="✓")'
    cell(bl, f'S{r}', f'=IF(OR(B{r}="",N(D{r})=0),"",IF(AND(NOT({paid}),{this_m}>={T}),{this_m},{next_m}))', 'mmm d',
         f=font(10, color=P['muted']), bg=P['card'], al=CENTER)
    bl[f'T{r}'] = f'=IF(OR(B{r}="",N(D{r})=0),"",MIN(D{r},DAY(EOMONTH(DATE({YR},{CALM},1),0))))'
    bl.row_dimensions[r].height = 20
bl.column_dimensions['T'].hidden = True
dv_list(bl, '"' + ','.join(BILL_TYPES) + '"', f'E{B0}:E{B1}')
dv_list(bl, '"Yes,No"', f'F{B0}:F{B1}')
dv_list(bl, '"✓"', f'G{B0}:R{B1}', 'Tick ✓ when this bill is paid this month.')
dvd = DataValidation(type='whole', operator='between', formula1='1', formula2='31', allow_blank=True)
dvd.error, dvd.errorTitle = 'Type a day of the month from 1 to 31.', 'Due day'
bl.add_data_validation(dvd)
dvd.add(f'D{B0}:D{B1}')
bl.conditional_formatting.add(f'G{B0}:R{B1}', FormulaRule(formula=[f'G{B0}="✓"'], fill=fill(P['mint'])))
bl.freeze_panes = f'C{B0}'

# =============================================================================
# Tab: Bill Calendar
# =============================================================================
cal = sheet('Bill Calendar', P['skyInk'], [2] + [15] * 7 + [2], rows=30, cols=20)
title(cal, 'Bill Calendar', 'Pick a month. Paydays are mint, today is sand.')
cell(cal, 'B3', 'Month', f=font(11, bold=True), bg=P['card'], al=CENTER)
cal.merge_cells('C3:D3')
cell(cal, 'C3', 'January', f=font(12, bold=True, color=P['roseInk'] if args.theme == 'blush' else P['ink']), bg=P['input'], al=CENTER)
dv_list(cal, '"' + ','.join(MONTHS) + '"', 'C3')
cal['J3'] = '=IFERROR(MATCH(C3,Lists!$F$2:$F$13,0),1)'
cal['J4'] = f'={T}'
cal['J5'] = f'=DATE({YR},$J$3,1)-WEEKDAY(DATE({YR},$J$3,1),1)+1'   # first Sunday on the grid
cal.merge_cells('E3:H3')
cell(cal, 'E3', f'="Bills this month: "&{CUR}&TEXT(SUM(Bills!$C${B0}:$C${B1}),"#,##0")&" · Paydays: "&COUNTIFS({PAYDAYS},">="&DATE({YR},$J$3,1),{PAYDAYS},"<="&EOMONTH(DATE({YR},$J$3,1),0))',
     f=font(10.5, bold=True, color=P['skyInk']), bg=P['sky'], al=CENTER, border=False)
for i, d in enumerate(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']):
    c = cal.cell(5, 2 + i, d)
    c.fill, c.font, c.alignment, c.border = fill(P['head']), font(10, bold=True, color=P['headInk']), CENTER, BOX
cal.row_dimensions[5].height = 24
for w in range(6):
    r0 = 6 + 3 * w
    for d in range(7):
        col, hc = L(2 + d), L(11 + d)      # visible column, hidden date column (K..Q)
        cal[f'{hc}{r0}'] = f'=$J$5+{7 * w + d}'
        dref = f'${hc}${r0}'
        inm = f'MONTH({dref})=$J$3'
        cell(cal, f'{col}{r0}', f'=IF({inm},DAY({dref})&IF(COUNTIF({PAYDAYS},{dref})>0,"   💰 payday",""),"")',
             f=font(10, bold=True, color=P['muted']), bg=P['card'], al=Alignment(horizontal='left', vertical='top', indent=1))
        cnt = f'COUNTIF(Bills!$T${B0}:$T${B1},DAY({dref}))'
        cell(cal, f'{col}{r0 + 1}', f'=IF(OR(NOT({inm}),{cnt}=0),"",INDEX(Bills!$B${B0}:$B${B1},MATCH(DAY({dref}),Bills!$T${B0}:$T${B1},0))&IF({cnt}>1," +"&({cnt}-1),""))',
             f=font(10, bold=True, color=P['roseInk'] if args.theme == 'blush' else P['rose']), bg=P['card'], al=CENTER)
        cell(cal, f'{col}{r0 + 2}', f'=IF(OR(NOT({inm}),{cnt}=0),"",{CUR}&TEXT(SUMIF(Bills!$T${B0}:$T${B1},DAY({dref}),Bills!$C${B0}:$C${B1}),"#,##0"))',
             f=font(9.5, color=P['muted']), bg=P['card'], al=CENTER)
        for rr in (r0, r0 + 1, r0 + 2):
            cal[f'{col}{rr}'].border = Border(left=side, right=side, top=side if rr == r0 else None, bottom=side if rr == r0 + 2 else None)
    cal.row_dimensions[r0].height = 20
    cal.row_dimensions[r0 + 1].height = 22
    cal.row_dimensions[r0 + 2].height = 18
    for d in range(7):
        col, hc = L(2 + d), L(11 + d)
        block = f'{col}{r0}:{col}{r0 + 2}'
        cal.conditional_formatting.add(block, FormulaRule(formula=[f'MONTH(${hc}${r0})<>$J$3'], fill=fill(P['bg'])))
        cal.conditional_formatting.add(block, FormulaRule(formula=[f'${hc}${r0}=$J$4'], fill=fill(P['sand'])))
        cal.conditional_formatting.add(block, FormulaRule(formula=[f'ISNUMBER(SEARCH("payday",{col}${r0}))'], fill=fill(P['mint'])))
for col in ['J'] + [L(11 + d) for d in range(7)]:
    cal.column_dimensions[col].hidden = True

# =============================================================================
# Tab: Spending
# =============================================================================
sp = sheet('Spending', P['rose'], [2, 14, 12, 22, 30, 12], rows=SP1 + 4, cols=8)
title(sp, 'Spending', 'One line per spend: date, amount, category. A note is optional.')
sp.merge_cells('B4:F4')
cell(sp, 'B4', f'="This paycheck: "&Today!$C$19&" spends · "&{CUR}&TEXT(SUMIFS(C{SP0}:C{SP1},B{SP0}:B{SP1},">="&Today!$H$2,B{SP0}:B{SP1},"<="&Today!$H$3),"#,##0.00")&" spent so far"',
     f=font(11, bold=True, color=P['softInk']), bg=P['soft'], al=CENTER, border=False)
sp.row_dimensions[4].height = 26
header_row(sp, SP0 - 1, 2, ['Date', 'Amount', 'Category', 'Note', 'Paycheck #'])
sp[f'C{SP0 - 1}'] = f'="Amount ("&{CUR}&")"'
for k in range(SPN):
    r = SP0 + k
    s = SPENDS[k] if k < len(SPENDS) else None
    cell(sp, f'B{r}', dt.date(2027, *s[0]) if s else None, DATE, bg=P['input'], al=CENTER)
    cell(sp, f'C{r}', s[1] if s else None, MONEY, bg=P['input'], al=RIGHT)
    cell(sp, f'D{r}', CATEGORIES[s[2]] if s else None, bg=P['input'])
    cell(sp, f'E{r}', s[3] if s else None, f=font(10, color=P['muted']), bg=P['input'])
    cell(sp, f'F{r}', f'=IF(B{r}="","",IF(COUNTIF({PAYDAYS},"<="&B{r})=0,"before #1",COUNTIF({PAYDAYS},"<="&B{r})))',
         f=font(10, color=P['muted']), bg=P['card'], al=CENTER)
dv_list(sp, f'={CATS}', f'D{SP0}:D{SP1}', 'Pick a category (rename them on Start Here).')
dvdate = DataValidation(type='date', operator='greaterThan', formula1='36526', allow_blank=True)
dvdate.error, dvdate.errorTitle = 'Type a date, for example 1/15/2027.', 'Date'
sp.add_data_validation(dvdate)
dvdate.add(f'B{SP0}:B{SP1}')
sp.freeze_panes = f'B{SP0}'

# =============================================================================
# Tab: Savings Jars
# =============================================================================
jr = sheet('Savings Jars', P['mintInk'], [2, 24, 12, 13, 13, 13, 10, 16, 14, 16], rows=J1 + 10, cols=11)
title(jr, 'Savings Jars', 'Sinking funds and goals. A little from every paycheck, so big costs stop being surprises.')
received = f'COUNTIF({PAYDAYS},"<="&{T})'
jr.merge_cells('B4:J4')
cell(jr, 'B4', f'="Paychecks received so far: "&{received}&" · Jars get "&{CUR}&TEXT(E{J1 + 2},"#,##0")&" from every paycheck"',
     f=font(11, bold=True, color=P['mintInk']), bg=P['mint'], al=CENTER, border=False)
jr.row_dimensions[4].height = 26
header_row(jr, J0 - 1, 2, ['Jar', 'Goal', 'Already saved', 'Per paycheck', 'Saved so far', 'Progress', '', 'Paychecks to go', 'Ready by'])
for col, lab in zip('CDEF', ['Goal', 'Already saved', 'Per paycheck', 'Saved so far']):
    jr[f'{col}{J0 - 1}'] = f'="{lab} ("&{CUR}&")"'
for k in range(JN):
    r = J0 + k
    j = JARS[k] if k < len(JARS) else (None,) * 4
    cell(jr, f'B{r}', j[0], f=font(10.5, bold=True), bg=P['input'])
    cell(jr, f'C{r}', j[1], MONEY0, bg=P['input'], al=RIGHT)
    cell(jr, f'D{r}', j[2], MONEY0, bg=P['input'], al=RIGHT)
    cell(jr, f'E{r}', j[3], MONEY0, bg=P['input'], al=RIGHT)
    cell(jr, f'F{r}', f'=IF(B{r}="","",N(D{r})+N(E{r})*{received})', MONEY0, f=font(10.5, bold=True), bg=P['card'], al=RIGHT)
    cell(jr, f'G{r}', f'=IF(OR(B{r}="",N(C{r})=0),"",MIN(1,F{r}/C{r}))', '0%', f=font(10.5, bold=True, color=P['mintInk']), bg=P['card'], al=CENTER)
    cell(jr, f'H{r}', f'=IF(G{r}="","",REPT("●",ROUND(G{r}*10,0))&REPT("○",10-ROUND(G{r}*10,0)))', f=font(10, color=P['mintInk']), bg=P['card'], al=CENTER)
    togo = f'ROUNDUP((C{r}-F{r})/E{r},0)'
    cell(jr, f'I{r}', f'=IF(OR(B{r}="",N(C{r})=0),"",IF(F{r}>=C{r},"Done 🎉",IF(N(E{r})=0,"add per paycheck",{togo})))', f=font(10.5), bg=P['card'], al=CENTER)
    cell(jr, f'J{r}', f'=IF(NOT(ISNUMBER(I{r})),"",IFERROR(INDEX({PAYDAYS},{received}+I{r}),"next year"))', DATE, f=font(10.5, color=P['muted']), bg=P['card'], al=CENTER)
    jr.row_dimensions[r].height = 22
cell(jr, f'B{J1 + 2}', 'Total from each paycheck', f=font(11, bold=True), bg=P['card'])
cell(jr, f'E{J1 + 2}', f'=SUM(E{J0}:E{J1})', MONEY0, f=font(11, bold=True, color=P['mintInk']), bg=P['mint'], al=RIGHT)
cell(jr, f'F{J1 + 2}', f'=SUM(F{J0}:F{J1})', MONEY0, f=font(11, bold=True, color=P['mintInk']), bg=P['mint'], al=RIGHT)
jr.conditional_formatting.add(f'B{J0}:J{J1}', FormulaRule(formula=[f'AND(ISNUMBER(G{J0}),G{J0}>=1)'], fill=fill(P['mint'])))
jr.freeze_panes = f'C{J0}'

# =============================================================================
# Tab: Year
# =============================================================================
yr = sheet('Year', P['roseInk'] if args.theme == 'blush' else P['rose'], [2, 14, 14, 14, 14, 14, 14, 16], rows=50, cols=10)
title(yr, 'Your Year', 'Month by month. Everything here fills itself in.')
header_row(yr, 6, 2, ['Month', 'Income', 'Bills', 'Saved to jars', 'Spent', 'Left over', 'How it went'])
for col, lab in zip('CDEFG', ['Income', 'Bills', 'Saved to jars', 'Spent', 'Left over']):
    yr[f'{col}6'] = f'="{lab} ("&{CUR}&")"'
for m in range(12):
    r = 7 + m
    a, b = f'DATE({YR},{m + 1},1)', f'EOMONTH(DATE({YR},{m + 1},1),0)'
    cell(yr, f'B{r}', MONTHS[m], f=font(10.5, bold=True), bg=P['card'])
    cell(yr, f'C{r}', f'=SUMIFS(Paychecks!$E${PC0}:$E${PC1},{PAYDAYS},">="&{a},{PAYDAYS},"<="&{b})', MONEY0, bg=P['card'], al=RIGHT)
    cell(yr, f'D{r}', f'=SUM(Bills!$C${B0}:$C${B1})', MONEY0, bg=P['card'], al=RIGHT)
    cell(yr, f'E{r}', f'=SUMIFS(Paychecks!$G${PC0}:$G${PC1},{PAYDAYS},">="&{a},{PAYDAYS},"<="&{b})', MONEY0, bg=P['card'], al=RIGHT)
    cell(yr, f'F{r}', f'=IF({a}>{T},"",SUMIFS(Spending!$C${SP0}:$C${SP1},Spending!$B${SP0}:$B${SP1},">="&{a},Spending!$B${SP0}:$B${SP1},"<="&{b}))', MONEY0, bg=P['card'], al=RIGHT)
    cell(yr, f'G{r}', f'=IF({a}>{T},"",C{r}-D{r}-E{r}-N(F{r}))', MONEY0, f=font(10.5, bold=True), bg=P['card'], al=RIGHT)
    cell(yr, f'H{r}', f'=IF({b}>={T},IF({a}>{T},"Coming up","In progress"),IF(G{r}>=0,"🌱 In the green","💗 Over"))', f=font(10.5), bg=P['card'], al=CENTER)
    yr.row_dimensions[r].height = 21
cell(yr, 'B19', 'Year', f=font(11, bold=True), bg=P['soft'])
for col in 'CDEFG':
    cell(yr, f'{col}19', f'=SUM({col}7:{col}18)', MONEY0, f=font(11, bold=True), bg=P['soft'], al=RIGHT)
cell(yr, 'H19', '', bg=P['soft'])
yr.conditional_formatting.add('G7:G19', FormulaRule(formula=['AND(ISNUMBER(G7),G7<0)'], font=font(10.5, bold=True, color=P['rose'])))

ch = BarChart()
ch.type, ch.grouping = 'col', 'clustered'
ch.title = 'Money in and out, month by month'
ch.y_axis.title = None
ch.height, ch.width = 8.5, 19
ch.add_data(Reference(yr, min_col=3, max_col=4, min_row=6, max_row=18), titles_from_data=True)
ch.add_data(Reference(yr, min_col=6, max_col=6, min_row=6, max_row=18), titles_from_data=True)
ch.set_categories(Reference(yr, min_col=2, min_row=7, max_row=18))
for s, color in zip(ch.series, [P['mintInk'], P['sandInk'], P['rose']]):
    s.graphicalProperties.solidFill = color
    s.graphicalProperties.line.solidFill = color
ch.roundedCorners = False
ch.legend.position = 'b'
ch.legend.overlay = False
ch.title.overlay = False
ch.x_axis.delete = False
ch.y_axis.delete = False
ch.y_axis.majorGridlines = None
ch.gapWidth = 60
yr.add_chart(ch, 'B22')

# ---- Tab order ------------------------------------------------------------------------------
order = ['Start Here', 'Today', 'Paychecks', 'Bills', 'Bill Calendar', 'Spending', 'Savings Jars', 'Year', 'Lists']
wb._sheets = [wb[n] for n in order]
wb.active = 0
for ws in wb.worksheets:
    ws.page_setup.orientation = 'portrait' if ws.title in ('Today', 'Start Here') else 'landscape'
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = 1, 0
    ws.sheet_view.tabSelected = ws.title == 'Start Here'
wb.save(OUT)
print('wrote', OUT)
