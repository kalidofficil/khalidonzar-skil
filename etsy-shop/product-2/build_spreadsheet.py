"""
build_spreadsheet.py: makes the Cozy Paycheck Budget 2027 spreadsheet, complete edition (QuietWinsMoney)

    python3 build_spreadsheet.py                 # buyer copy, Blush theme
    python3 build_spreadsheet.py --theme night   # buyer copy, Cozy Night (dark) theme
    python3 build_spreadsheet.py --today 2027-01-15 --out preview.xlsx
                                                 # pretends today is 15 Jan 2027 (for mockups/tests)

Only Excel-2007-era functions (SUMIFS, SUMPRODUCT, INDEX, MATCH, COUNTIF(S), EDATE, EOMONTH,
CHOOSE, REPT, NPER, SMALL, LARGE, LOOKUP), so the same file works in Google Sheets, Excel and
LibreOffice. Conditional formatting only looks at cells on its own tab (Google Sheets needs that).

How the money math works
  * Paydays come from Setup: first payday + how often you are paid (weekly, every 2 weeks,
    twice a month = the 15th and the last day, monthly). A paycheck "covers" the days from its
    payday to the day before the next payday.
  * Other income (side hustle, second job, benefits) has its own schedule; each paycheck counts the
    other income that lands in its window, plus any extra income typed in the Money Log.
  * Bills repeat monthly, every 3 months, every 6 months or yearly, on a day of the month.
    A bill belongs to the paycheck whose window holds its due date.
  * Debt minimums are due on a day of the month; the extra debt payment and the savings jars are
    taken from every paycheck. The Debt Payoff plan runs month by month (snowball, avalanche or
    your own order): when a debt is paid off, its minimum rolls into the next debt.
  * Ready to spend = paycheck + other income + leftover carried in - bills - debt - jars.
    Left = ready to spend - what you logged as spent.
"""
import argparse
import datetime as dt
import os

from openpyxl import Workbook
from openpyxl.chart import BarChart, DoughnutChart, LineChart, Reference
from openpyxl.chart.series import DataPoint
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter as L
from openpyxl.worksheet.datavalidation import DataValidation

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--theme', choices=['blush', 'night'], default='blush')
ap.add_argument('--today', help='pretend today is YYYY-MM-DD (mockups and tests only)')
ap.add_argument('--blank', action='store_true', help='no example data (keeps the example pay settings; used by the tests)')
ap.add_argument('--empty', action='store_true', help='buyer blank copy: no example data, no pay amounts, no budgets')
ap.add_argument('--out')
args = ap.parse_args()
if args.empty:
    args.blank = True
OUT = args.out or os.path.join(HERE, 'Cozy-Paycheck-Budget-2027' + ('-Cozy-Night' if args.theme == 'night' else '')
                               + ('-Blank' if args.empty else '') + '.xlsx')

# ---- Brand palette (QuietWinsMoney: brand-kit.js) -------------------------------------------
if args.theme == 'blush':
    P = dict(bg='FBF4F2', card='FFFFFF', ink='2E1F2A', muted='6B5763', rose='A3506B', roseInk='7E3550',
             input='F8DCDC', line='EEE2DE', mint='DDF1EA', mintInk='076A5A', sand='FBF0D6', sandInk='9A5B00',
             lav='ECE6F6', lavInk='6B55A6', sky='E2EEF5', skyInk='2C6A8A', head='2E1F2A', headInk='FBF4F2',
             soft='F8DCDC', softInk='7E3550', title='7E3550', accent='7E3550')
    CHART = ['A3506B', '076A5A', 'D99A2B', '6B55A6', '2C6A8A', 'E58FA9', '8FCBB8', 'C9B8F2', '9CCFE8',
             'F2C77A', '7E3550', '6B5763']
else:  # Cozy Night: the same family, dark plum
    P = dict(bg='241821', card='2E1F2A', ink='F6E9E6', muted='C9B3BE', rose='E58FA9', roseInk='F3B6C7',
             input='4A2C3B', line='45303D', mint='1F4A40', mintInk='8FE0C8', sand='4A3A1E', sandInk='F2C77A',
             lav='3A3150', lavInk='C9B8F2', sky='1F3A48', skyInk='9CCFE8', head='A3506B', headInk='FFFFFF',
             soft='4A2C3B', softInk='F3B6C7', title='E58FA9', accent='F6E9E6')
    CHART = ['E58FA9', '8FE0C8', 'F2C77A', 'C9B8F2', '9CCFE8', 'F3B6C7', '5FB8A0', '9F8BD9', '6FA8C8',
             'D9A55A', 'B8607D', 'C9B3BE']
HEAD, BODY = 'Georgia', 'Arial'
YEAR_LABEL = '2027'


def fill(c):
    return PatternFill('solid', start_color=c, end_color=c)


def font(size=11, bold=False, color=None, name=BODY, italic=False):
    return Font(name=name, size=size, bold=bold, italic=italic, color=color or P['ink'])


side = Side(style='thin', color=P['line'])
BOX = Border(left=side, right=side, top=side, bottom=side)
MONEY = '#,##0.00;-#,##0.00;"–"'
MONEY0 = '#,##0;-#,##0;"–"'
DATE = 'ddd, mmm d'
SHORT = 'mmm d'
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
    ws[f'{col}1'].font = Font(name=HEAD, size=24, bold=True, color=P['title'])
    ws.row_dimensions[1].height = 40
    ws[f'{col}2'] = sub
    ws[f'{col}2'].font = font(11, color=P['muted'], italic=True)
    ws.row_dimensions[2].height = 20


def header_row(ws, row, c1, labels, color=None, height=34):
    for i, lab in enumerate(labels):
        c = ws.cell(row, c1 + i, lab)
        c.fill = fill(color or P['head'])
        c.font = font(10, bold=True, color=P['headInk'])
        c.alignment = CENTER
        c.border = BOX
    ws.row_dimensions[row].height = height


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


def band(ws, row, text, bg, ink, c1='B', c2='E', size=13, height=30):
    ws.merge_cells(f'{c1}{row}:{c2}{row}')
    c = ws[f'{c1}{row}']
    c.value = text
    c.font = Font(name=HEAD, size=size, bold=True, color=ink)
    c.fill = fill(bg)
    c.alignment = Alignment(vertical='center', indent=1)
    ws.row_dimensions[row].height = height


def banner(ws, ref_range, value, bg, ink, size=11, height=26):
    """A one-line summary strip (merged, centred, bold)."""
    ws.merge_cells(ref_range)
    first = ref_range.split(':')[0]
    cell(ws, first, value, f=font(size, bold=True, color=ink), bg=bg, al=CENTER, border=False)
    ws.row_dimensions[int(''.join(ch for ch in first if ch.isdigit()))].height = height


def note(ws, row, text, c1='C', c2='E', color=None, height=None, italic=False, size=10.5):
    ws.merge_cells(f'{c1}{row}:{c2}{row}')
    c = ws[f'{c1}{row}']
    c.value = text
    c.font = font(size, color=color or P['ink'], italic=italic)
    c.alignment = Alignment(wrap_text=True, vertical='top')
    if height:
        ws.row_dimensions[row].height = height


def dv_list(ws, formula, ref, prompt=None, strict=True):
    dv = DataValidation(type='list', formula1=formula, allow_blank=True)
    if prompt:
        dv.promptTitle, dv.prompt, dv.showInputMessage = 'Pick one', prompt, True
    dv.showErrorMessage = strict
    ws.add_data_validation(dv)
    dv.add(ref)


def dv_whole(ws, ref, lo, hi, msg):
    dv = DataValidation(type='whole', operator='between', formula1=str(lo), formula2=str(hi), allow_blank=True)
    dv.error, dv.errorTitle, dv.showErrorMessage = msg, 'Please check', True
    ws.add_data_validation(dv)
    dv.add(ref)


def dv_date(ws, ref):
    dv = DataValidation(type='date', operator='greaterThan', formula1='36526', allow_blank=True)
    dv.error, dv.errorTitle, dv.showErrorMessage = 'Type a date, for example 1/15/2027.', 'Date', True
    ws.add_data_validation(dv)
    dv.add(ref)


def style_chart(ch, title_text):
    ch.title = title_text
    ch.roundedCorners = False
    if ch.legend is not None:
        ch.legend.overlay = False
    ch.title.overlay = False
    if not isinstance(ch, DoughnutChart):
        ch.x_axis.delete = False
        ch.y_axis.delete = False
        ch.y_axis.majorGridlines = None


def color_points(series, colors):
    for i, c in enumerate(colors):
        pt = DataPoint(idx=i)
        pt.graphicalProperties.solidFill = c
        pt.graphicalProperties.line.solidFill = P['card']
        series.dPt.append(pt)


def color_series(series, color):
    series.graphicalProperties.solidFill = color
    series.graphicalProperties.line.solidFill = color


# =============================================================================
# Cell addresses shared by every tab
# =============================================================================
SU = 'Setup'
CUR, FREQ, FIRST, USUAL, PAYACC, ROLL = (f'{SU}!$D${r}' for r in range(5, 11))
INC0, INCN = 14, 5                                    # other income sources on Setup
ASOF, STARTBAL = f'{SU}!$D$21', f'{SU}!$D$22'
ACC0, ACCN = 26, 6                                    # accounts on Setup
ACCS = f'{SU}!$C${ACC0}:$C${ACC0 + ACCN - 1}'
CAT0, CATN = 35, 12                                   # spending categories on Setup
CATS = f'{SU}!$C${CAT0}:$C${CAT0 + CATN - 1}'
CATGRP = f'{SU}!$D${CAT0}:$D${CAT0 + CATN - 1}'
T, YR, FREQC = 'Lists!$B$3', 'Lists!$B$4', 'Lists!$B$5'   # today, plan year, pay-frequency code

PC0, PCN = 8, 53                       # Paychecks: first data row, rows (a year can have 53 Fridays)
PC1 = PC0 + PCN - 1
PAYDAYS = f'Paychecks!$C${PC0}:$C${PC1}'
PAYAMT = f'Paychecks!$F${PC0}:$F${PC1}'
B0, BN = 8, 30                         # Bills
B1 = B0 + BN - 1


def BR(c):
    return f'Bills!${c}${B0}:${c}${B1}'


BGRID = f'Bills!$J${B0}:$U${B1}'
LG0, LGN = 8, 500                      # Money Log
LG1 = LG0 + LGN - 1


def LGR(c):
    return f"'Money Log'!${c}${LG0}:${c}${LG1}"


LG_D, LG_A, LG_T, LG_C = LGR('B'), LGR('C'), LGR('D'), LGR('E')
LG_N = LGR('I')                         # hidden: Needs/Wants of the row's category (no array formulas, for Google Sheets)
J0, JN = 8, 12                         # Savings jars
J1 = J0 + JN - 1
JAR_TOTAL = f"'Savings Jars'!$E${J1 + 2}"
D0, DN = 11, 10                        # Debts
D1 = D0 + DN - 1


def DR(c):
    return f"'Debt Payoff'!${c}${D0}:${c}${D1}"


EXTRA_PP = "'Debt Payoff'!$D$7"
DEBTFREE = "'Debt Payoff'!$D$25"       # debt-free date (= start date when there is no debt)
EXTRA_ON = "IF(COUNTIF('Debt Payoff'!$C$11:$C$20,\">0\")=0,0,N('Debt Payoff'!$D$7))"  # extra only while there is debt
DC0, DCN = 8, 301                      # DebtCalc: month 0..300
DC1 = DC0 + DCN - 1
DY0, DYN = 8, 366                      # Daily
DY1 = DY0 + DYN - 1
MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September',
          'October', 'November', 'December']
FREQS = ['Weekly', 'Every 2 weeks', 'Twice a month (15th + last day)', 'Monthly']
INC_FREQS = FREQS + ['Just once']
REPEATS = ['Monthly', 'Every 3 months', 'Every 6 months', 'Yearly']
CURRENCIES = ['$', '€', '£', 'A$', 'C$', '¥', '₹', 'MAD', 'CHF', 'R', 'kr', 'zł']
ACC_TYPES = ['Checking', 'Savings', 'Cash', 'Credit card']
BILL_TYPES = ['Home', 'Utilities', 'Phone & internet', 'Transport', 'Insurance', 'Subscriptions',
              'Kids & family', 'Health', 'Other']
METHODS = ['Snowball (smallest balance first)', 'Avalanche (highest interest first)', 'My own order']

# ---- Example data --------------------------------------------------------------------------
EX_CUR, EX_FREQ, EX_FIRST, EX_PAY = '$', 'Every 2 weeks', dt.date(2027, 1, 8), 1850
ACCOUNTS = [('Everyday checking', 'Checking'), ('High-yield savings', 'Savings'), ('Cash', 'Cash'),
            ('Visa card', 'Credit card')]
OTHER_INCOME = [('Etsy side hustle', 300, 'Monthly', dt.date(2027, 1, 20), None, 'Everyday checking'),
                ('Tax refund', 640, 'Just once', dt.date(2027, 3, 12), None, 'High-yield savings')]
CATEGORIES = [('🛒 Groceries', 'Needs', 450), ('⛽ Gas & transport', 'Needs', 180), ('🏠 Home', 'Needs', 60),
              ('💊 Health', 'Needs', 40), ('🐾 Pets', 'Needs', 60), ('🧴 Personal care', 'Needs', 40),
              ('🍔 Eating out', 'Wants', 120), ('☕ Coffee & treats', 'Wants', 40), ('🎁 Gifts', 'Wants', 50),
              ('🎉 Fun', 'Wants', 80), ('👗 Clothes', 'Wants', 50), ('✨ Other', 'Wants', 40)]
BILLS = [  # name, amount, due day, repeats, first month, type, needs/wants, paid from
    ('Rent', 1150, 1, 'Monthly', None, 'Home', 'Needs', 'Everyday checking'),
    ('Renters insurance', 72, 3, 'Every 6 months', 'January', 'Insurance', 'Needs', 'Everyday checking'),
    ('Music app', 11, 5, 'Monthly', None, 'Subscriptions', 'Wants', 'Visa card'),
    ('Phone', 45, 8, 'Monthly', None, 'Phone & internet', 'Needs', 'Everyday checking'),
    ('Cloud storage', 3, 9, 'Monthly', None, 'Subscriptions', 'Wants', 'Visa card'),
    ('Car registration', 180, 10, 'Yearly', 'April', 'Transport', 'Needs', 'Everyday checking'),
    ('Car insurance', 110, 12, 'Monthly', None, 'Insurance', 'Needs', 'Everyday checking'),
    ('Water', 40, 14, 'Monthly', None, 'Utilities', 'Needs', 'Everyday checking'),
    ('Internet', 60, 15, 'Monthly', None, 'Phone & internet', 'Needs', 'Everyday checking'),
    ('Amazon Prime', 139, 18, 'Yearly', 'February', 'Subscriptions', 'Wants', 'Visa card'),
    ('Electricity', 85, 20, 'Monthly', None, 'Utilities', 'Needs', 'Everyday checking'),
    ('Streaming', 16, 22, 'Monthly', None, 'Subscriptions', 'Wants', 'Visa card'),
    ('Gym', 25, 25, 'Monthly', None, 'Subscriptions', 'Wants', 'Everyday checking'),
]
DEBTS = [  # name, balance, APR, minimum, due day
    ('Store card', 650, 0.2699, 25, 6), ('Visa card', 2400, 0.229, 60, 18),
    ('Car loan', 6200, 0.079, 285, 28), ('Student loan', 9800, 0.055, 180, 10),
]
JARS = [  # name, goal, already saved, per paycheck
    ('🛟 Emergency fund', 1000, 150, 60), ('🎄 Christmas 2027', 600, 0, 25),
    ('🚗 Car repairs', 500, 80, 25), ('🎁 Birthdays & gifts', 300, 0, 15),
    ('🌴 Summer trip', 1200, 100, 55),
]
LOG = [  # (month, day), amount, type, category, account, note
    ((1, 8), 86.40, 'Spend', '🛒 Groceries', 'Everyday checking', 'Big grocery shop'),
    ((1, 9), 42.00, 'Spend', '⛽ Gas & transport', 'Visa card', 'Gas'),
    ((1, 9), 5.75, 'Spend', '☕ Coffee & treats', 'Cash', 'Latte'),
    ((1, 10), 23.80, 'Spend', '🍔 Eating out', 'Visa card', 'Tacos with Sam'),
    ((1, 11), 18.99, 'Spend', '🏠 Home', 'Everyday checking', 'Storage boxes'),
    ((1, 12), 85.00, 'Income', 'Extra income', 'Cash', 'Sold the old desk'),
    ((1, 12), 31.20, 'Spend', '🛒 Groceries', 'Everyday checking', 'Top-up shop'),
    ((1, 14), 12.60, 'Spend', '💊 Health', 'Everyday checking', 'Pharmacy'),
    ((1, 14), 27.99, 'Spend', '🐾 Pets', 'Everyday checking', 'Cat food'),
    ((1, 15), 15.00, 'Spend', '🎉 Fun', 'Visa card', 'Movie night'),
]
NET_ASSETS = [('Everyday checking', 1240), ('High-yield savings', 2150), ('Retirement (401k)', 8400),
              ('Car (what it would sell for)', 9500)]
if args.blank:
    BILLS, JARS, LOG, DEBTS, OTHER_INCOME, NET_ASSETS = [], [], [], [], [], []
if args.empty:  # keep the category and account names as a gentle start, clear every amount
    EX_FIRST, EX_PAY = None, None
    CATEGORIES = [(c[0], c[1], None) for c in CATEGORIES]


# =============================================================================
# Formula builders
# =============================================================================
def raw_payday(n):
    """Formula text for the n-th payday (n may be an expression)."""
    F = FIRST
    semi_idx = f'(({n})-1+IF(DAY({F})>15,1,0))'
    semi = (f'IF(MOD({semi_idx},2)=0,DATE(YEAR({F}),MONTH({F})+INT({semi_idx}/2),15),'
            f'EOMONTH(DATE(YEAR({F}),MONTH({F})+INT({semi_idx}/2),1),0))')
    return f'CHOOSE({FREQC},{F}+7*(({n})-1),{F}+14*(({n})-1),{semi},EDATE({F},({n})-1))'


def dayadj(day, d):
    """Due day clamped to the length of d's month (31 -> 30 in April). Works on ranges too."""
    last = f'DAY(EOMONTH({d},0))'
    return f'({day}-({day}>{last})*({day}-{last}))'


def month_ok(m):
    """1 for every bill that is due in month number m (handles every 3/6 months and yearly)."""
    return f'(MOD({m}-{BR("X")}+12,{BR("W")})=0)'


def due_between(amt, day, s, e, bills=True, extra=''):
    """Sum of amounts whose due date (day of month) falls between s and e (a window spans <= 2 months)."""
    d_s = f'DATE(YEAR({s}),MONTH({s}),{dayadj(day, s)})'
    d_e = f'DATE(YEAR({e}),MONTH({e}),{dayadj(day, e)})'
    ok_s = month_ok(f'MONTH({s})') + '*' if bills else ''
    ok_e = month_ok(f'MONTH({e})') + '*' if bills else ''
    return (f'SUMPRODUCT({amt}*({day}>0){extra}*({ok_s}({d_s}>={s})*({d_s}<={e})'
            f'+(MONTH({e})<>MONTH({s}))*{ok_e}({d_e}>={s})*({d_e}<={e})))')


def bills_between(s, e):
    return due_between(BR('C'), BR('D'), s, e, True)


def debts_between(s, e):
    return due_between(DR('E'), DR('F'), s, e, False, f'*({DR("B")}<>"")*({DR("C")}>0)')


def inc(k, col):
    return f'{SU}!${col}${INC0 + k}'


def occ(k, s, e):
    """Amount other-income source k pays out between s and e (count of paydays x amount)."""
    F_, Z, A, K = inc(k, 'F'), inc(k, 'G'), inc(k, 'D'), inc(k, 'I')
    a = f'MAX({s},{F_})'
    b = f'IF(ISNUMBER({Z}),MIN({e},{Z}),{e})'
    am1 = f'({a}-1)'

    def cnt(x, step):
        return f'IF({x}<{F_},0,INT(({x}-{F_})/{step})+1)'

    def mdiff(x):
        return f'((YEAR({x})-YEAR({F_}))*12+MONTH({x})-MONTH({F_}))'

    def cntm(x):
        return f'IF({x}<{F_},0,{mdiff(x)}-(EDATE({F_},{mdiff(x)})>{x})+1)'

    def c15(x):
        return f'(YEAR({x})*12+MONTH({x})-(DAY({x})<15))'

    def ce(x):
        return f'(YEAR({x})*12+MONTH({x})-({x}<EOMONTH({x},0)))'
    weekly = f'{cnt(b, 7)}-{cnt(am1, 7)}'
    biweekly = f'{cnt(b, 14)}-{cnt(am1, 14)}'
    twice = f'{c15(b)}-{c15(am1)}+{ce(b)}-{ce(am1)}'
    monthly = f'{cntm(b)}-{cntm(am1)}'
    once = f'({F_}>={s})*({F_}<={e})'
    return (f'IF(OR(N({A})=0,NOT(ISNUMBER({F_}))),0,IF({b}<{a},0,'
            f'CHOOSE({K},{weekly},{biweekly},{twice},{monthly},{once}))*{A})')


def occ_day(k, d):
    """Other-income source k paid on day d (amount or 0)."""
    F_, Z, A, K = inc(k, 'F'), inc(k, 'G'), inc(k, 'D'), inc(k, 'I')
    hit = (f'CHOOSE({K},MOD({d}-{F_},7)=0,MOD({d}-{F_},14)=0,OR(DAY({d})=15,{d}=EOMONTH({d},0)),'
           f'{d}=EDATE({F_},(YEAR({d})-YEAR({F_}))*12+MONTH({d})-MONTH({F_})),{d}={F_})')
    return (f'IF(OR(N({A})=0,NOT(ISNUMBER({F_})),{d}<{F_},AND(ISNUMBER({Z}),{d}>{Z})),0,{hit}*{A})')


def log_sum(type_crit, s=None, e=None):
    crit = f'{LG_A},{LG_T},"{type_crit}"'
    if s is not None:
        crit += f',{LG_D},">="&{s},{LG_D},"<="&{e}'
    return f'SUMIFS({crit})'


def cat_spent(cat, s, e):
    return f'SUMIFS({LG_A},{LG_T},"<>Income",{LG_C},{cat},{LG_D},">="&{s},{LG_D},"<="&{e})'


def money_txt(x, fmt='#,##0'):
    """Currency text that shows -$18 rather than $-18."""
    return f'IF(({x})<0,"-","")&{CUR}&TEXT(ABS({x}),"{fmt}")'


def bar(part, whole, color_cells=10):
    return (f'REPT("▮",MIN({color_cells},ROUND({color_cells}*{part}/{whole},0)))'
            f'&REPT("▯",MAX(0,{color_cells}-ROUND({color_cells}*{part}/{whole},0)))')


# =============================================================================
# Tab: Start Here
# =============================================================================
st = sheet('Start Here', P['rose'], [3, 5, 30, 34, 50], rows=70)
title(st, 'Cozy Paycheck Budget ' + YEAR_LABEL, 'Complete edition · ADHD-friendly · one paycheck at a time · by QuietWinsMoney')
band(st, 4, '☕  Start in 3 small steps (about 10 minutes)', P['soft'], P['softInk'])
note(st, 5, ('Pink cells are yours to type in. Everything else fills itself in. This is the blank copy: it starts empty, '
             'with only the category names filled in. Want to see it working first? Open the copy with example numbers.')
     if args.empty else
     ('Pink cells are yours to type in. Everything else fills itself in. It comes with example numbers '
      'so you never start from a blank page: just type over them, or use the blank copy.'), height=32, color=P['muted'])
steps = [(P['mint'], P['mintInk'], 'Step 1 · Setup',
          'Open Setup. Pick your currency, how often you are paid, your first payday and your usual paycheck. '
          'Add other income, your accounts and your spending categories if you like.'),
         (P['sand'], P['sandInk'], 'Step 2 · Bills and debts',
          'Open Bills: type each bill, its amount and the day it is due. Then open Debt Payoff and type your debts. '
          'The planner works out which paycheck pays what.'),
         (P['lav'], P['lavInk'], 'Step 3 · Each day, open Today',
          'Today shows the one number that matters: what is left to spend until your next payday. '
          'When you buy something, add one line to the Money Log. That is it.')]
r = 7
for bg, ink, head, text in steps:
    band(st, r, head, bg, ink)
    note(st, r + 1, text, height=34)
    r += 3
band(st, 17, '🗺️  Your 16 tabs', P['soft'], P['softInk'])
TABS = [
    ('🌿 Every day', [('Today', 'Your calm home screen: left to spend, safe per day, the next bill, the lowest your balance gets before payday, your wins.'),
                     ('Money Log', 'One line per spend or extra income. Takes 10 seconds.'),
                     ('Paycheck Plan', 'Pick a paycheck: the bills it pays, its budget by category and what is left.')]),
    ('🧾 Plan', [('Setup', 'Pay, other income, accounts, categories and monthly budgets.'),
                ('Paychecks', 'Every payday of the year with its bills, debt, savings and leftover (it can roll over to the next one).'),
                ('Bills', 'Monthly, every 3 or 6 months, or yearly. Tick ✓ when paid.'),
                ('Debt Payoff', 'Snowball, avalanche or your own order, with your debt-free date.'),
                ('Savings Jars', 'Sinking funds, filled a little from every paycheck.')]),
    ('📊 See it', [('Calendar', 'Bills, debt payments and paydays on a month calendar.'),
                  ('Daily', '365 days of your balance, so you see a low point before it happens.'),
                  ('Month', 'Budget vs spent by category, bills still to pay and a chart, for any month.'),
                  ('50-30-20', 'Needs, wants and savings vs your target split (50/30/20, 70/20/10, your own).'),
                  ('Subscriptions', 'Every subscription in one place: monthly and yearly cost.'),
                  ('Net Worth', 'What you own minus what you owe, month by month.'),
                  ('Year', 'Your whole year with charts.')])]
r = 18
for group, items in TABS:
    cell(st, f'C{r}', group, f=font(10.5, bold=True, color=P['rose']), bg=P['bg'], border=False)
    r += 1
    for name, what in items:
        cell(st, f'C{r}', name, f=font(10.5, bold=True))
        st.merge_cells(f'D{r}:E{r}')
        cell(st, f'D{r}', what, f=font(10, color=P['muted']))
        st.row_dimensions[r].height = 22
        r += 1
r += 1
band(st, r, '💡  Good to know', P['mint'], P['mintInk'])
tips = ['A paycheck was different this time? Type the real amount in "Different amount?" on the Paychecks tab. Clear it to go back to your usual pay.',
        'Leftover money can roll into your next paycheck (turn it on or off on Setup).',
        'Costs with no fixed date (gifts, car repairs): make a Savings Jar so a little goes aside every paycheck.',
        'Works for any year: change the first payday and the whole planner moves with it.',
        'Google Sheets: if an emoji looks like a box, that is just your font. Everything still works.',
        'This planner is a budgeting tool, not financial advice.']
for i, t in enumerate(tips):
    note(st, r + 1 + i, '•  ' + t, height=30)

# =============================================================================
# Tab: Setup
# =============================================================================
su = sheet('Setup', P['rose'], [3, 3, 32, 20, 17, 17, 17, 20, 3], rows=50, cols=12)
title(su, 'Setup', 'Type in the pink cells. You can come back and change anything at any time.')
band(su, 4, '1 · Your main pay', P['mint'], P['mintInk'], 'C', 'H')


def setting(r, lab, val, fmt, hint):
    cell(su, f'C{r}', lab, f=font(11, bold=True))
    cell(su, f'D{r}', val, fmt, f=font(11.5, bold=True, color=P['accent']), bg=P['input'], al=CENTER)
    su.merge_cells(f'E{r}:H{r}')
    cell(su, f'E{r}', hint, f=font(9.5, color=P['muted'], italic=True), bg=P['bg'], border=False)
    su.row_dimensions[r].height = 24


for args_ in [(5, 'Currency', EX_CUR, None, 'Pick from the list.'),
              (6, 'How often are you paid?', EX_FREQ, None, 'Twice a month = the 15th and the last day of the month.'),
              (7, 'First payday of the year', EX_FIRST, 'mmmm d, yyyy', 'Your first payday in ' + YEAR_LABEL + '.'),
              (8, 'Usual paycheck (after tax)', EX_PAY, MONEY, 'What usually lands in your bank.'),
              (9, 'Paid into', 'Everyday checking', None, 'Which account your pay goes to.'),
              (10, 'Roll leftover into the next paycheck?', 'Yes', None, 'Yes = what is left when a paycheck ends is added to the next one.')]:
    setting(*args_)
dv_list(su, '"' + ','.join(CURRENCIES) + '"', 'D5')
dv_list(su, '"' + ','.join(FREQS) + '"', 'D6')
dv_list(su, f'={ACCS}', 'D9')
dv_list(su, '"Yes,No"', 'D10')
dv_date(su, 'D7')

band(su, 12, '2 · Other income (optional: side hustle, second job, benefits)', P['sand'], P['sandInk'], 'C', 'H')
header_row(su, 13, 3, ['Name', 'Amount', 'How often', 'First date', 'Last date (optional)', 'Into account'], height=30)
su['D13'] = f'="Amount ("&{CUR}&")"'
for k in range(INCN):
    r = INC0 + k
    o = OTHER_INCOME[k] if k < len(OTHER_INCOME) else (None,) * 6
    cell(su, f'C{r}', o[0], f=font(10.5, bold=True), bg=P['input'])
    cell(su, f'D{r}', o[1], MONEY, bg=P['input'], al=RIGHT)
    cell(su, f'E{r}', o[2], bg=P['input'], al=CENTER)
    cell(su, f'F{r}', o[3], 'mmm d, yyyy', bg=P['input'], al=CENTER)
    cell(su, f'G{r}', o[4], 'mmm d, yyyy', bg=P['input'], al=CENTER)
    cell(su, f'H{r}', o[5], bg=P['input'])
    su[f'I{r}'] = f'=IFERROR(MATCH(E{r},Lists!$H$2:$H$6,0),4)'
    su.row_dimensions[r].height = 22
dv_list(su, '"' + ','.join(INC_FREQS) + '"', f'E{INC0}:E{INC0 + INCN - 1}')
dv_list(su, f'={ACCS}', f'H{INC0}:H{INC0 + INCN - 1}')
dv_date(su, f'F{INC0}:G{INC0 + INCN - 1}')
su.column_dimensions['I'].hidden = True

band(su, 20, '3 · Where you are starting from', P['lav'], P['lavInk'], 'C', 'H')
setting(21, 'Start date', dt.date(2027, 1, 1), 'mmm d, yyyy', 'Debt Payoff and the Daily tab start from this day.')
setting(22, 'Money in your spending account that day', 1650 if not args.blank else None, MONEY, 'The Daily tab uses it to show your balance ahead.')
dv_date(su, 'D21')

band(su, 24, '4 · Your accounts (for the "paid from" drop-downs)', P['sky'], P['skyInk'], 'C', 'H')
header_row(su, 25, 3, ['Account', 'Type'], height=26)
for k in range(ACCN):
    r = ACC0 + k
    a = ACCOUNTS[k] if k < len(ACCOUNTS) else (None, None)
    cell(su, f'C{r}', a[0], f=font(10.5, bold=True), bg=P['input'])
    cell(su, f'D{r}', a[1], bg=P['input'], al=CENTER)
dv_list(su, '"' + ','.join(ACC_TYPES) + '"', f'D{ACC0}:D{ACC0 + ACCN - 1}')

band(su, 33, '5 · Spending categories and monthly budgets', P['soft'], P['softInk'], 'C', 'H')
header_row(su, 34, 3, ['Category', 'Needs or Wants', 'Monthly budget'], height=28)
su['E34'] = f'="Monthly budget ("&{CUR}&")"'
for k in range(CATN):
    r = CAT0 + k
    c_ = CATEGORIES[k] if k < len(CATEGORIES) else (None, None, None)
    cell(su, f'C{r}', c_[0], f=font(10.5), bg=P['input'])
    cell(su, f'D{r}', c_[1], bg=P['input'], al=CENTER)
    cell(su, f'E{r}', c_[2], MONEY0, bg=P['input'], al=RIGHT)
CATTOT = f'{SU}!$E${CAT0 + CATN}'
cell(su, f'C{CAT0 + CATN}', 'Total spending budget', f=font(10.5, bold=True), bg=P['soft'])
cell(su, f'D{CAT0 + CATN}', '', bg=P['soft'])
cell(su, f'E{CAT0 + CATN}', f'=SUM(E{CAT0}:E{CAT0 + CATN - 1})', MONEY0, f=font(10.5, bold=True), bg=P['soft'], al=RIGHT)
dv_list(su, '"Needs,Wants"', f'D{CAT0}:D{CAT0 + CATN - 1}')
su.merge_cells(f'F{CAT0}:H{CAT0 + 4}')
cell(su, f'F{CAT0}', 'Needs = things you can\'t skip (groceries, gas, medicine).\n\nWants = nice to have (eating out, fun).\n\n'
     'Fewer categories means less thinking each time you log a spend.', f=font(9.5, color=P['muted'], italic=True),
     bg=P['bg'], al=Alignment(wrap_text=True, vertical='top', indent=1), border=False)

# =============================================================================
# Hidden tab: Lists
# =============================================================================
ls = wb.create_sheet('Lists')
ls['A1'] = 'Helper values. Please do not edit.'
ls['A2'], ls['B2'] = 'Pretend today is (leave blank)', dt.date.fromisoformat(args.today) if args.today else None
ls['B2'].number_format = 'yyyy-mm-dd'
ls['A3'], ls['B3'] = 'Today', '=IF(B2="",TODAY(),B2)'
ls['A4'], ls['B4'] = 'Plan year', f'=IF(ISNUMBER({FIRST}),YEAR({FIRST}),{YEAR_LABEL})'
ls['A5'], ls['B5'] = 'Pay frequency code', f'=IFERROR(MATCH({FREQ},$D$2:$D$5,0),2)'
ls['B3'].number_format = 'yyyy-mm-dd'
for i, f_ in enumerate(FREQS):
    ls[f'D{2 + i}'] = f_
for i, m in enumerate(MONTHS):
    ls[f'F{2 + i}'] = m
ls['F14'] = 'Whole year'
for i, f_ in enumerate(INC_FREQS):
    ls[f'H{2 + i}'] = f_
for i, (rp, stp) in enumerate(zip(REPEATS, [1, 3, 6, 12])):
    ls[f'J{2 + i}'], ls[f'K{2 + i}'] = rp, stp
for i, m in enumerate(METHODS):
    ls[f'M{2 + i}'] = m
ls.sheet_state = 'hidden'

# =============================================================================
# Tab: Paychecks
# =============================================================================
pc = sheet('Paychecks', P['lavInk'], [2, 5, 13, 13, 12, 12, 12, 11, 12, 12, 12, 13, 12, 13, 24], rows=PC1 + 6, cols=16)
title(pc, 'Paychecks ' + YEAR_LABEL, 'Every payday, what it has to cover, and what is left. Pink = you can type in it.')
banner(pc, 'B4:O4', f'="This year: "&COUNT(C{PC0}:C{PC1})&" paychecks · "&{CUR}&TEXT(SUM(F{PC0}:G{PC1}),"#,##0")&" coming in · "&SUM(R{PC0}:R{PC1})&" finished in the green so far 🌱"',
       P['mint'], P['mintInk'])
labels = ['#', 'Payday', 'Covers until', 'Different amount?', 'Paycheck', 'Other income', 'Carried in',
          'Bills & subs', 'Debt payments', 'Savings jars', 'Ready to spend', 'Spent', 'Left', 'How it went']
header_row(pc, PC0 - 1, 2, labels)
for col, lab in zip('FGHIJKLMN', labels[4:13]):
    pc[f'{col}{PC0 - 1}'] = f'="{lab} ("&{CUR}&")"'
for k in range(PCN):
    r, n = PC0 + k, k + 1
    pc[f'S{r}'] = f'=IFERROR({raw_payday(n)},"")'                     # raw payday
    pc[f'P{r}'] = f'=IFERROR({raw_payday(n + 1)},"")'                 # next payday
    pc[f'Q{r}'] = f'=IF(C{r}="",0,IF(AND({T}>=C{r},{T}<=D{r}),1,0))'  # current paycheck flag
    pc[f'R{r}'] = f'=IF(C{r}="",0,IF(AND({T}>D{r},N{r}>=0),1,0))'     # finished in the green flag
    for k2 in range(INCN):
        pc[f'{L(20 + k2)}{r}'] = f'=IF(C{r}="",0,{occ(k2, f"C{r}", f"D{r}")})'
    carry = f'IF({ROLL}<>"Yes",0,IF(D{r - 1}<{T},N(N{r - 1}),0))' if n > 1 else '0'
    vals = {
        'B': (f'=IF(C{r}="","",{n})', 'General'),
        'C': (f'=IF(S{r}="","",IF(YEAR(S{r})={YR},S{r},""))', DATE),
        'D': (f'=IF(C{r}="","",P{r}-1)', DATE),
        'E': (None, MONEY),
        'F': (f'=IF(C{r}="","",IF(ISNUMBER(E{r}),E{r},{USUAL}))', MONEY),
        'G': (f'=IF(C{r}="","",SUM(T{r}:X{r})+{log_sum("Income", f"C{r}", f"D{r}")})', MONEY),
        'H': (f'=IF(C{r}="","",{carry})', MONEY),
        'I': (f'=IF(C{r}="","",{bills_between(f"C{r}", f"D{r}")})', MONEY),
        'J': (f'=IF(C{r}="","",IF(C{r}>{DEBTFREE},0,{debts_between(f"C{r}", f"D{r}")}+{EXTRA_ON}))', MONEY),
        'K': (f'=IF(C{r}="","",{JAR_TOTAL})', MONEY),
        'L': (f'=IF(C{r}="","",F{r}+G{r}+H{r}-I{r}-J{r}-K{r})', MONEY),
        'M': (f'=IF(C{r}="","",{log_sum("<>Income", f"C{r}", f"D{r}")})', MONEY),
        'N': (f'=IF(C{r}="","",L{r}-M{r})', MONEY),
        'O': (f'=IF(C{r}="","",IF({T}<C{r},IF(L{r}<0,"💗 Tight one: plan ahead","Coming up"),IF(N{r}>=0,IF({T}>D{r},"🌱 Finished in the green","🌿 On track"),"💗 Over by "&{CUR}&TEXT(-N{r},"#,##0"))))', 'General'),
    }
    for col, (v, fmt) in vals.items():
        cell(pc, f'{col}{r}', v, fmt, f=font(10.5, bold=col in 'LN'), bg=P['input'] if col == 'E' else P['card'],
             al=CENTER if col in 'BO' else (RIGHT if col in 'EFGHIJKLMN' else LEFT))
    pc.row_dimensions[r].height = 20
for col in ['P', 'Q', 'R', 'S'] + [L(20 + k2) for k2 in range(INCN)]:
    pc.column_dimensions[col].hidden = True
rng = f'B{PC0}:O{PC1}'
pc.conditional_formatting.add(rng, FormulaRule(formula=[f'$Q{PC0}=1'], fill=fill(P['sand']), font=font(10.5, bold=True, color=P['sandInk'])))
pc.conditional_formatting.add(f'N{PC0}:N{PC1}', FormulaRule(formula=[f'AND(ISNUMBER(N{PC0}),N{PC0}<0)'], font=font(10.5, bold=True, color=P['rose'])))
pc.conditional_formatting.add(f'L{PC0}:L{PC1}', FormulaRule(formula=[f'AND(ISNUMBER(L{PC0}),L{PC0}<0)'], fill=fill(P['soft']), font=font(10.5, bold=True, color=P['rose'])))
pc.conditional_formatting.add(rng, FormulaRule(formula=[f'$C{PC0}=""'], fill=fill(P['bg']), font=font(10.5, color=P['bg']), border=Border()))
pc.freeze_panes = f'C{PC0}'

# =============================================================================
# Tab: Bills
# =============================================================================
bw = [2, 20, 11, 8, 15, 11, 15, 10, 17] + [5] * 12 + [10]
bl = sheet('Bills', P['sandInk'], bw, rows=B1 + 6, cols=30)
title(bl, 'Bills', 'Type each bill, the day of the month it is due (1 to 31) and how often it repeats. Tick ✓ when paid.')
MON = 'Month!$D$3'      # month number picked on the Month tab
PPS, PPE = "'Paycheck Plan'!$N$2", "'Paycheck Plan'!$N$3"
CALM = 'Calendar!$J$3'
banner(bl, 'B4:I4', f'="About "&{CUR}&TEXT(SUM(AC{B0}:AC{B1}),"#,##0")&" a month · "&COUNTA(B{B0}:B{B1})&" bills · "&COUNTIF(G{B0}:G{B1},"Subscriptions")&" subscriptions"',
       P['sand'], P['sandInk'])
bl.merge_cells('J4:V4')
cell(bl, 'J4', f'=COUNTIF(J{B0}:U{B1},"✓")&" ticked off this year ✓"', f=font(11, bold=True, color=P['mintInk']), bg=P['mint'], al=CENTER, border=False)
header_row(bl, B0 - 1, 2, ['Bill', 'Amount', 'Due day', 'Repeats', 'First month', 'Type', 'Needs or Wants', 'Paid from']
           + [m[:3] for m in MONTHS] + ['Next due'])
bl[f'C{B0 - 1}'] = f'="Amount ("&{CUR}&")"'
for k in range(BN):
    r = B0 + k
    b = BILLS[k] if k < len(BILLS) else (None,) * 8
    named = f'OR(B{r}="",N(D{r})=0)'
    for col, v, fmt, al, f_ in [('B', b[0], None, LEFT, font(10.5, bold=True)), ('C', b[1], MONEY, RIGHT, None),
                                ('D', b[2], '0', CENTER, None), ('E', b[3], None, CENTER, None),
                                ('F', b[4], None, CENTER, None), ('G', b[5], None, LEFT, None),
                                ('H', b[6], None, CENTER, None), ('I', b[7], None, LEFT, None)]:
        cell(bl, f'{col}{r}', v, fmt, f=f_, bg=P['input'], al=al)
    for m in range(12):
        tick = '✓' if (m == 0 and b[0] and b[2] < 15 and (b[3] == 'Monthly' or b[4] == 'January')) else None
        cell(bl, f'{L(10 + m)}{r}', tick, f=font(11, bold=True, color=P['mintInk']), al=CENTER)
    # helpers: W step in months, X first month number
    bl[f'W{r}'] = f'=IF(B{r}="",1,IFERROR(INDEX(Lists!$K$2:$K$5,MATCH(E{r},Lists!$J$2:$J$5,0)),1))'
    bl[f'X{r}'] = f'=IF(OR(W{r}=1,F{r}=""),1,IFERROR(MATCH(F{r},Lists!$F$2:$F$13,0),1))'

    def ok(m, r=r):
        return f'(MOD({m}-X{r}+12,W{r})=0)'
    # V: next due date (skips this month once ticked)
    k_next = f'(MOD(X{r}-MONTH({T})-1+120,W{r})+1)'
    this_m = f'DATE(YEAR({T}),MONTH({T}),{dayadj(f"D{r}", T)})'
    nx = f'EDATE(DATE(YEAR({T}),MONTH({T}),1),{k_next})'
    next_m = f'DATE(YEAR({nx}),MONTH({nx}),{dayadj(f"D{r}", nx)})'
    paid = f'AND(YEAR({T})={YR},INDEX($J{r}:$U{r},MONTH({T}))="✓")'
    cell(bl, f'V{r}', f'=IF({named},"",IF(AND({ok(f"MONTH({T})")},NOT({paid}),{this_m}>={T}),{this_m},{next_m}))', SHORT,
         f=font(10, color=P['muted']), al=CENTER)
    # Y: day shown on the Calendar for the picked month
    cm = f'DATE({YR},{CALM},1)'
    bl[f'Y{r}'] = f'=IF(OR({named},NOT({ok(CALM)})),"",{dayadj(f"D{r}", cm)})'
    # Z: sort key for the Paycheck Plan list (due date inside that paycheck)
    d_s = f'DATE(YEAR({PPS}),MONTH({PPS}),{dayadj(f"D{r}", PPS)})'
    d_e = f'DATE(YEAR({PPE}),MONTH({PPE}),{dayadj(f"D{r}", PPE)})'
    in_s = f'AND({ok(f"MONTH({PPS})")},{d_s}>={PPS},{d_s}<={PPE})'
    in_e = f'AND(MONTH({PPE})<>MONTH({PPS}),{ok(f"MONTH({PPE})")},{d_e}>={PPS},{d_e}<={PPE})'
    bl[f'Z{r}'] = f'=IF({named},"",IF({in_s},{d_s}+ROW()/10000,IF({in_e},{d_e}+ROW()/10000,"")))'
    # AA: sort key for the Month tab's "still to pay" list
    mm = f'DATE({YR},{MON},1)'
    bl[f'AA{r}'] = f'=IF(OR({named},NOT({ok(MON)})),"",IF(INDEX($J{r}:$U{r},{MON})="✓","",{dayadj(f"D{r}", mm)}+ROW()/10000))'
    # AB: row of each subscription (Subscriptions tab), AC: monthly cost
    bl[f'AB{r}'] = f'=IF(AND(B{r}<>"",G{r}="Subscriptions"),ROW(),"")'
    bl[f'AC{r}'] = f'=IF(B{r}="",0,N(C{r})/W{r})'
    bl.row_dimensions[r].height = 20
for col in ['W', 'X', 'Y', 'Z', 'AA', 'AB', 'AC']:
    bl.column_dimensions[col].hidden = True
dv_list(bl, '"' + ','.join(REPEATS) + '"', f'E{B0}:E{B1}')
dv_list(bl, '=Lists!$F$2:$F$13', f'F{B0}:F{B1}', 'Only for bills every 3 months, 6 months or yearly: the month of the first one this year.')
dv_list(bl, '"' + ','.join(BILL_TYPES) + '"', f'G{B0}:G{B1}')
dv_list(bl, '"Needs,Wants"', f'H{B0}:H{B1}')
dv_list(bl, f'={ACCS}', f'I{B0}:I{B1}')
dv_list(bl, '"✓"', f'J{B0}:U{B1}', 'Tick ✓ when this bill is paid this month.')
dv_whole(bl, f'D{B0}:D{B1}', 1, 31, 'Type a day of the month from 1 to 31.')
for m in range(12):   # months a bill is not due in are greyed out
    col = L(10 + m)
    bl.conditional_formatting.add(f'{col}{B0}:{col}{B1}', FormulaRule(
        formula=[f'AND($B{B0}<>"",MOD({m + 1}-$X{B0}+12,$W{B0})<>0)'], fill=fill(P['bg'])))
bl.conditional_formatting.add(f'J{B0}:U{B1}', FormulaRule(formula=[f'J{B0}="✓"'], fill=fill(P['mint'])))
bl.freeze_panes = f'C{B0}'

# =============================================================================
# Tab: Debt Payoff  (inputs + results; the month-by-month plan runs on hidden DebtCalc)
# =============================================================================
dp = sheet('Debt Payoff', P['rose'], [2, 20, 13, 10, 12, 9, 10, 9, 14, 10, 16, 15], rows=60, cols=20)
title(dp, 'Debt Payoff', 'Type your debts. Pick a method. The plan shows when each one is gone and your debt-free date.')
TODAY_M = f'MAX(0,(YEAR({T})-YEAR({ASOF}))*12+MONTH({T})-MONTH({ASOF}))'
banner(dp, 'B4:L4', f'=IF(COUNT(C{D0}:C{D1})=0,"No debts here. 🌿 Lovely.","Debt-free by "&TEXT(D25,"mmmm yyyy")&" · "&D26&" months to go · "&{CUR}&TEXT(D27,"#,##0")&" interest on the way")',
       P['soft'], P['softInk'], size=12, height=30)
for r, lab, val, fmt in [(6, 'Method', METHODS[0], None), (7, 'Extra toward debt, every paycheck', None if args.empty else 50, MONEY)]:
    cell(dp, f'B{r}', lab, f=font(11, bold=True))
    cell(dp, f'C{r}', None)
    dp.merge_cells(f'B{r}:C{r}')
    cell(dp, f'D{r}', val, fmt, f=font(11, bold=True, color=P['accent']), bg=P['input'], al=CENTER)
    for c_ in 'EF':
        cell(dp, f'{c_}{r}', None, bg=P['input'])
    dp.merge_cells(f'D{r}:F{r}')
    dp.row_dimensions[r].height = 24
dv_list(dp, '=Lists!$M$2:$M$4', 'D6', 'Snowball = quick wins first (good for motivation). Avalanche = least interest.')
cell(dp, 'B8', 'That is about this much extra a month', f=font(10, color=P['muted']))
cell(dp, 'C8', None)
dp.merge_cells('B8:C8')
cell(dp, 'D8', f'=N(D7)*MAX(1,COUNT({PAYDAYS}))/12', MONEY, f=font(10.5, bold=True, color=P['muted']), al=CENTER)
dp.merge_cells('D8:F8')
dp['M6'] = '=IFERROR(MATCH(D6,Lists!$M$2:$M$4,0),1)'
dp.merge_cells('H6:L8')
cell(dp, 'H6', 'Every paycheck pays the minimums plus your extra. When a debt is gone, its minimum rolls '
     'into the next one, so the snowball grows. "Gone by" assumes you keep paying the same total each month.',
     f=font(9.5, color=P['muted'], italic=True), bg=P['bg'], al=Alignment(wrap_text=True, vertical='top'), border=False)
header_row(dp, D0 - 1, 2, ['Debt', 'Balance now', 'Interest (APR)', 'Minimum a month', 'Due day', 'My order (optional)',
                           'Order', 'Gone by', 'Months', 'With minimums only', 'Balance today (plan)'])
for col, lab in zip('CEL', ['Balance now', 'Minimum a month', 'Balance today (plan)']):
    dp[f'{col}{D0 - 1}'] = f'="{lab} ("&{CUR}&")"'
for k in range(DN):
    r = D0 + k
    d = DEBTS[k] if k < len(DEBTS) else (None,) * 5
    for col, v, fmt, al, f_ in [('B', d[0], None, LEFT, font(10.5, bold=True)), ('C', d[1], MONEY, RIGHT, None),
                                ('D', d[2], '0.00%', CENTER, None), ('E', d[3], MONEY, RIGHT, None),
                                ('F', d[4], '0', CENTER, None), ('G', None, '0', CENTER, None)]:
        cell(dp, f'{col}{r}', v, fmt, f=f_, bg=P['input'], al=al)
    has = f'AND(B{r}<>"",N(C{r})>0)'
    dp[f'M{r}'] = f'=IF({has},CHOOSE($M$6,N(C{r}),-N(D{r}),IF(ISNUMBER(G{r}),G{r},1000+ROW())),1E+12+ROW())'   # sort key
    dp[f'N{r}'] = f'=COUNTIF($M${D0}:$M${D1},"<"&M{r})+1'                                                       # payoff order
    pm = f'INDEX(DebtCalc!$G$6:$P$6,N{r})'
    cell(dp, f'H{r}', f'=IF({has},N{r},"")', '0', f=font(11, bold=True, color=P['rose']), al=CENTER)
    cell(dp, f'I{r}', f'=IF({has},IF({pm}>300,"25+ years",EDATE({ASOF},{pm})),"")', 'mmm yyyy', f=font(10.5, bold=True), al=CENTER)
    cell(dp, f'J{r}', f'=IF({has},IF({pm}>300,"",{pm}),"")', '0', al=CENTER)
    nper = f'IF(N(D{r})=0,N(C{r})/E{r},NPER(D{r}/12,-E{r},C{r}))'
    dp[f'R{r}'] = f'=IF({has},IFERROR(ROUNDUP({nper},0),9999),"")'
    cell(dp, f'K{r}', f'=IF({has},IF(R{r}>=9999,"never at this payment",EDATE({ASOF},R{r})),"")', 'mmm yyyy',
         f=font(10, color=P['muted']), al=CENTER)
    dp[f'S{r}'] = f'=IF({has},IF(R{r}>=9999,0,MAX(0,R{r}*E{r}-C{r})),0)'                                        # interest, minimums only
    cell(dp, f'L{r}', f'=IF({has},INDEX(DebtCalc!$G${DC0}:$P${DC1},MIN({TODAY_M},300)+1,N{r}),"")', MONEY, al=RIGHT)
    # O: sort key for the Paycheck Plan list, P: next due date, Q: Calendar day
    pd_s = f'DATE(YEAR({PPS}),MONTH({PPS}),{dayadj(f"F{r}", PPS)})'
    pd_e = f'DATE(YEAR({PPE}),MONTH({PPE}),{dayadj(f"F{r}", PPE)})'
    dp[f'O{r}'] = (f'=IF(OR(NOT({has}),N(F{r})=0,{PPS}>$D$25),"",IF(AND({pd_s}>={PPS},{pd_s}<={PPE}),{pd_s}+ROW()/10000,'
                   f'IF(AND(MONTH({PPE})<>MONTH({PPS}),{pd_e}>={PPS},{pd_e}<={PPE}),{pd_e}+ROW()/10000,"")))')
    this_m = f'DATE(YEAR({T}),MONTH({T}),{dayadj(f"F{r}", T)})'
    nx = f'EDATE(DATE(YEAR({T}),MONTH({T}),1),1)'
    dp[f'P{r}'] = f'=IF(OR(NOT({has}),N(F{r})=0),"",IF({this_m}>={T},{this_m},DATE(YEAR({nx}),MONTH({nx}),{dayadj(f"F{r}", nx)})))'
    cm = f'DATE({YR},{CALM},1)'
    dp[f'Q{r}'] = f'=IF(OR(NOT({has}),N(F{r})=0,{cm}>$D$25),"",{dayadj(f"F{r}", cm)})'
    dp.row_dimensions[r].height = 21
for col in 'MNOPQRS':
    dp.column_dimensions[col].hidden = True
dv_whole(dp, f'F{D0}:F{D1}', 1, 31, 'Type a day of the month from 1 to 31.')
cell(dp, f'B{D1 + 1}', 'Total', f=font(10.5, bold=True), bg=P['soft'])
for col, v in [('C', f'=SUM(C{D0}:C{D1})'), ('E', f'=SUM(E{D0}:E{D1})'), ('L', f'=SUM(L{D0}:L{D1})')]:
    cell(dp, f'{col}{D1 + 1}', v, MONEY, f=font(10.5, bold=True), bg=P['soft'], al=RIGHT)
for col in 'DFGHIJK':
    cell(dp, f'{col}{D1 + 1}', '', bg=P['soft'])
dp.conditional_formatting.add(f'B{D0}:L{D1}', FormulaRule(formula=[f'AND($B{D0}<>"",ISNUMBER($L{D0}),$L{D0}<=0)'], fill=fill(P['mint'])))

band(dp, 24, '🎯  Your plan', P['mint'], P['mintInk'], 'B', 'F')
summary = [(25, 'Debt-free date', f'=IF(COUNT(C{D0}:C{D1})=0,{ASOF},EDATE({ASOF},MIN(301,DebtCalc!$C$5)))', 'mmmm yyyy'),
           (26, 'Months to go from today', f'=IF(COUNT(C{D0}:C{D1})=0,0,MAX(0,DebtCalc!$C$5-{TODAY_M}))', '0'),
           (27, 'Interest you will pay', '=DebtCalc!$C$6', MONEY),
           (28, 'Interest with minimums only', f'=SUM(S{D0}:S{D1})', MONEY),
           (29, 'Your plan saves you', '=MAX(0,D28-D27)', MONEY),
           (30, 'Paid off so far (plan)', f'=IF(N(C{D1 + 1})=0,"",1-L{D1 + 1}/C{D1 + 1})', '0%')]
for r, lab, v, fmt in summary:
    cell(dp, f'B{r}', lab, f=font(10.5, bold=True))
    cell(dp, f'C{r}', None)
    dp.merge_cells(f'B{r}:C{r}')
    big = r in (25, 29)
    cell(dp, f'D{r}', v, fmt, f=font(12, bold=True, color=P['mintInk']), bg=P['mint'] if big else P['card'], al=CENTER)
    for c_ in 'EF':
        cell(dp, f'{c_}{r}', None, bg=P['mint'] if big else P['card'])
    dp.merge_cells(f'D{r}:F{r}')
    dp.row_dimensions[r].height = 24
cell(dp, 'D31', f'=IF(D30="","",REPT("●",ROUND(D30*10,0))&REPT("○",10-ROUND(D30*10,0)))', f=font(12, color=P['mintInk']), bg=P['bg'], al=CENTER, border=False)
dp.merge_cells('D31:F31')

# ---- Hidden DebtCalc: the month-by-month plan --------------------------------------------------
dc = wb.create_sheet('DebtCalc')
dc['A1'] = 'Month-by-month debt plan. Please do not edit. G-P balance, Q-Z minimum paid, AA-AJ extra paid, one column per payoff slot.'
dc['B2'], dc['C2'] = 'Monthly extra', "='Debt Payoff'!$D$8"
dc['B3'], dc['C3'] = 'Paid each month', f'=SUMPRODUCT(({DR("B")}<>"")*({DR("C")}>0)*{DR("E")})+C2'
dc['B5'], dc['C5'] = 'Months to debt-free', f'=COUNTIF($D${DC0 + 1}:$D${DC1},">0.005")+1'
dc['B6'], dc['C6'] = 'Total interest', f'=SUM($E${DC0 + 1}:$E${DC1})'
for k in range(DN):
    b = L(7 + k)
    dc[f'{b}1'] = f'slot {k + 1}'
    dc[f'{b}2'] = f"=IFERROR(MATCH({k + 1},'Debt Payoff'!$N${D0}:$N${D1},0),0)"            # debt row index
    real = f'AND({b}2>0,INDEX({DR("B")},MAX(1,{b}2))<>"")'
    dc[f'{b}3'] = f'=IF({real},N(INDEX({DR("D")},{b}2))/12,0)'                              # monthly rate
    dc[f'{b}4'] = f'=IF({real},N(INDEX({DR("E")},{b}2)),0)'                                 # minimum
    dc[f'{b}5'] = f'=IF({real},MAX(0,N(INDEX({DR("C")},{b}2))),0)'                          # start balance
    dc[f'{b}6'] = f'=IF({b}5<=0,0,COUNTIF({b}{DC0 + 1}:{b}{DC1},">0.005")+1)'               # months to payoff
for i in range(DCN):
    r = DC0 + i
    dc[f'A{r}'] = i
    dc[f'B{r}'] = f'=EDATE({ASOF},A{r})'
    dc[f'B{r}'].number_format = 'mmm yy'
    if i == 0:
        for k in range(DN):
            dc[f'{L(7 + k)}{r}'] = f'={L(7 + k)}5'
        dc[f'D{r}'] = f'=SUM(G{r}:P{r})'
        continue
    for k in range(DN):
        b, mn, ex = L(7 + k), L(17 + k), L(27 + k)
        owed = f'{b}{r - 1}*(1+{b}$3)'
        dc[f'{mn}{r}'] = f'=MIN({owed},{b}$4)'
        prev = f'-SUM(AA{r}:{L(26 + k)}{r})' if k > 0 else ''
        dc[f'{ex}{r}'] = f'=MAX(0,MIN({owed}-{mn}{r},$C{r}{prev}))'
        dc[f'{b}{r}'] = f'=ROUND(MAX(0,{owed}-{mn}{r}-{ex}{r}),2)'
    dc[f'C{r}'] = f'=MAX(0,$C$3-SUM(Q{r}:Z{r}))'                        # money left for the snowball
    dc[f'D{r}'] = f'=SUM(G{r}:P{r})'                                     # total balance
    dc[f'E{r}'] = f'=SUMPRODUCT(G{r - 1}:P{r - 1},$G$3:$P$3)'            # interest this month
dc.sheet_state = 'hidden'

lc = LineChart()
style_chart(lc, 'Your total debt, month by month')
lc.height, lc.width = 8, 17
lc.add_data(Reference(dc, min_col=4, min_row=DC0, max_row=DC0 + 96), titles_from_data=False)
lc.set_categories(Reference(dc, min_col=2, min_row=DC0, max_row=DC0 + 96))
lc.legend = None
color_series(lc.series[0], P['rose'])
lc.series[0].smooth = True
lc.x_axis.number_format = 'mmm yy'
lc.x_axis.tickLblSkip = 12
lc.y_axis.number_format = '#,##0'
dp.add_chart(lc, 'H24')

# =============================================================================
# Tab: Savings Jars
# =============================================================================
jr = sheet('Savings Jars', P['mintInk'], [2, 24, 12, 13, 13, 13, 10, 16, 14, 16], rows=J1 + 10, cols=11)
title(jr, 'Savings Jars', 'Sinking funds and goals. A little from every paycheck, so big costs stop being surprises.')
received = f'COUNTIF({PAYDAYS},"<="&{T})'
banner(jr, 'B4:J4', f'="Paychecks received so far: "&{received}&" · Jars get "&{CUR}&TEXT(E{J1 + 2},"#,##0")&" from every paycheck"',
       P['mint'], P['mintInk'])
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
    cell(jr, f'F{r}', f'=IF(B{r}="","",N(D{r})+N(E{r})*{received})', MONEY0, f=font(10.5, bold=True), al=RIGHT)
    cell(jr, f'G{r}', f'=IF(OR(B{r}="",N(C{r})=0),"",MIN(1,F{r}/C{r}))', '0%', f=font(10.5, bold=True, color=P['mintInk']), al=CENTER)
    cell(jr, f'H{r}', f'=IF(G{r}="","",REPT("●",ROUND(G{r}*10,0))&REPT("○",10-ROUND(G{r}*10,0)))', f=font(10, color=P['mintInk']), al=CENTER)
    togo = f'ROUNDUP((C{r}-F{r})/E{r},0)'
    cell(jr, f'I{r}', f'=IF(OR(B{r}="",N(C{r})=0),"",IF(F{r}>=C{r},"Done 🎉",IF(N(E{r})=0,"add per paycheck",{togo})))', al=CENTER)
    cell(jr, f'J{r}', f'=IF(NOT(ISNUMBER(I{r})),"",IFERROR(INDEX({PAYDAYS},{received}+I{r}),"next year"))', DATE, f=font(10.5, color=P['muted']), al=CENTER)
    jr.row_dimensions[r].height = 22
cell(jr, f'B{J1 + 2}', 'Total from each paycheck', f=font(11, bold=True))
cell(jr, f'E{J1 + 2}', f'=SUM(E{J0}:E{J1})', MONEY0, f=font(11, bold=True, color=P['mintInk']), bg=P['mint'], al=RIGHT)
cell(jr, f'F{J1 + 2}', f'=SUM(F{J0}:F{J1})', MONEY0, f=font(11, bold=True, color=P['mintInk']), bg=P['mint'], al=RIGHT)
jr.conditional_formatting.add(f'B{J0}:J{J1}', FormulaRule(formula=[f'AND(ISNUMBER(G{J0}),G{J0}>=1)'], fill=fill(P['mint'])))
jr.freeze_panes = f'C{J0}'

# =============================================================================
# Tab: Money Log
# =============================================================================
lg = sheet('Money Log', P['rose'], [2, 14, 12, 11, 22, 18, 28, 11], rows=LG1 + 4, cols=10)
title(lg, 'Money Log', 'One line per spend: date, amount, category. Extra money in? Pick "Income". Account and note are optional.')
banner(lg, 'B4:H4', f'="This paycheck: "&COUNTIFS(D{LG0}:D{LG1},"<>Income",B{LG0}:B{LG1},">="&Today!$H$2,B{LG0}:B{LG1},"<="&Today!$H$3)&" spends · "&{CUR}&TEXT({log_sum("<>Income", "Today!$H$2", "Today!$H$3")},"#,##0.00")&" spent so far"',
       P['soft'], P['softInk'])
header_row(lg, LG0 - 1, 2, ['Date', 'Amount', 'Spend or Income', 'Category', 'Account', 'Note', 'Paycheck #'])
lg[f'C{LG0 - 1}'] = f'="Amount ("&{CUR}&")"'
for k in range(LGN):
    r = LG0 + k
    s = LOG[k] if k < len(LOG) else None
    cell(lg, f'B{r}', dt.date(2027, *s[0]) if s else None, DATE, bg=P['input'], al=CENTER)
    cell(lg, f'C{r}', s[1] if s else None, MONEY, bg=P['input'], al=RIGHT)
    cell(lg, f'D{r}', s[2] if s else None, f=font(10, color=P['muted']), bg=P['input'], al=CENTER)
    cell(lg, f'E{r}', s[3] if s else None, bg=P['input'])
    cell(lg, f'F{r}', s[4] if s else None, f=font(10, color=P['muted']), bg=P['input'])
    cell(lg, f'G{r}', s[5] if s else None, f=font(10, color=P['muted']), bg=P['input'])
    cell(lg, f'H{r}', f'=IF(B{r}="","",IF(COUNTIF({PAYDAYS},"<="&B{r})=0,"before #1",COUNTIF({PAYDAYS},"<="&B{r})))',
         f=font(10, color=P['muted']), al=CENTER)
    lg[f'I{r}'] = f'=IF(E{r}="","",IFERROR(INDEX({CATGRP},MATCH(E{r},{CATS},0)),""))'
lg.column_dimensions['I'].hidden = True
dv_list(lg, '"Spend,Income"', f'D{LG0}:D{LG1}', 'Leave blank for a spend.')
dv_list(lg, f'={CATS}', f'E{LG0}:E{LG1}', 'Pick a category (rename them on Setup). For income you can type anything.', strict=False)
dv_list(lg, f'={ACCS}', f'F{LG0}:F{LG1}')
dv_date(lg, f'B{LG0}:B{LG1}')
lg.conditional_formatting.add(f'B{LG0}:H{LG1}', FormulaRule(formula=[f'$D{LG0}="Income"'], font=font(10.5, bold=True, color=P['mintInk'])))
lg.freeze_panes = f'B{LG0}'

# =============================================================================
# Tab: Year (also the monthly engine for Month and 50-30-20)
# =============================================================================
yr = sheet('Year', P['rose'], [2, 14, 13, 13, 13, 13, 13, 13, 18], rows=60, cols=12)
title(yr, 'Your Year', 'Month by month. Everything here fills itself in.')
Y0 = 7
YT = Y0 + 12   # totals row
header_row(yr, Y0 - 1, 2, ['Month', 'Money in', 'Bills & subs', 'Debt payments', 'Saved to jars', 'Spent', 'Left over', 'How it went'])
for col, lab in zip('CDEFGH', ['Money in', 'Bills & subs', 'Debt payments', 'Saved to jars', 'Spent', 'Left over']):
    yr[f'{col}{Y0 - 1}'] = f'="{lab} ("&{CUR}&")"'
ENG = dict(K='main pay', L='other income', M='logged income', N='bills', O='bills needs', P='subscriptions',
           Q='debt', R='jars', S='spent', T='spent needs', U='paychecks', V='bills due', W='bills ticked',
           X='bills unpaid', Y='bills wants', Z='spent wants')
for col, lab in ENG.items():
    yr[f'{col}{Y0 - 1}'] = lab
for k2 in range(INCN):
    yr[f'{L(28 + k2)}{Y0 - 1}'] = f'source {k2 + 1}'
names_b = f'({BR("B")}<>"")'
for m in range(12):
    r = Y0 + m
    a, b = f'DATE({YR},{m + 1},1)', f'EOMONTH(DATE({YR},{m + 1},1),0)'
    okm = month_ok(m + 1)
    col_m = f'INDEX({BGRID},0,{m + 1})'
    for k2 in range(INCN):
        yr[f'{L(28 + k2)}{r}'] = f'={occ(k2, a, b)}'
    eng = {
        'K': f'=SUMIFS({PAYAMT},{PAYDAYS},">="&{a},{PAYDAYS},"<="&{b})',
        'L': f'=SUM(AB{r}:AF{r})',
        'M': f'={log_sum("Income", a, b)}',
        'N': f'=SUMPRODUCT({BR("C")}*{names_b}*{okm})',
        'O': f'=SUMPRODUCT({BR("C")}*{names_b}*{okm}*({BR("H")}="Needs"))',
        'P': f'=SUMPRODUCT({BR("C")}*{names_b}*{okm}*({BR("G")}="Subscriptions"))',
        'Q': f'=IF({a}>{DEBTFREE},0,SUMPRODUCT(({DR("B")}<>"")*({DR("C")}>0)*{DR("E")})+{EXTRA_ON}*U{r})',
        'R': f'={JAR_TOTAL}*U{r}',
        'S': f'={log_sum("<>Income", a, b)}',
        'T': f'=SUMIFS({LG_A},{LG_T},"<>Income",{LG_N},"Needs",{LG_D},">="&{a},{LG_D},"<="&{b})',
        'U': f'=COUNTIFS({PAYDAYS},">="&{a},{PAYDAYS},"<="&{b})',
        'V': f'=SUMPRODUCT({names_b}*{okm})',
        'W': f'=SUMPRODUCT({names_b}*{okm}*({col_m}="✓"))',
        'X': f'=SUMPRODUCT({BR("C")}*{names_b}*{okm}*({col_m}<>"✓"))',
        'Y': f'=N{r}-O{r}',
        'Z': f'=S{r}-T{r}',
    }
    for col, v in eng.items():
        yr[f'{col}{r}'] = v
    cell(yr, f'B{r}', MONTHS[m], f=font(10.5, bold=True))
    cell(yr, f'C{r}', f'=K{r}+L{r}+M{r}', MONEY0, al=RIGHT)
    cell(yr, f'D{r}', f'=N{r}', MONEY0, al=RIGHT)
    cell(yr, f'E{r}', f'=Q{r}', MONEY0, al=RIGHT)
    cell(yr, f'F{r}', f'=R{r}', MONEY0, al=RIGHT)
    cell(yr, f'G{r}', f'=IF({a}>{T},"",S{r})', MONEY0, al=RIGHT)
    cell(yr, f'H{r}', f'=IF({a}>{T},"",C{r}-D{r}-E{r}-F{r}-S{r})', MONEY0, f=font(10.5, bold=True), al=RIGHT)
    cell(yr, f'I{r}', f'=IF({b}>={T},IF({a}>{T},"Coming up","In progress"),IF(H{r}>=0,"🌱 In the green","💗 Over"))', al=CENTER)
    yr.row_dimensions[r].height = 21
cell(yr, f'B{YT}', 'Year', f=font(11, bold=True), bg=P['soft'])
for col in 'CDEFGH':
    cell(yr, f'{col}{YT}', f'=SUM({col}{Y0}:{col}{YT - 1})', MONEY0, f=font(11, bold=True), bg=P['soft'], al=RIGHT)
for col in ENG:
    yr[f'{col}{YT}'] = f'=SUM({col}{Y0}:{col}{YT - 1})'
cell(yr, f'I{YT}', '', bg=P['soft'])
for col in list(ENG) + [L(28 + k2) for k2 in range(INCN)] + ['J', 'AA']:
    yr.column_dimensions[col].hidden = True
yr.conditional_formatting.add(f'H{Y0}:H{YT}', FormulaRule(formula=[f'AND(ISNUMBER(H{Y0}),H{Y0}<0)'], font=font(10.5, bold=True, color=P['rose'])))
ch = BarChart()
ch.type, ch.grouping = 'col', 'clustered'
style_chart(ch, 'Money in and out, month by month')
ch.height, ch.width = 8.5, 19
ch.add_data(Reference(yr, min_col=3, max_col=4, min_row=Y0 - 1, max_row=YT - 1), titles_from_data=True)
ch.add_data(Reference(yr, min_col=7, max_col=7, min_row=Y0 - 1, max_row=YT - 1), titles_from_data=True)
ch.set_categories(Reference(yr, min_col=2, min_row=Y0, max_row=YT - 1))
for s, color in zip(ch.series, [P['mintInk'], P['sandInk'], P['rose']]):
    color_series(s, color)
ch.legend.position = 'b'
ch.gapWidth = 60
yr.add_chart(ch, 'B22')
band(yr, 40, 'Where your spending went this year', P['soft'], P['softInk'], 'B', 'D', 12)
header_row(yr, 41, 2, ['Category', 'Spent', 'Share'], height=24)
for k in range(CATN):
    r = 42 + k
    cell(yr, f'B{r}', f'=IF({SU}!$C${CAT0 + k}="","",{SU}!$C${CAT0 + k})', f=font(10))
    cell(yr, f'C{r}', f'=IF(B{r}="","",{cat_spent(f"B{r}", f"DATE({YR},1,1)", f"DATE({YR},12,31)")})', MONEY0, al=RIGHT)
    cell(yr, f'D{r}', f'=IF(OR(B{r}="",SUM($C$42:$C$53)=0),"",C{r}/SUM($C$42:$C$53))', '0%', f=font(10, color=P['muted']), al=CENTER)
dn = DoughnutChart(holeSize=55)
style_chart(dn, 'Spending by category')
dn.add_data(Reference(yr, min_col=3, min_row=42, max_row=53), titles_from_data=False)
dn.set_categories(Reference(yr, min_col=2, min_row=42, max_row=53))
color_points(dn.series[0], CHART[:CATN])
dn.height, dn.width = 8, 11
dn.legend.position = 'r'
yr.add_chart(dn, 'F40')

# =============================================================================
# Tab: Month (monthly dashboard)
# =============================================================================
mo = sheet('Month', P['skyInk'], [2, 24, 13, 13, 13, 16, 3, 9, 20, 12], rows=60, cols=14)
title(mo, 'Month', 'Pick a month (or leave it blank for this month). Budget vs spent, bills still to pay and where it went.')
cell(mo, 'B3', 'Month (blank = this month)', f=font(10.5, bold=True))
cell(mo, 'C3', None, f=font(12, bold=True, color=P['accent']), bg=P['input'], al=CENTER)
dv_list(mo, '=Lists!$F$2:$F$13', 'C3', 'Leave blank to always show this month.')
cell(mo, 'D3', f'=IF(C3="",IF(YEAR({T})={YR},MONTH({T}),1),IFERROR(MATCH(C3,Lists!$F$2:$F$13,0),1))', '"month "0',
     f=font(9.5, color=P['muted']), bg=P['bg'], al=CENTER, border=False)
M_ = '$D$3'


def YI(col):
    return f'INDEX(Year!${col}${Y0}:${col}${YT - 1},{M_})'


banner(mo, 'E3:J3', f'=INDEX(Lists!$F$2:$F$13,{M_})&" "&{YR}', P['sky'], P['skyInk'], size=13, height=28)
kpis = [('Money in', YI('C'), P['mint'], P['mintInk']), ('Bills & subs', YI('D'), P['sand'], P['sandInk']),
        ('Debt payments', YI('E'), P['soft'], P['softInk']), ('Saved to jars', YI('F'), P['lav'], P['lavInk']),
        ('Spent', YI('S'), P['sky'], P['skyInk']),
        ('Left over', f'{YI("C")}-{YI("D")}-{YI("E")}-{YI("F")}-{YI("S")}', P['mint'], P['mintInk'])]
for i, (lab, v, bg, ink) in enumerate(kpis):
    r = 5 + i
    cell(mo, f'B{r}', lab, f=font(11, bold=True))
    cell(mo, f'C{r}', f'={v}', MONEY, f=font(12, bold=True, color=ink), bg=bg, al=RIGHT)
    mo.row_dimensions[r].height = 24
mo.conditional_formatting.add('C10', FormulaRule(formula=['C10<0'], font=font(12, bold=True, color=P['rose'])))
cell(mo, 'E5', 'Bills paid', f=font(11, bold=True), al=CENTER)
cell(mo, 'F5', None)
mo.merge_cells('E5:F5')
cell(mo, 'E6', f'={YI("W")}&" of "&{YI("V")}&" ticked ✓"', f=font(12, bold=True, color=P['mintInk']), bg=P['mint'], al=CENTER)
cell(mo, 'F6', None, bg=P['mint'])
mo.merge_cells('E6:F6')
cell(mo, 'E7', f'=IF({YI("V")}=0,"",REPT("●",ROUND(10*{YI("W")}/{YI("V")},0))&REPT("○",10-ROUND(10*{YI("W")}/{YI("V")},0)))', f=font(12, color=P['mintInk']), al=CENTER)
cell(mo, 'F7', None)
mo.merge_cells('E7:F7')
cell(mo, 'E8', 'Not paid yet', f=font(11, bold=True), al=CENTER)
cell(mo, 'F8', None)
mo.merge_cells('E8:F8')
cell(mo, 'E9', f'={CUR}&TEXT({YI("X")},"#,##0.00")', f=font(12, bold=True, color=P['sandInk']), bg=P['sand'], al=CENTER)
cell(mo, 'F9', None, bg=P['sand'])
mo.merge_cells('E9:F9')
band(mo, 5, 'Bills still to pay', P['sand'], P['sandInk'], 'H', 'J', 11, 24)
header_row(mo, 6, 8, ['Day', 'Bill', 'Amount'], height=22)
for i in range(10):
    r = 7 + i
    key = f'SMALL({BR("AA")},{i + 1})'
    cell(mo, f'H{r}', f'=IFERROR(INT({key}),"")', '0', al=CENTER)
    cell(mo, f'I{r}', f'=IFERROR(INDEX({BR("B")},MATCH({key},{BR("AA")},0)),"")', f=font(10.5))
    cell(mo, f'J{r}', f'=IFERROR(INDEX({BR("C")},MATCH({key},{BR("AA")},0)),"")', MONEY, al=RIGHT)
cell(mo, 'H17', f'=IF(COUNT({BR("AA")})>10,"+ "&(COUNT({BR("AA")})-10)&" more on the Bills tab",IF(COUNT({BR("AA")})=0,"All paid 🌱",""))',
     f=font(9.5, italic=True, color=P['muted']), bg=P['bg'], border=False)
mo.merge_cells('H17:J17')
band(mo, 19, 'Budget vs spent', P['soft'], P['softInk'], 'B', 'F', 12)
header_row(mo, 20, 2, ['Category', 'Budget', 'Spent', 'Left', ''], height=24)
for col, lab in zip('CDE', ['Budget', 'Spent', 'Left']):
    mo[f'{col}20'] = f'="{lab} ("&{CUR}&")"'
ma, mb = f'DATE({YR},{M_},1)', f'EOMONTH(DATE({YR},{M_},1),0)'
for k in range(CATN):
    r = 21 + k
    cell(mo, f'B{r}', f'=IF({SU}!$C${CAT0 + k}="","",{SU}!$C${CAT0 + k})', f=font(10.5))
    cell(mo, f'C{r}', f'=IF(B{r}="","",N({SU}!$E${CAT0 + k}))', MONEY0, al=RIGHT)
    cell(mo, f'D{r}', f'=IF(B{r}="","",{cat_spent(f"B{r}", ma, mb)})', MONEY, al=RIGHT)
    cell(mo, f'E{r}', f'=IF(B{r}="","",C{r}-D{r})', MONEY, f=font(10.5, bold=True), al=RIGHT)
    cell(mo, f'F{r}', f'=IF(OR(B{r}="",N(C{r})=0),"",{bar(f"D{r}", f"C{r}")})', f=font(9, color=P['rose']))
r = 21 + CATN
cell(mo, f'B{r}', 'Total', f=font(10.5, bold=True), bg=P['soft'])
for col in 'CDE':
    cell(mo, f'{col}{r}', f'=SUM({col}21:{col}{r - 1})', MONEY, f=font(10.5, bold=True), bg=P['soft'], al=RIGHT)
cell(mo, f'F{r}', '', bg=P['soft'])
mo.conditional_formatting.add(f'E21:E{r}', FormulaRule(formula=['AND(ISNUMBER(E21),E21<0)'], font=font(10.5, bold=True, color=P['rose'])))
dn = DoughnutChart(holeSize=55)
style_chart(dn, 'Where it went')
dn.add_data(Reference(mo, min_col=4, min_row=21, max_row=20 + CATN), titles_from_data=False)
dn.set_categories(Reference(mo, min_col=2, min_row=21, max_row=20 + CATN))
color_points(dn.series[0], CHART[:CATN])
dn.height, dn.width = 8, 10
dn.legend.position = 'r'
mo.add_chart(dn, 'H19')

# =============================================================================
# Tab: 50-30-20
# =============================================================================
ft = sheet('50-30-20', P['lavInk'], [2, 24, 11, 13, 13, 11, 26, 3, 22, 13], rows=50, cols=16)
title(ft, 'Needs · Wants · Savings', 'How your money splits, next to the target you choose (50/30/20, 70/20/10, 60/20/20 or your own).')
cell(ft, 'B4', 'Month (blank = this month)', f=font(10.5, bold=True))
cell(ft, 'C4', None, f=font(11.5, bold=True, color=P['accent']), bg=P['input'], al=CENTER)
cell(ft, 'D4', None, bg=P['input'])
ft.merge_cells('C4:D4')
dv_list(ft, '=Lists!$F$2:$F$14', 'C4', 'Pick a month, or "Whole year".')
ft['L4'] = f'=IF(C4="",IF(YEAR({T})={YR},MONTH({T}),1),IFERROR(MATCH(C4,Lists!$F$2:$F$14,0),1))'   # 13 = whole year
FM = '$L$4'


def FY(col):
    return f'INDEX(Year!${col}${Y0}:${col}${YT},{FM})'


header_row(ft, 6, 2, ['', 'Target %', 'Target', 'Actual', 'Actual %', ''], height=26)
for col, lab in zip('DE', ['Target', 'Actual']):
    ft[f'{col}6'] = f'="{lab} ("&{CUR}&")"'
cell(ft, 'B7', 'Money in', f=font(11, bold=True))
for c_ in 'CDFG':
    cell(ft, f'{c_}7', None)
cell(ft, 'E7', f'={FY("C")}', MONEY0, f=font(11, bold=True), al=RIGHT)
groups = [(8, '🏠 Needs', 0.5, f'{FY("O")}+{FY("T")}', P['sky'], P['skyInk']),
          (9, '🎉 Wants', 0.3, f'{FY("Y")}+{FY("Z")}', P['soft'], P['softInk']),
          (10, '🌱 Savings & debt', 0.2, f'{FY("Q")}+{FY("R")}', P['mint'], P['mintInk'])]
for r, lab, tgt, actual, bg, ink in groups:
    cell(ft, f'B{r}', lab, f=font(11, bold=True, color=ink), bg=bg)
    cell(ft, f'C{r}', tgt, '0%', f=font(11, bold=True, color=P['accent']), bg=P['input'], al=CENTER)
    cell(ft, f'D{r}', f'=$E$7*C{r}', MONEY0, al=RIGHT)
    cell(ft, f'E{r}', f'={actual}', MONEY0, f=font(11, bold=True), al=RIGHT)
    cell(ft, f'F{r}', f'=IF($E$7=0,"",E{r}/$E$7)', '0%', f=font(11, bold=True, color=ink), al=CENTER)
    good = f'E{r}<=D{r}' if r < 10 else f'E{r}>=D{r}'
    cell(ft, f'G{r}', f'=IF($E$7=0,"",IF({good},"🌿 Right where you want it","{"A little under target" if r == 10 else "A little over target"}"))',
         f=font(10, color=P['muted']), al=CENTER)
    ft.row_dimensions[r].height = 26
cell(ft, 'B11', 'Not given a job yet', f=font(11, bold=True))
cell(ft, 'C11', f'=IF(ROUND(SUM(C8:C10),4)<>1,"targets add to "&TEXT(SUM(C8:C10),"0%"),"")', f=font(9, color=P['rose']), al=CENTER)
cell(ft, 'D11', None)
cell(ft, 'E11', '=E7-SUM(E8:E10)', MONEY0, f=font(11, bold=True), al=RIGHT)
cell(ft, 'F11', '=IF($E$7=0,"",E11/$E$7)', '0%', al=CENTER)
cell(ft, 'G11', 'Left over, or not spent yet', f=font(10, color=P['muted']), al=CENTER)
note(ft, 12, 'Needs and Wants come from the "Needs or Wants" column on Bills and on Setup (categories). '
             'Change them there any time. Type your own target % in the pink cells.', 'B', 'G', color=P['muted'], italic=True, height=30, size=9.5)
ft.conditional_formatting.add('G8:G10', FormulaRule(formula=['LEFT(G8,1)="A"'], font=font(10, bold=True, color=P['rose'])))
dn = DoughnutChart(holeSize=55)
style_chart(dn, 'Your split')
dn.add_data(Reference(ft, min_col=5, min_row=8, max_row=10), titles_from_data=False)
dn.set_categories(Reference(ft, min_col=2, min_row=8, max_row=10))
color_points(dn.series[0], [P['skyInk'], P['rose'], P['mintInk']])
dn.height, dn.width = 7, 11
dn.legend.position = 'r'
ft.add_chart(dn, 'B14')
band(ft, 4, 'Biggest costs', P['lav'], P['lavInk'], 'I', 'J', 12, 28)
cands = []
a13 = f'DATE({YR},IF({FM}=13,1,{FM}),1)'
b13 = f'IF({FM}=13,DATE({YR},12,31),EOMONTH(DATE({YR},{FM},1),0))'
for k in range(BN):
    rr = B0 + k
    nm = f'Bills!$B${rr}'
    amt = (f'IF({FM}=13,N(Bills!$C${rr})*12/Bills!$W${rr},'
           f'IF(MOD({FM}-Bills!$X${rr}+12,Bills!$W${rr})=0,N(Bills!$C${rr}),0))')
    cands.append((f'=IF({nm}="","",{nm})', f'=IF({nm}="",0,{amt})'))
for k in range(CATN):
    nm = f'{SU}!$C${CAT0 + k}'
    cands.append((f'=IF({nm}="","",{nm})', f'=IF({nm}="",0,{cat_spent(nm, a13, b13)})'))
cands.append(('Debt payments', f'={FY("Q")}'))
cands.append(('Savings jars', f'={FY("R")}'))
NC = len(cands)
for i, (nm, amt) in enumerate(cands):
    r = 6 + i
    ft[f'M{r}'], ft[f'N{r}'] = nm, amt
    ft[f'O{r}'] = f'=IF(N(N{r})<=0,"",N{r}+ROW()/1000000)'
KEYS = f'$O$6:$O${5 + NC}'
for i in range(10):
    r = 5 + i
    key = f'LARGE({KEYS},{i + 1})'
    cell(ft, f'I{r}', f'=IFERROR(INDEX($M$6:$M${5 + NC},MATCH({key},{KEYS},0)),"")', f=font(10.5))
    cell(ft, f'J{r}', f'=IFERROR(INDEX($N$6:$N${5 + NC},MATCH({key},{KEYS},0)),"")', MONEY0, al=RIGHT)
for col in 'LMNO':
    ft.column_dimensions[col].hidden = True

# =============================================================================
# Tab: Calendar
# =============================================================================
cal = sheet('Calendar', P['skyInk'], [2] + [15] * 7 + [2], rows=30, cols=20)
title(cal, 'Calendar', 'Pick a month (blank = this month). Paydays are mint, today is sand.')
cell(cal, 'B3', 'Month', f=font(11, bold=True), al=CENTER)
cell(cal, 'C3', None, f=font(12, bold=True, color=P['accent']), bg=P['input'], al=CENTER)
cell(cal, 'D3', None, bg=P['input'])
cal.merge_cells('C3:D3')
dv_list(cal, '=Lists!$F$2:$F$13', 'C3', 'Leave blank to always show this month.')
cal['J3'] = f'=IF(C3="",IF(YEAR({T})={YR},MONTH({T}),1),IFERROR(MATCH(C3,Lists!$F$2:$F$13,0),1))'
cal['J4'] = f'={T}'
cal['J5'] = f'=DATE({YR},$J$3,1)-WEEKDAY(DATE({YR},$J$3,1),1)+1'   # first Sunday on the grid
cal.merge_cells('E3:H3')
cell(cal, 'E3', f'=INDEX(Lists!$F$2:$F$13,$J$3)&" · bills & debt "&{CUR}&TEXT(SUMPRODUCT({BR("C")}*({BR("Y")}<>""))+SUMPRODUCT({DR("E")}*({DR("Q")}<>"")),"#,##0")&" · paydays: "&COUNTIFS({PAYDAYS},">="&DATE({YR},$J$3,1),{PAYDAYS},"<="&EOMONTH(DATE({YR},$J$3,1),0))',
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
             f=font(10, bold=True, color=P['muted']), al=Alignment(horizontal='left', vertical='top', indent=1))
        cb, cd = f'COUNTIF({BR("Y")},DAY({dref}))', f'COUNTIF({DR("Q")},DAY({dref}))'
        nm = f'IF({cb}>0,INDEX({BR("B")},MATCH(DAY({dref}),{BR("Y")},0)),INDEX({DR("B")},MATCH(DAY({dref}),{DR("Q")},0)))'
        cell(cal, f'{col}{r0 + 1}', f'=IF(OR(NOT({inm}),{cb}+{cd}=0),"",{nm}&IF({cb}+{cd}>1," +"&({cb}+{cd}-1),""))',
             f=font(10, bold=True, color=P['rose']), al=CENTER)
        amt = f'SUMIF({BR("Y")},DAY({dref}),{BR("C")})+SUMIF({DR("Q")},DAY({dref}),{DR("E")})'
        cell(cal, f'{col}{r0 + 2}', f'=IF(OR(NOT({inm}),{cb}+{cd}=0),"",{CUR}&TEXT({amt},"#,##0"))',
             f=font(9.5, color=P['muted']), al=CENTER)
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
# Tab: Daily (365 days of balance)
# =============================================================================
dy = sheet('Daily', P['skyInk'], [2, 15, 12, 12, 13, 13, 14, 20], rows=DY1 + 4, cols=14)
title(dy, 'Daily', 'Your balance day by day for a whole year. Days that have not happened yet use your spending budget.')
PLAN_DAY = f'({CATTOT}*12/365)'
banner(dy, 'B4:H4', f'=IF(COUNT(I{DY0}:I{DY1})=0,"","Lowest point before payday: "&{money_txt(f"MIN(I{DY0}:I{DY1})")}&" on "&TEXT(INDEX(B{DY0}:B{DY1},MATCH(MIN(I{DY0}:I{DY1}),I{DY0}:I{DY1},0)),"ddd, mmm d"))',
       P['sky'], P['skyInk'])
banner(dy, 'B5:H5', f'="Lowest in the next 12 months: "&{money_txt(f"MIN(G{DY0}:G{DY1})")}&" on "&TEXT(INDEX(B{DY0}:B{DY1},MATCH(MIN(G{DY0}:G{DY1}),G{DY0}:G{DY1},0)),"mmm d")&" · future days use "&{CUR}&TEXT({PLAN_DAY},"#,##0.00")&" a day"',
       P['bg'], P['muted'], size=10, height=22)
header_row(dy, DY0 - 1, 2, ['Date', 'Money in', 'Bills & debt', 'Jars & extra debt', 'Spent (or planned)', 'Balance', 'What happened'])
for col, lab in zip('CDEFG', ['Money in', 'Bills & debt', 'Jars & extra debt', 'Spent (or planned)', 'Balance']):
    dy[f'{col}{DY0 - 1}'] = f'="{lab} ("&{CUR}&")"'
for i in range(DYN):
    r = DY0 + i
    d = f'B{r}'
    cell(dy, d, f'={ASOF}' if i == 0 else f'=B{r - 1}+1', DATE, f=font(10.5), al=CENTER)
    pays = f'COUNTIF({PAYDAYS},{d})'
    other = '+'.join(occ_day(k2, d) for k2 in range(INCN))
    cell(dy, f'C{r}', f'=SUMIF({PAYDAYS},{d},{PAYAMT})+{other}+{log_sum("Income", d, d)}', MONEY0, f=font(10.5, color=P['mintInk']), al=RIGHT)
    bill_date = f'DATE(YEAR({d}),MONTH({d}),{dayadj(BR("D"), d)})'
    bills_day = f'SUMPRODUCT({BR("C")}*({BR("D")}>0)*{month_ok(f"MONTH({d})")}*({bill_date}={d}))'
    debt_date = f'DATE(YEAR({d}),MONTH({d}),{dayadj(DR("F"), d)})'
    debt_day = f'IF({d}>{DEBTFREE},0,SUMPRODUCT({DR("E")}*({DR("B")}<>"")*({DR("C")}>0)*({DR("F")}>0)*({debt_date}={d})))'
    cell(dy, f'D{r}', f'={bills_day}+{debt_day}', MONEY0, al=RIGHT)
    cell(dy, f'E{r}', f'=IF({pays}=0,0,{JAR_TOTAL}+IF({d}>{DEBTFREE},0,{EXTRA_ON}))', MONEY0, al=RIGHT)
    dy[f'K{r}'] = f'={log_sum("<>Income", d, d)}'
    cell(dy, f'F{r}', f'=IF({d}>{T},{PLAN_DAY},K{r})', MONEY0, al=RIGHT)
    prev = STARTBAL if i == 0 else f'G{r - 1}'
    cell(dy, f'G{r}', f'=N({prev})+C{r}-D{r}-E{r}-F{r}', MONEY0, f=font(10.5, bold=True), al=RIGHT)
    cell(dy, f'H{r}', f'=IF({pays}>0,"💰 payday",IF(D{r}>0,"🧾 bill",IF(AND({d}<={T},K{r}=0),"🌱 no-spend day","")))',
         f=font(10, color=P['muted']))
    dy[f'I{r}'] = f'=IF(AND({d}>={T},{d}<=Today!$H$3),G{r},"")'                  # lowest before payday helper
    dy[f'J{r}'] = f'=IF(AND({d}<={T},MONTH({d})=MONTH({T}),YEAR({d})=YEAR({T}),K{r}=0),1,0)'   # no-spend day this month
    dy[f'L{r}'] = f'=IF({d}={T},1,0)'                                             # today flag (for formatting)
for col in 'IJKL':
    dy.column_dimensions[col].hidden = True
dy.conditional_formatting.add(f'B{DY0}:H{DY1}', FormulaRule(formula=[f'$L{DY0}=1'], fill=fill(P['sand']), font=font(10.5, bold=True, color=P['sandInk'])))
dy.conditional_formatting.add(f'G{DY0}:G{DY1}', FormulaRule(formula=[f'G{DY0}<0'], fill=fill(P['soft']), font=font(10.5, bold=True, color=P['rose'])))
dy.conditional_formatting.add(f'B{DY0}:H{DY1}', FormulaRule(formula=[f'$C{DY0}>0'], fill=fill(P['mint'])))
dy.freeze_panes = f'C{DY0}'
lc = LineChart()
style_chart(lc, 'Your balance over the year')
lc.add_data(Reference(dy, min_col=7, min_row=DY0, max_row=DY1), titles_from_data=False)
lc.set_categories(Reference(dy, min_col=2, min_row=DY0, max_row=DY1))
lc.legend = None
color_series(lc.series[0], P['skyInk'])
lc.x_axis.number_format = 'mmm'
lc.x_axis.tickLblSkip = 31
lc.y_axis.number_format = '#,##0'
lc.height, lc.width = 8, 18
dy.add_chart(lc, 'J6')

# =============================================================================
# Tab: Subscriptions
# =============================================================================
sb = sheet('Subscriptions', P['lavInk'], [2, 22, 12, 15, 13, 13, 14, 17], rows=40, cols=10)
title(sb, 'Subscriptions', 'Every subscription from your Bills tab in one place (Type = Subscriptions).')
SUBROWS = BR('AB')
SUB_M = f'SUMPRODUCT(({BR("G")}="Subscriptions")*{BR("AC")})'
banner(sb, 'B4:H4', f'=COUNT({SUBROWS})&" subscriptions · "&{CUR}&TEXT({SUB_M},"#,##0.00")&" a month · "&{CUR}&TEXT(12*{SUB_M},"#,##0")&" a year"',
       P['lav'], P['lavInk'], size=12, height=30)
banner(sb, 'B5:H5', f'="That is about "&{CUR}&TEXT(12*{SUB_M}/365,"#,##0.00")&" a day. Which one would you not miss?"',
       P['bg'], P['muted'], size=10, height=22)
header_row(sb, 7, 2, ['Subscription', 'Amount', 'Repeats', 'A month', 'A year', 'Next renewal', 'Paid from'])
for col, lab in zip('CEF', ['Amount', 'A month', 'A year']):
    sb[f'{col}7'] = f'="{lab} ("&{CUR}&")"'
for i in range(20):
    r = 8 + i
    row = f'SMALL({SUBROWS},{i + 1})'

    def g(c, row=row):
        return f'IFERROR(INDEX(Bills!${c}$1:${c}${B1},{row}),"")'
    cell(sb, f'B{r}', f'={g("B")}', f=font(10.5, bold=True))
    cell(sb, f'C{r}', f'={g("C")}', MONEY, al=RIGHT)
    cell(sb, f'D{r}', f'=IF(B{r}="","",IF({g("E")}="","Monthly",{g("E")}))', f=font(10, color=P['muted']), al=CENTER)
    cell(sb, f'E{r}', f'={g("AC")}', MONEY, al=RIGHT)
    cell(sb, f'F{r}', f'=IF(B{r}="","",E{r}*12)', MONEY0, f=font(10.5, bold=True, color=P['lavInk']), al=RIGHT)
    cell(sb, f'G{r}', f'={g("V")}', DATE, f=font(10, color=P['muted']), al=CENTER)
    cell(sb, f'H{r}', f'={g("I")}', f=font(10, color=P['muted']))
sb.conditional_formatting.add('B8:H27', FormulaRule(formula=['$B8=""'], fill=fill(P['bg']), border=Border()))

# =============================================================================
# Tab: Net Worth
# =============================================================================
nw = sheet('Net Worth', P['mintInk'], [2, 28] + [10.5] * 12, rows=40, cols=16)
title(nw, 'Net Worth', 'Once a month, type what each account or thing is worth. Your debts fill in from the Debt Payoff plan.')
header_row(nw, 6, 2, ['What you own'] + [m[:3] for m in MONTHS])
NA0, NAN = 7, 10
for k in range(NAN):
    r = NA0 + k
    a_ = NET_ASSETS[k] if k < len(NET_ASSETS) else (None, None)
    cell(nw, f'B{r}', a_[0], f=font(10.5, bold=True), bg=P['input'])
    for m in range(12):
        cell(nw, f'{L(3 + m)}{r}', a_[1] if m == 0 else None, MONEY0, f=font(10), bg=P['input'], al=RIGHT)
RA = NA0 + NAN            # total assets
cell(nw, f'B{RA}', 'Total you own', f=font(10.5, bold=True), bg=P['mint'])
header_row(nw, RA + 2, 2, ['What you owe'] + [m[:3] for m in MONTHS])
RD = RA + 3               # debts from the plan
cell(nw, f'B{RD}', 'Debts on your Debt Payoff plan', f=font(10.5, bold=True))
OD0, ODN = RD + 1, 4      # other debts (mortgage...)
for k in range(ODN):
    cell(nw, f'B{OD0 + k}', None, f=font(10.5, bold=True), bg=P['input'])
RT = OD0 + ODN            # total owed
cell(nw, f'B{RT}', 'Total you owe', f=font(10.5, bold=True), bg=P['soft'])
RN = RT + 2               # net worth
cell(nw, f'B{RN}', 'Net worth', f=Font(name=HEAD, size=13, bold=True, color=P['mintInk']), bg=P['mint'])
cell(nw, f'B{RN + 1}', 'Change from last month', f=font(10, color=P['muted']))
for m in range(12):
    col = L(3 + m)
    has = f'COUNT({col}{NA0}:{col}{NA0 + NAN - 1})>0'
    mi = f'((YEAR(EOMONTH(DATE({YR},{m + 1},1),0))-YEAR({ASOF}))*12+{m + 1}-MONTH({ASOF}))'
    cell(nw, f'{col}{RA}', f'=IF({has},SUM({col}{NA0}:{col}{NA0 + NAN - 1}),"")', MONEY0, f=font(10.5, bold=True), bg=P['mint'], al=RIGHT)
    cell(nw, f'{col}{RD}', f'=INDEX(DebtCalc!$D${DC0}:$D${DC1},MAX(0,MIN(300,{mi}+1))+1)', MONEY0, f=font(10, color=P['muted']), al=RIGHT)
    for k in range(ODN):
        cell(nw, f'{col}{OD0 + k}', None, MONEY0, f=font(10), bg=P['input'], al=RIGHT)
    cell(nw, f'{col}{RT}', f'=SUM({col}{RD}:{col}{RT - 1})', MONEY0, f=font(10.5, bold=True), bg=P['soft'], al=RIGHT)
    cell(nw, f'{col}{RN}', f'=IF({has},{col}{RA}-{col}{RT},"")', MONEY0, f=font(11, bold=True, color=P['mintInk']), bg=P['mint'], al=RIGHT)
    prevc = L(2 + m)
    cell(nw, f'{col}{RN + 1}', None if m == 0 else f'=IF(OR({col}{RN}="",{prevc}{RN}=""),"",{col}{RN}-{prevc}{RN})', MONEY0,
         f=font(10, color=P['muted']), al=RIGHT)
nw.conditional_formatting.add(f'C{RN}:N{RN + 1}', FormulaRule(formula=[f'AND(ISNUMBER(C{RN}),C{RN}<0)'], font=font(11, bold=True, color=P['rose'])))
LAST_NW = '0'
for c_nw in 'CDEFGHIJKLMN':  # last month with a number, without array tricks (Google Sheets needs this)
    LAST_NW = f'IF(ISNUMBER({c_nw}{RN}),{c_nw}{RN},{LAST_NW})'
banner(nw, 'B4:N4', f'=IF(COUNT(C{RN}:N{RN})=0,"Type this month\'s numbers to see your net worth.","Net worth now: "&{money_txt(LAST_NW)})',
       P['mint'], P['mintInk'], size=12, height=30)
nlc = LineChart()
style_chart(nlc, 'Net worth, month by month')
nlc.add_data(Reference(nw, min_col=3, max_col=14, min_row=RN, max_row=RN), from_rows=True, titles_from_data=False)
nlc.set_categories(Reference(nw, min_col=3, max_col=14, min_row=6, max_row=6))
nlc.legend = None
color_series(nlc.series[0], P['mintInk'])
nlc.height, nlc.width = 7.5, 19
nw.add_chart(nlc, f'B{RN + 3}')
nw.freeze_panes = 'C7'

# =============================================================================
# Tab: Paycheck Plan (one paycheck in detail)
# =============================================================================
pp = sheet('Paycheck Plan', P['mintInk'], [2, 26, 14, 3, 13, 22, 12, 9], rows=60, cols=16)
title(pp, 'Paycheck Plan', 'One paycheck at a time. Type a paycheck number, or leave it blank for the one you are in now.')
cell(pp, 'B3', 'Paycheck # (blank = this one)', f=font(10.5, bold=True))
cell(pp, 'C3', None, '0', f=font(12, bold=True, color=P['accent']), bg=P['input'], al=CENTER)
dv_whole(pp, 'C3', 1, 53, 'Type a paycheck number from 1 to 53, or leave it blank.')
pp['M1'] = f'=IF(ISNUMBER(C3),MAX(1,MIN(C3,COUNT({PAYDAYS}))),Today!$H$1)'
pp['M2'], pp['M3'] = 'start', 'end'
pp['N2'] = f'=INDEX({PAYDAYS},$M$1)'
pp['N3'] = f'=INDEX(Paychecks!$D${PC0}:$D${PC1},$M$1)'
pp['N2'].number_format = pp['N3'].number_format = 'yyyy-mm-dd'
for col in 'LMN':
    pp.column_dimensions[col].hidden = True
banner(pp, 'E3:H3', f'=IF(COUNT(Paychecks!$C${PC0}:$C${PC1})=0,"Add your first payday on Setup to see your paychecks","Paycheck "&$M$1&" · "&TEXT($N$2,"mmm d")&" – "&TEXT($N$3,"mmm d")&" · "&($N$3-$N$2+1)&" days")', P['lav'], P['lavInk'], size=11.5, height=28)


def PCI(col):
    return f'N(INDEX(Paychecks!${col}${PC0}:${col}${PC1},$M$1))'  # N(): 0 before a payday is set


lines = [(5, 'Paycheck', PCI('F'), False), (6, 'Other income', PCI('G'), False), (7, 'Carried in', PCI('H'), False),
         (8, 'Bills & subscriptions', f'-{PCI("I")}', False), (9, 'Debt payments', f'-{PCI("J")}', False),
         (10, 'Savings jars', f'-{PCI("K")}', False), (11, 'Ready to spend', PCI('L'), True),
         (12, 'Spent so far', f'-{PCI("M")}', False), (13, 'Left', PCI('N'), True)]
for r, lab, v, big in lines:
    cell(pp, f'B{r}', lab, f=font(11, bold=big), bg=P['mint'] if big else P['card'])
    cell(pp, f'C{r}', f'={v}', MONEY, f=font(12 if big else 11, bold=big, color=P['mintInk'] if big else P['ink']),
         bg=P['mint'] if big else P['card'], al=RIGHT)
    pp.row_dimensions[r].height = 24 if big else 21
for ref in ('C11', 'C13'):
    pp.conditional_formatting.add(ref, FormulaRule(formula=[f'{ref}<0'], fill=fill(P['soft']), font=font(12, bold=True, color=P['rose'])))
cell(pp, 'B14', f'=IF(COUNT(Paychecks!$C${PC0}:$C${PC1})=0,"Start on Setup: add your first payday.",IF(C13<0,"A little over. That is OK: the next paycheck can catch it.",IF($N$3<{T},"This one is done. 🌱","Spend it gently: "&{CUR}&TEXT(C13/MAX(1,$N$3-MAX({T},$N$2)+1),"#,##0")&" a day keeps you on track.")))',
     f=font(10, italic=True, color=P['muted']), bg=P['bg'], al=Alignment(wrap_text=True, vertical='top'), border=False)
pp.merge_cells('B14:C14')
pp.row_dimensions[14].height = 32
band(pp, 5, '🧾 Bills in this paycheck', P['sand'], P['sandInk'], 'E', 'H', 11, 24)
header_row(pp, 6, 5, ['Due', 'Bill', 'Amount', 'Paid'], height=22)
for i in range(12):
    r = 7 + i
    key = f'SMALL({BR("Z")},{i + 1})'
    row = f'MATCH({key},{BR("Z")},0)'
    cell(pp, f'E{r}', f'=IFERROR(INT({key}),"")', SHORT, al=CENTER)
    cell(pp, f'F{r}', f'=IFERROR(INDEX({BR("B")},{row}),"")', f=font(10.5))
    cell(pp, f'G{r}', f'=IFERROR(INDEX({BR("C")},{row}),"")', MONEY, al=RIGHT)
    cell(pp, f'H{r}', f'=IFERROR(IF(YEAR(E{r})<>{YR},"",IF(INDEX({BGRID},{row},MONTH(E{r}))="✓","✓","")),"")',
         f=font(11, bold=True, color=P['mintInk']), al=CENTER)
pp.conditional_formatting.add('E7:H18', FormulaRule(formula=['$H7="✓"'], fill=fill(P['mint'])))
band(pp, 20, '💳 Debt payments in this paycheck', P['soft'], P['softInk'], 'E', 'H', 11, 24)
for i in range(6):
    r = 21 + i
    key = f'SMALL({DR("O")},{i + 1})'
    row = f'MATCH({key},{DR("O")},0)'
    cell(pp, f'E{r}', f'=IFERROR(INT({key}),"")', SHORT, al=CENTER)
    cell(pp, f'F{r}', f'=IFERROR(INDEX({DR("B")},{row}),"")', f=font(10.5))
    cell(pp, f'G{r}', f'=IFERROR(INDEX({DR("E")},{row}),"")', MONEY, al=RIGHT)
    cell(pp, f'H{r}', None, al=CENTER)
cell(pp, 'E27', f'=IF({EXTRA_ON}>0,"+ "&{CUR}&TEXT({EXTRA_PP},"#,##0")&" extra toward your debt plan","")',
     f=font(9.5, italic=True, color=P['muted']), bg=P['bg'], border=False)
pp.merge_cells('E27:H27')
band(pp, 29, 'Budget for this paycheck', P['soft'], P['softInk'], 'B', 'H', 11, 26)
PER_PAY = f'(12/MAX(1,COUNT({PAYDAYS})))'
banner(pp, 'B30:H30', f'="Your monthly budgets, shared across "&COUNT({PAYDAYS})&" paychecks a year · budget "&{CUR}&TEXT(SUM(C32:C{31 + CATN}),"#,##0")&" · spent "&{CUR}&TEXT(SUM(E32:E{31 + CATN}),"#,##0")',
       P['bg'], P['muted'], size=10, height=22)
header_row(pp, 31, 2, ['Category', 'Budget', '', 'Spent', 'Left', ''], height=22)
pp['C31'] = f'="Budget ("&{CUR}&")"'
pp.merge_cells('G31:H31')
for k in range(CATN):
    r = 32 + k
    cell(pp, f'B{r}', f'=IF({SU}!$C${CAT0 + k}="","",{SU}!$C${CAT0 + k})', f=font(10.5))
    cell(pp, f'C{r}', f'=IF(B{r}="","",N({SU}!$E${CAT0 + k})*{PER_PAY})', MONEY0, al=RIGHT)
    cell(pp, f'D{r}', None, bg=P['bg'], border=False)
    cell(pp, f'E{r}', f'=IF(B{r}="","",{cat_spent(f"B{r}", "$N$2", "$N$3")})', MONEY, al=RIGHT)
    cell(pp, f'F{r}', f'=IF(B{r}="","",C{r}-E{r})', MONEY, f=font(10.5, bold=True), al=RIGHT)
    cell(pp, f'G{r}', f'=IF(OR(B{r}="",N(C{r})=0),"",{bar(f"E{r}", f"C{r}")})', f=font(9, color=P['rose']))
    cell(pp, f'H{r}', None)
    pp.merge_cells(f'G{r}:H{r}')
pp.conditional_formatting.add(f'F32:F{31 + CATN}', FormulaRule(formula=['AND(ISNUMBER(F32),F32<0)'], font=font(10.5, bold=True, color=P['rose'])))

# =============================================================================
# Tab: Today (phone-friendly: two narrow columns)
# =============================================================================
td = sheet('Today', P['mintInk'], [2, 30, 18, 14], rows=48, cols=8)
title(td, 'Today 🌿', '')
td['B2'] = f'=TEXT({T},"dddd, mmmm d")'
td['G1'], td['H1'] = 'idx', f'=MAX(1,COUNTIF({PAYDAYS},"<="&{T}))'
td['G2'], td['H2'] = 'start', f'=INDEX({PAYDAYS},$H$1)'
td['G3'], td['H3'] = 'end', f'=INDEX(Paychecks!$D${PC0}:$D${PC1},$H$1)'
td['G4'], td['H4'] = 'left', f'=N(INDEX(Paychecks!$N${PC0}:$N${PC1},$H$1))'
td['G5'], td['H5'] = 'count', f'=COUNT({PAYDAYS})'
td['G6'], td['H6'] = 'before first payday', f'=IF({T}<$H$2,1,0)'
for r in range(1, 7):
    td[f'H{r}'].number_format = 'yyyy-mm-dd' if r in (2, 3) else 'General'
td.column_dimensions['G'].hidden = True
td.column_dimensions['H'].hidden = True
td.merge_cells('B4:D4')
cell(td, 'B4', f'=IF($H$5=0,"No paydays yet: open Setup to start",IF($H$6=1,"Your first paycheck: ","Paycheck "&$H$1&" of "&$H$5&" · ")&TEXT($H$2,"mmm d")&" – "&TEXT($H$3,"mmm d"))',
     f=font(11, bold=True, color=P['lavInk']), bg=P['lav'], al=CENTER)
td.row_dimensions[4].height = 26
td.merge_cells('B6:D6')
cell(td, 'B6', 'LEFT TO SPEND UNTIL PAYDAY', f=font(10, bold=True, color=P['muted']), al=CENTER, border=False)
td.merge_cells('B7:D7')
cell(td, 'B7', f'={money_txt("$H$4", "#,##0.00")}', f=Font(name=HEAD, size=40, bold=True, color=P['mintInk']), al=CENTER, border=False)
td.row_dimensions[7].height = 62
td.merge_cells('B8:D8')
cell(td, 'B8', '=IF($H$5=0,"Start on Setup: add your first payday and your usual paycheck.",IF($H$4<0,"A little over this time. That is OK: look at the next paycheck together.","You are doing fine. Keep going, one spend at a time."))',
     f=font(10, italic=True, color=P['muted']), al=CENTER, border=False)
td.row_dimensions[8].height = 28
nb_v, nd_p = f'MIN({BR("V")})', f'MIN({DR("P")})'
has_b, has_d = f'COUNT({BR("V")})>0', f'COUNT({DR("P")})>0'
next_any = f'IF(AND({has_b},{has_d}),MIN({nb_v},{nd_p}),IF({has_b},{nb_v},{nd_p}))'
next_is_bill = f'AND({has_b},OR(NOT({has_d}),{nb_v}<={nd_p}))'
next_name = f'IF({next_is_bill},INDEX({BR("B")},MATCH({nb_v},{BR("V")},0)),INDEX({DR("B")},MATCH({nd_p},{DR("P")},0)))'
next_amt = f'IF({next_is_bill},INDEX({BR("C")},MATCH({nb_v},{BR("V")},0)),INDEX({DR("E")},MATCH({nd_p},{DR("P")},0)))'
due_before = f'SUMIFS({BR("C")},{BR("V")},"<="&$H$3)+IF($H$2>{DEBTFREE},0,SUMIFS({DR("E")},{DR("P")},"<="&$H$3))'
low = f'MIN(Daily!$I${DY0}:$I${DY1})'
rows = [
    (10, 'Safe to spend per day', f'=IF($H$4<=0,{CUR}&"0",{CUR}&TEXT($H$4/MAX(1,$H$3-MAX({T},$H$2)+1),"#,##0.00"))', P['mint'], P['mintInk']),
    (11, f'=IF($H$6=1,"Days until your first payday","Days until next payday")', f'=IF($H$5=0,"–",IF($H$6=1,$H$2-{T},$H$3+1-{T}))', P['sky'], P['skyInk']),
    (12, 'Bills & debt still due before payday', f'={CUR}&TEXT({due_before},"#,##0.00")', P['sand'], P['sandInk']),
    (13, 'Next bill', f'=IF(AND(NOT({has_b}),NOT({has_d})),"No bills yet",{next_name}&" · "&TEXT({next_any},"mmm d")&" · "&{CUR}&TEXT({next_amt},"#,##0"))', P['soft'], P['softInk']),
    (14, 'Lowest balance before payday', f'=IF(COUNT(Daily!$I${DY0}:$I${DY1})=0,"–",{money_txt(low)}&" · "&TEXT(INDEX(Daily!$B${DY0}:$B${DY1},MATCH({low},Daily!$I${DY0}:$I${DY1},0)),"mmm d"))', P['lav'], P['lavInk']),
]
for r, lab, val, bg, ink in rows:
    cell(td, f'B{r}', lab, f=font(11, bold=True))
    td.merge_cells(f'C{r}:D{r}')
    cell(td, f'C{r}', val, f=font(13, bold=True, color=ink), bg=bg, al=CENTER)
    td.row_dimensions[r].height = 30
band(td, 16, 'Gentle wins ✨', P['lav'], P['lavInk'], 'B', 'D', 12)
wins = [(17, 'Paychecks finished in the green', f'=SUM(Paychecks!$R${PC0}:$R${PC1})&" 🌱"'),
        (18, 'Saved in your jars so far', f"={CUR}&TEXT(SUM('Savings Jars'!$F${J0}:$F${J1}),\"#,##0\")"),
        (19, 'Bills ticked off this year', f'=COUNTIF({BGRID},"✓")&" ✓"'),
        (20, 'No-spend days this month', f'=SUM(Daily!$J${DY0}:$J${DY1})&" 🌱"'),
        (21, 'Debt-free date', f"=IF(COUNT({DR('C')})=0,\"No debt 🎉\",TEXT({DEBTFREE},\"mmm yyyy\")&\" · \"&TEXT('Debt Payoff'!$D$30,\"0%\")&\" paid off\")")]
for r, lab, val in wins:
    cell(td, f'B{r}', lab, f=font(11))
    td.merge_cells(f'C{r}:D{r}')
    cell(td, f'C{r}', val, f=font(12, bold=True, color=P['lavInk']), al=CENTER)
    td.row_dimensions[r].height = 24
band(td, 23, 'Where it went this paycheck', P['soft'], P['softInk'], 'B', 'D', 12)
for k in range(CATN):
    r = 24 + k
    cell(td, f'B{r}', f'=IF({SU}!$C${CAT0 + k}="","",{SU}!$C${CAT0 + k})', f=font(10.5))
    cell(td, f'C{r}', f'=IF(B{r}="","",{cat_spent(f"B{r}", "$H$2", "$H$3")})', MONEY, f=font(10.5, bold=True), al=RIGHT)
    cell(td, f'D{r}', f'=IF(OR(B{r}="",N(C{r})=0),"",REPT("▮",MAX(1,ROUND(10*C{r}/MAX($C$24:$C${23 + CATN}),0))))',
         f=font(10, color=P['rose']))
td.conditional_formatting.add('B7', FormulaRule(formula=['$H$4<0'], font=Font(name=HEAD, size=40, bold=True, color=P['rose'])))

# ---- Tab order ------------------------------------------------------------------------------
order = ['Start Here', 'Setup', 'Today', 'Money Log', 'Paycheck Plan', 'Paychecks', 'Bills', 'Calendar', 'Daily',
         'Month', '50-30-20', 'Savings Jars', 'Debt Payoff', 'Net Worth', 'Subscriptions', 'Year', 'Lists', 'DebtCalc']
wb._sheets = [wb[n] for n in order]
wb.active = 0
for ws in wb.worksheets:
    ws.page_setup.orientation = 'portrait' if ws.title in ('Today', 'Start Here', 'Setup') else 'landscape'
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = 1, 0
    ws.sheet_view.tabSelected = ws.title == 'Start Here'
wb.save(OUT)
print('wrote', OUT)
