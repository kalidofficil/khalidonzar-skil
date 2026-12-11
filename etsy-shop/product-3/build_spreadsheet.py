"""
build_spreadsheet.py: makes the Set-It-Once Budget 2027 spreadsheet (QuietWinsMoney, product 3)

    python3 build_spreadsheet.py                    # buyer copy, Sage theme, example data
    python3 build_spreadsheet.py --theme night      # buyer copy, Night (dark) theme
    python3 build_spreadsheet.py --empty            # blank buyer copy (category names only)
    python3 build_spreadsheet.py --today 2027-01-15 --out preview.xlsx   # pretend date, for mockups/tests

An annual + monthly budget. You type each thing that repeats ONCE on the Recurring tab (pay,
bills, subscriptions, debt payments, savings, transfers, with how often and from which account).
The hidden Engine tab works out every date it happens in the year; the Schedule tab lists them
in date order; the 12 month tabs, Calendar, Accounts, Year and the rest all read from there.
Day-to-day spending goes in the Money Log (one line each).

Only Excel-2007-era functions (SUMIFS, COUNTIFS, SUMPRODUCT, INDEX, MATCH, SMALL, EDATE, EOMONTH,
CHOOSE, NPER, REPT), so one file works in Google Sheets, Excel and LibreOffice. Conditional
formatting only looks at cells on its own tab (Google Sheets needs that).
"""
import argparse
import datetime as dt
import os

from openpyxl import Workbook
from openpyxl.chart import BarChart, DoughnutChart, LineChart, Reference
from openpyxl.chart.axis import ChartLines
from openpyxl.chart.label import DataLabelList
from openpyxl.chart.series import DataPoint
from openpyxl.chart.shapes import GraphicalProperties
from openpyxl.chart.text import RichText, Text
from openpyxl.chart.title import Title
from openpyxl.drawing.colors import ColorChoice
from openpyxl.drawing.line import LineProperties
from openpyxl.drawing.spreadsheet_drawing import AnchorMarker, OneCellAnchor
from openpyxl.drawing.text import CharacterProperties, Font as DFont, Paragraph, ParagraphProperties, RegularTextRun
from openpyxl.drawing.xdr import XDRPositiveSize2D
from openpyxl.utils.cell import coordinate_to_tuple
from openpyxl.utils.units import cm_to_EMU
from openpyxl.formatting.rule import ColorScaleRule, FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter as L
from openpyxl.worksheet.datavalidation import DataValidation

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--theme', choices=['sage', 'night'], default='sage')
ap.add_argument('--today', help='pretend today is YYYY-MM-DD (mockups and tests only)')
ap.add_argument('--blank', action='store_true', help='no example data at all (tests)')
ap.add_argument('--empty', action='store_true', help='buyer blank copy: category and account names only, no amounts')
ap.add_argument('--out')
ap.add_argument('--shots', action='store_true', help='one printed page per tab (for listing photos)')
ap.add_argument('--extra-log', action='store_true', help='one more Money Log line on 15 Jan 2027 (the "after" shots in the videos)')
args = ap.parse_args()
if args.empty:
    args.blank = True
NAME = 'Set-It-Once-Budget-2027'
OUT = args.out or os.path.join(HERE, NAME + ('-Night' if args.theme == 'night' else '') + ('-Blank' if args.empty else '') + '.xlsx')

# ---- Palette ---------------------------------------------------------------------------------
# Sage: calm green and cream (new for this product, still the QuietWinsMoney family).
if args.theme == 'sage':
    P = dict(bg='F5F4EE', card='FFFFFF', ink='1F2A24', muted='5F6C64', brand='4F7A63', brandInk='2F5A45',
             input='E3EEDC', line='E4E6DC', mint='DDF1EA', mintInk='076A5A', sand='FBF0D6', sandInk='8A5300',
             lav='ECE6F6', lavInk='5E4A99', sky='E2EEF5', skyInk='245F7E', rose='F7E0E2', roseInk='A33B4E',
             head='24382E', headInk='F5F4EE', soft='E8F0E3', softInk='2F5A45', title='2F5A45', accent='2F5A45',
             mintH='C5E6D9', lavH='DCD2F0', sandH='F5E0AE', skyH='CBE1EE', roseH='F0CDD1', softH='D3E3CB', lbl='FFFFFF', ghost='C9DDBF')
    CHART = ['4F7A63', 'D99A2B', '245F7E', 'A3506B', '8FB89C', '5E4A99', 'E3B76B', '7FB3CC', 'C98FA3',
             '2F5A45', 'B8C9A3', '9C8BD0', '6B7A70', 'E8A87C', '4D9C8A', 'C4A35A']
else:  # Night: deep forest green, soft mint
    P = dict(bg='161E1A', card='1F2A24', ink='EEF3EE', muted='A9B8AE', brand='8FCBAA', brandInk='B7E3C9',
             input='2C4236', line='2E3B33', mint='1D463C', mintInk='8FE0C8', sand='45381C', sandInk='F2C77A',
             lav='352E4A', lavInk='C9B8F2', sky='1D3846', skyInk='9CCFE8', rose='4A2A33', roseInk='F4A3B4',
             head='4F7A63', headInk='FFFFFF', soft='26372E', softInk='B7E3C9', title='8FCBAA', accent='EEF3EE',
             mintH='27594C', lavH='463C63', sandH='5A4824', skyH='26495C', roseH='5E3642', softH='30473A', lbl='161E1A', ghost='4F7A63')
    CHART = ['8FCBAA', 'F2C77A', '9CCFE8', 'F4A3B4', '5FA884', 'C9B8F2', 'D9A55A', '6FA8C8', 'D98FA6',
             'B7E3C9', '8BA37A', '9F8BD9', 'A9B8AE', 'E8A87C', '4D9C8A', 'C4A35A']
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
LEFT1 = Alignment(horizontal='left', vertical='center', wrap_text=False, shrink_to_fit=True)
CENTER = Alignment(horizontal='center', vertical='center', wrap_text=True)
RIGHT = Alignment(horizontal='right', vertical='center')
TOPL = Alignment(horizontal='left', vertical='top', wrap_text=True)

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


TAB_HEAD = {'Setup': 'soft', 'Recurring': 'sand', 'Schedule': 'sky', 'Money Log': 'rose', 'Accounts': 'sky',
            'Calendar': 'sky', 'This Week': 'mint', 'Quarter': 'lav', 'Year by Category': 'soft', '50-30-20': 'lav',
            'Savings Goals': 'mint', 'Debt Payoff': 'rose', 'Subscriptions': 'lav', 'Net Worth': 'mint'}


def header_row(ws, row, c1, labels, color=None, height=30, ink=None):
    """Column headers in the tab's own pastel colour (like colour-coded tables)."""
    if color is None and ws.title in TAB_HEAD:
        color, ink = P[TAB_HEAD[ws.title] + 'H'], ink or P[TAB_HEAD[ws.title] + 'Ink']
    for i, lab in enumerate(labels):
        c = ws.cell(row, c1 + i, lab)
        c.fill = fill(color or P['head'])
        c.font = font(10, bold=True, color=ink or P['headInk'])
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
    ws.merge_cells(ref_range)
    first = ref_range.split(':')[0]
    cell(ws, first, value, f=font(size, bold=True, color=ink), bg=bg, al=CENTER, border=False)
    ws.row_dimensions[int(''.join(ch for ch in first if ch.isdigit()))].height = height


def note(ws, row, text, c1='C', c2='E', color=None, height=None, italic=False, size=10.5):
    ws.merge_cells(f'{c1}{row}:{c2}{row}')
    c = ws[f'{c1}{row}']
    c.value = text
    c.font = font(size, color=color or P['ink'], italic=italic)
    c.alignment = TOPL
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


def _cp(size, color, bold=False, face=BODY):
    return CharacterProperties(sz=int(size * 100), b=bold, solidFill=ColorChoice(srgbClr=color),
                               latin=DFont(typeface=face))


def txpr(size=9, color=None, bold=False, face=BODY):
    cp = _cp(size, color or P['muted'], bold, face)
    return RichText(p=[Paragraph(pPr=ParagraphProperties(defRPr=cp), endParaRPr=cp)])


def chart_title(text, size=12):
    cp = _cp(size, P['title'], True, HEAD)
    para = Paragraph(pPr=ParagraphProperties(defRPr=cp), r=[RegularTextRun(rPr=cp, t=text)])
    return Title(tx=Text(rich=RichText(p=[para])), overlay=False)


def style_chart(ch, title_text):
    """Every chart gets the same calm look: card background, Georgia title, soft gridlines."""
    ch.title = chart_title(title_text)
    ch.roundedCorners = False
    ch.graphical_properties = GraphicalProperties(solidFill=P['card'], ln=LineProperties(solidFill=P['line']))
    ch.plot_area.graphicalProperties = GraphicalProperties(noFill=True)
    if ch.legend is not None:
        ch.legend.overlay = False
        ch.legend.txPr = txpr(9, P['ink'])
    if not isinstance(ch, DoughnutChart):
        ch.x_axis.delete = False
        ch.y_axis.delete = False
        ch.x_axis.txPr = txpr(9)
        ch.y_axis.txPr = txpr(9)
        ch.x_axis.graphicalProperties = GraphicalProperties(ln=LineProperties(solidFill=P['line']))
        ch.y_axis.graphicalProperties = GraphicalProperties(ln=LineProperties(noFill=True))
        ch.y_axis.majorGridlines = ChartLines(spPr=GraphicalProperties(ln=LineProperties(solidFill=P['line'])))


def donut(ch, hole=58):
    """Doughnut look: percent labels on the slices, legend on the right."""
    ch.holeSize = hole
    ch.dataLabels = DataLabelList()
    ch.dataLabels.showPercent = True
    for a in ('showVal', 'showCatName', 'showSerName', 'showLegendKey', 'showLeaderLines'):
        setattr(ch.dataLabels, a, False)
    ch.dataLabels.txPr = txpr(8.5, P['lbl'], True)
    ch.legend.position = 'r'


def place(ws, ch, cell_ref, dx_cm=0.0, dy_cm=0.0):
    """Put a chart at a cell plus an offset in cm, so charts line up on a grid. The offset is
    turned into the right column/row + remainder, which Excel, Sheets and LibreOffice all read."""
    row, col = coordinate_to_tuple(cell_ref)
    dx, dy = cm_to_EMU(dx_cm), cm_to_EMU(dy_cm)
    while True:  # columns: width in characters -> pixels -> EMU
        w = ws.column_dimensions[L(col)].width or 8.43
        wpx = int(w * 7 + 5) * 9525
        if dx < wpx:
            break
        dx -= wpx
        col += 1
    while True:  # rows: height in points -> EMU
        h = (ws.row_dimensions[row].height or 15) * 12700
        if dy < h:
            break
        dy -= h
        row += 1
    a = OneCellAnchor()
    a._from = AnchorMarker(col=col - 1, colOff=int(dx), row=row - 1, rowOff=int(dy))
    a.ext = XDRPositiveSize2D(cm_to_EMU(ch.width), cm_to_EMU(ch.height))
    ch.anchor = a
    ws.add_chart(ch)


def line_look(series, color, width=2.25, dash=None, smooth=True):
    series.graphicalProperties.line.solidFill = color
    series.graphicalProperties.line.width = int(width * 12700)
    if dash:
        series.graphicalProperties.line.dashStyle = dash
    series.smooth = smooth
    series.marker.symbol = 'none'


def color_points(series, colors):
    for i, c in enumerate(colors):
        pt = DataPoint(idx=i)
        pt.graphicalProperties.solidFill = c
        pt.graphicalProperties.line.solidFill = P['card']
        series.dPt.append(pt)


def color_series(series, color):
    series.graphicalProperties.solidFill = color
    series.graphicalProperties.line.solidFill = color


def q(name):
    """Sheet reference prefix, always quoted."""
    return f"'{name}'!"


# =============================================================================
# Cell addresses shared by every tab
# =============================================================================
SU = 'Setup'
CUR, YRI, ASOFI, MAINI, ROLL, WARN, WK = (f'{SU}!$D${r}' for r in range(5, 12))
ACC0, ACCN = 15, 10
ACC1 = ACC0 + ACCN - 1
ACCS = f'{SU}!$C${ACC0}:$C${ACC1}'
ACCTYPE = f'{SU}!$D${ACC0}:$D${ACC1}'
ACCSTART = f'{SU}!$E${ACC0}:$E${ACC1}'
ACCDAY = f'{SU}!$F${ACC0}:$F${ACC1}'
INC0, INCN = 28, 6
INC1 = INC0 + INCN - 1
CAT0, CATN = 37, 24
CAT1 = CAT0 + CATN - 1
CATS = f'{SU}!$C${CAT0}:$C${CAT1}'
CATKIND = f'{SU}!$D${CAT0}:$D${CAT1}'
CATGRP = f'{SU}!$E${CAT0}:$E${CAT1}'
T, YR, YS, YE, ASOF, MAIN, CURM = (f'Lists!$B${r}' for r in range(3, 10))

RC0, RCN = 8, 60                       # Recurring
RC1 = RC0 + RCN - 1


def RCR(c):
    return f'Recurring!${c}${RC0}:${c}${RC1}'


EN0 = 5                                # Engine: row EN0 + k - 1 = recurring item k
EN1 = EN0 + RCN - 1
KMAX = 53                              # most times a thing can happen in a year (weekly)
OCC1 = L(11 + KMAX - 1)                # last occurrence column (K..)
ENGRID = f'Engine!$K${EN0}:${OCC1}${EN1}'

SC0, SCN = 8, 1000                     # Schedule
SC1 = SC0 + SCN - 1
CH0, CHN = 8, 60                       # Changes table on Schedule
CH1 = CH0 + CHN - 1


def SCR(c):
    return f'Schedule!${c}${SC0}:${c}${SC1}'


SC = dict(D=SCR('B'), I=SCR('C'), T=SCR('D'), C=SCR('E'), F=SCR('F'), TO=SCR('G'), A=SCR('I'), N=SCR('Y'), X=SCR('X'))
LG0, LGN = 8, 600                      # Money Log
LG1 = LG0 + LGN - 1


def LGR(c):
    return f"'Money Log'!${c}${LG0}:${c}${LG1}"


LG = dict(D=LGR('B'), T=LGR('N'), C=LGR('E'), F=LGR('K'), TO=LGR('L'), A=LGR('F'), N=LGR('M'))
DY0, DYN = 5, 366                      # Days (hidden): one row per day of the year
DY1 = DY0 + DYN - 1
DAYBAL = f'Days!$D${DY0}:$D${DY1}'
SG0, SGN = 8, 12                       # Savings Goals
SG1 = SG0 + SGN - 1
D0, DN = 11, 10                        # Debts
D1 = D0 + DN - 1


def DR(c):
    return f"'Debt Payoff'!${c}${D0}:${c}${D1}"


DC0, DCN = 8, 301
DC1 = DC0 + DCN - 1
DEBTFREE = "'Debt Payoff'!$D$25"
PLAN_DAY = f'(SUMIFS({SU}!$F${CAT0}:$F${CAT1},{SU}!$D${CAT0}:$D${CAT1},"Spending")*12/365)'

MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September',
          'October', 'November', 'December']
MTABS = [m[:3] for m in MONTHS]
FREQS = [('Just once', 0), ('Weekly', 52), ('Every 2 weeks', 26), ('Every 4 weeks', 13),
         ('Twice a month (15th + last day)', 24), ('Monthly', 12), ('Every 2 months', 6),
         ('Every 3 months', 4), ('Every 6 months', 2), ('Yearly', 1)]
TYPES = ['Income', 'Expense', 'Savings', 'Debt payment', 'Transfer']
KINDS = ['Bills', 'Subscriptions', 'Spending']
GROUPS = ['Needs', 'Wants', 'Savings']
CURRENCIES = ['$', '€', '£', 'A$', 'C$', '¥', '₹', 'MAD', 'CHF', 'R', 'kr', 'zł']
ACC_TYPES = ['Checking', 'Savings', 'Cash', 'Credit card', 'Investment', 'Other']
METHODS = ['Snowball (smallest balance first)', 'Avalanche (highest interest first)', 'My own order']
SPLITS = [('50 / 30 / 20', .5, .3, .2), ('60 / 20 / 20', .6, .2, .2), ('70 / 20 / 10', .7, .2, .1), ('My own split', None, None, None)]
ICON = {'Income': '💰', 'Expense': '🧾', 'Savings': '🌱', 'Debt payment': '💳', 'Transfer': '↔'}

# ---- Example data ----------------------------------------------------------------------------
D_ = dt.date
ACCOUNTS = [('Everyday checking', 'Checking', 1850, 'Yes'), ('Savings account', 'Savings', 3200, 'No'),
            ('Cash', 'Cash', 120, 'Yes'), ('Visa card', 'Credit card', -420, 'No')]
INCOME_CATS = ['💼 Salary', '🧺 Side hustle', '🎁 Gifts & refunds', '✨ Other income']
CATEGORIES = [  # name, kind, group, monthly budget (blank = use what is planned)
    ('🏠 Rent', 'Bills', 'Needs', None), ('💡 Utilities', 'Bills', 'Needs', None),
    ('📱 Phone & internet', 'Bills', 'Needs', None), ('🚗 Car & transport', 'Bills', 'Needs', None),
    ('🛡️ Insurance', 'Bills', 'Needs', None), ('📺 Subscriptions', 'Subscriptions', 'Wants', None),
    ('🛒 Groceries', 'Spending', 'Needs', 450), ('⛽ Gas', 'Spending', 'Needs', 160),
    ('🏡 Home & household', 'Spending', 'Needs', 50), ('💊 Health', 'Spending', 'Needs', 40),
    ('🐾 Pets', 'Spending', 'Needs', 60), ('🧴 Personal care', 'Spending', 'Needs', 40),
    ('🍔 Eating out', 'Spending', 'Wants', 120), ('☕ Coffee & treats', 'Spending', 'Wants', 40),
    ('🎉 Fun', 'Spending', 'Wants', 80), ('👗 Clothes', 'Spending', 'Wants', 50),
    ('🎁 Gifts', 'Spending', 'Wants', 40), ('✨ Other', 'Spending', 'Wants', 40)]
GOALS = [('Emergency fund', 5000, D_(2027, 12, 31), 1500), ('Summer trip', 1200, D_(2027, 7, 15), 200),
         ('New laptop', 900, D_(2027, 11, 1), 0), ('Holiday gifts', 600, D_(2027, 12, 1), 0)]
DEBTS = [('Student loan', 8400, .045, 120, 15), ('Car loan', 6200, .069, 245, 20), ('Store card', 1150, .2499, 40, 25)]
RECURRING = [  # item, type, category, amount, how often, first date, end date, from, to
    ('Paycheck', 'Income', '💼 Salary', 1950, 'Every 2 weeks', D_(2027, 1, 8), None, None, 'Everyday checking'),
    ('Etsy shop payout', 'Income', '🧺 Side hustle', 250, 'Monthly', D_(2027, 1, 28), None, None, 'Everyday checking'),
    ('Rent', 'Expense', '🏠 Rent', 1250, 'Monthly', D_(2027, 1, 1), None, 'Everyday checking', None),
    ('Gym', 'Expense', '📺 Subscriptions', 35, 'Monthly', D_(2027, 1, 2), None, 'Everyday checking', None),
    ('Renters insurance', 'Expense', '🛡️ Insurance', 72, 'Every 6 months', D_(2027, 1, 3), None, 'Everyday checking', None),
    ('Music app', 'Expense', '📺 Subscriptions', 11, 'Monthly', D_(2027, 1, 5), None, 'Visa card', None),
    ('Phone', 'Expense', '📱 Phone & internet', 45, 'Monthly', D_(2027, 1, 8), None, 'Everyday checking', None),
    ('Cloud storage', 'Expense', '📺 Subscriptions', 3, 'Monthly', D_(2027, 1, 9), None, 'Visa card', None),
    ('Emergency fund', 'Savings', 'Emergency fund', 100, 'Every 2 weeks', D_(2027, 1, 8), None, 'Everyday checking', 'Savings account'),
    ('Summer trip', 'Savings', 'Summer trip', 125, 'Monthly', D_(2027, 1, 10), D_(2027, 7, 10), 'Everyday checking', 'Savings account'),
    ('Holiday gifts', 'Savings', 'Holiday gifts', 50, 'Monthly', D_(2027, 1, 10), None, 'Everyday checking', 'Savings account'),
    ('Electricity', 'Expense', '💡 Utilities', 85, 'Monthly', D_(2027, 1, 12), None, 'Everyday checking', None),
    ('Car insurance', 'Expense', '🛡️ Insurance', 110, 'Monthly', D_(2027, 1, 14), None, 'Everyday checking', None),
    ('Student loan', 'Debt payment', 'Student loan', 120, 'Monthly', D_(2027, 1, 15), None, 'Everyday checking', None),
    ('Internet', 'Expense', '📱 Phone & internet', 60, 'Monthly', D_(2027, 1, 18), None, 'Everyday checking', None),
    ('Car loan', 'Debt payment', 'Car loan', 245, 'Monthly', D_(2027, 1, 20), None, 'Everyday checking', None),
    ('Video streaming', 'Expense', '📺 Subscriptions', 16, 'Monthly', D_(2027, 1, 21), None, 'Visa card', None),
    ('Store card', 'Debt payment', 'Store card', 40, 'Monthly', D_(2027, 1, 25), None, 'Everyday checking', None),
    ('Pay off the Visa card', 'Transfer', None, 60, 'Monthly', D_(2027, 1, 27), None, 'Everyday checking', 'Visa card'),
    ('Water', 'Expense', '💡 Utilities', 120, 'Every 3 months', D_(2027, 2, 10), None, 'Everyday checking', None),
    ('Online shopping membership', 'Expense', '📺 Subscriptions', 139, 'Yearly', D_(2027, 3, 15), None, 'Visa card', None),
    ('Car registration', 'Expense', '🚗 Car & transport', 180, 'Yearly', D_(2027, 4, 10), None, 'Everyday checking', None),
    ('Tax refund', 'Income', '🎁 Gifts & refunds', 640, 'Just once', D_(2027, 3, 12), None, None, 'Savings account'),
]
LOG = [  # date, what, type, category, amount, from, to
    (D_(2027, 1, 2), 'Weekly shop', 'Expense', '🛒 Groceries', 96.40, None, None),
    (D_(2027, 1, 3), 'Coffee with Sam', 'Expense', '☕ Coffee & treats', 7.80, 'Cash', None),
    (D_(2027, 1, 4), 'Gas', 'Expense', '⛽ Gas', 42.10, None, None),
    (D_(2027, 1, 5), 'Dog food', 'Expense', '🐾 Pets', 38.99, None, None),
    (D_(2027, 1, 6), 'Pharmacy', 'Expense', '💊 Health', 14.25, None, None),
    (D_(2027, 1, 8), 'Pizza night', 'Expense', '🍔 Eating out', 31.50, 'Visa card', None),
    (D_(2027, 1, 9), 'Weekly shop', 'Expense', '🛒 Groceries', 104.75, None, None),
    (D_(2027, 1, 10), 'Movie tickets', 'Expense', '🎉 Fun', 24.00, None, None),
    (D_(2027, 1, 11), 'Cleaning supplies', 'Expense', '🏡 Home & household', 18.60, None, None),
    (D_(2027, 1, 12), 'Sold a jacket online', 'Income', '✨ Other income', 35.00, None, None),
    (D_(2027, 1, 12), 'Gas', 'Expense', '⛽ Gas', 39.80, None, None),
    (D_(2027, 1, 13), 'Birthday card + gift', 'Expense', '🎁 Gifts', 27.40, None, None),
    (D_(2027, 1, 14), 'Lunch out', 'Expense', '🍔 Eating out', 14.90, None, None),
    (D_(2027, 1, 14), 'Cash from the ATM', 'Transfer', None, 60.00, 'Everyday checking', 'Cash'),
]
if args.extra_log:
    LOG.append((D_(2027, 1, 15), 'Weekly shop', 'Expense', '🛒 Groceries', 86.40, None, None))
OTHER_ASSETS = [('Car (what it would sell for)', 9800), ('Retirement account', 8600)]
OTHER_DEBTS = []
if args.blank:
    RECURRING, LOG, GOALS, DEBTS, OTHER_ASSETS = [], [], [], [], []
    ACCOUNTS = [(a[0], a[1], None, a[3]) for a in ACCOUNTS]
if args.empty:
    CATEGORIES = [(c[0], c[1], c[2], None) for c in CATEGORIES]


# =============================================================================
# Formula builders
# =============================================================================
def S_(sum_rng, crit):
    return 'SUMIFS(' + ','.join([sum_rng] + [f'{a},{b}' for a, b in crit]) + ')'


def flow(typ=None, cat=None, s=None, e=None, actual=False, sched=True, log=True, to=None, frm=None, typ_expr=None):
    """Money that moved: Schedule (planned, or only up to today when actual=True) + Money Log."""
    parts = []
    for src, on in ((SC, sched), (LG, log)):
        if not on:
            continue
        crit = []
        if typ:
            crit.append((src['T'], f'"{typ}"'))
        if typ_expr:
            crit.append((src['T'], typ_expr))
        if cat:
            crit.append((src['C'], cat))
        if to:
            crit.append((src['TO'], to))
        if frm:
            crit.append((src['F'], frm))
        if s:
            crit.append((src['D'], f'">="&{s}'))
        e2 = e
        if src is SC and actual:
            e2 = f'MIN({e},{T})' if e else T
        if e2:
            crit.append((src['D'], f'"<="&{e2}'))
        parts.append(S_(src['A'], crit))
    return '(' + '+'.join(parts) + ')'


def money_txt(x, fmt='#,##0'):
    """Currency text that shows -$18 rather than $-18."""
    return f'IF(({x})<0,"-","")&{CUR}&TEXT(ABS({x}),"{fmt}")'


def bar(part, whole, n=10):
    return (f'REPT("▮",MAX(0,MIN({n},ROUND({n}*{part}/{whole},0))))'
            f'&REPT("▯",MAX(0,{n}-MAX(0,ROUND({n}*{part}/{whole},0))))')


def mref(m_expr, ref):
    """The same cell on the month tab picked by m_expr (1-12)."""
    return f'CHOOSE({m_expr},' + ','.join(f"{q(t)}{ref}" for t in MTABS) + ')'


def everyday(acc):
    return f'AND({acc}<>"",COUNTIFS({ACCS},{acc},{ACCDAY},"Yes")>0)'


def bal_on(d):
    """Everyday money at the end of day d (start balance before the start date)."""
    start = f'SUMIFS({ACCSTART},{ACCDAY},"Yes")'
    return (f'IF({d}<{ASOF},{start},IF({d}>{YE},INDEX({DAYBAL},{YE}-{YS}+1),'
            f'INDEX({DAYBAL},{d}-{YS}+1)))')


def type_icon(t):
    return (f'IF({t}="Income","💰 ",IF({t}="Savings","🌱 ",IF({t}="Debt payment","💳 ",'
            f'IF({t}="Transfer","↔ ","🧾 "))))')


# =============================================================================
# Hidden tab: Lists
# =============================================================================
ls = wb.active
ls.title = 'Lists'
ls['A1'] = 'Helper values. Please do not edit.'
ls['A2'], ls['B2'] = 'Pretend today is (leave blank)', dt.date.fromisoformat(args.today) if args.today else None
ls['B2'].number_format = 'yyyy-mm-dd'
ls['A3'], ls['B3'] = 'Today', '=IF(B2="",TODAY(),B2)'
ls['A4'], ls['B4'] = 'Budget year', f'=IF(ISNUMBER({YRI}),INT({YRI}),{YEAR_LABEL})'
ls['A5'], ls['B5'] = 'Year starts', '=DATE(B4,1,1)'
ls['A6'], ls['B6'] = 'Year ends', '=DATE(B4,12,31)'
ls['A7'], ls['B7'] = 'Start date for balances', f'=IF(ISNUMBER({ASOFI}),MIN(MAX(INT({ASOFI}),B5),B6),B5)'
ls['A8'], ls['B8'] = 'Everyday account', f'=IF({MAINI}<>"",{MAINI},{SU}!$C${ACC0})'
ls['A9'], ls['B9'] = 'Month to show', '=IF(YEAR(B3)=B4,MONTH(B3),IF(B3<B5,1,12))'
for r in (3, 5, 6, 7):
    ls[f'B{r}'].number_format = 'yyyy-mm-dd'
for i, (f_, n) in enumerate(FREQS):
    ls[f'D{2 + i}'], ls[f'E{2 + i}'] = f_, n
for i, t_ in enumerate(TYPES):
    ls[f'G{2 + i}'] = t_
for i, m in enumerate(MONTHS):
    ls[f'I{2 + i}'] = m
for i, k_ in enumerate(KINDS):
    ls[f'K{2 + i}'] = k_
for i, g_ in enumerate(GROUPS):
    ls[f'L{2 + i}'] = g_
for i, m in enumerate(METHODS):
    ls[f'N{2 + i}'] = m
for i, s_ in enumerate(SPLITS):
    ls[f'T{2 + i}'] = s_[0]
    for j, v in enumerate(s_[1:]):
        ls[f'{L(21 + j)}{2 + i}'] = v
# P: every name a line can belong to (spending categories, income types, savings goals, debts)
r = 2
for k in range(CATN):
    ls[f'P{r}'] = f'=IF({SU}!$C${CAT0 + k}="","",{SU}!$C${CAT0 + k})'
    r += 1
for k in range(INCN):
    ls[f'P{r}'] = f'=IF({SU}!$C${INC0 + k}="","",{SU}!$C${INC0 + k})'
    r += 1
for k in range(SGN):
    ls[f'P{r}'] = f"=IF('Savings Goals'!$B${SG0 + k}=\"\",\"\",'Savings Goals'!$B${SG0 + k})"
    r += 1
for k in range(DN):
    ls[f'P{r}'] = f"=IF('Debt Payoff'!$B${D0 + k}=\"\",\"\",'Debt Payoff'!$B${D0 + k})"
    r += 1
ALLCATS = f'Lists!$P$2:$P${r - 1}'
ls['R1'] = 'Quarter'
for i in range(4):
    ls[f'R{2 + i}'] = f'Q{i + 1}'
ls['R6'] = 'Whole year'
ls.sheet_state = 'hidden'

# =============================================================================
# Tab: Setup
# =============================================================================
su = sheet('Setup', P['brand'], [3, 3, 30, 22, 18, 18, 46], rows=66, cols=10)
title(su, 'Setup', 'Type in the green cells. You can come back and change anything at any time.')
band(su, 4, '1 · The basics', P['mint'], P['mintInk'], 'C', 'G')


def setting(r, lab, val, fmt, hint):
    cell(su, f'C{r}', lab, f=font(10.5, bold=True))
    cell(su, f'D{r}', val, fmt, f=font(11, bold=True, color=P['accent']), bg=P['input'], al=CENTER)
    cell(su, f'E{r}', None, bg=P['input'])
    su.merge_cells(f'D{r}:E{r}')
    note(su, r, hint, 'F', 'G', color=P['muted'], size=9.5)
    su.row_dimensions[r].height = 24


setting(5, 'Currency', '$', None, 'Any currency works. Pick one or type your own sign.')
setting(6, 'Budget year', int(YEAR_LABEL), '0', 'Change it next year and every tab moves with it.')
setting(7, 'Starting balances are from', None if args.empty else D_(2027, 1, 1), 'mmm d, yyyy',
        'Usually January 1. Starting later in the year? Type that day, then the balances below.')
setting(8, 'Everyday account', ACCOUNTS[0][0], None, 'Used when you leave the account blank on a line.')
setting(9, 'Leftover rolls into next month?', 'Yes', None, 'Yes: what is left at the end of a month is added to the next one.')
setting(10, 'Warn me when everyday money drops below', None if args.empty else 200, MONEY0,
        'The Calendar and Dashboard turn pink below this.')
setting(11, 'Weeks start on', 'Monday', None, 'For the Calendar and This Week.')
dv_list(su, '"' + ','.join(CURRENCIES) + '"', 'D5', 'Pick your currency sign, or type your own.', strict=False)
dv_whole(su, 'D6', 2000, 2100, 'Type a year, for example 2027.')
dv_date(su, 'D7')
dv_list(su, f'={ACCS}', 'D8')
dv_list(su, '"Yes,No"', 'D9')
dv_list(su, '"Monday,Sunday"', 'D11')

band(su, 13, '2 · Your accounts', P['sky'], P['skyInk'], 'C', 'G')
header_row(su, 14, 3, ['Account', 'Type', 'Balance on the start date', 'Everyday money?', 'Good to know'])
for k in range(ACCN):
    r = ACC0 + k
    a = ACCOUNTS[k] if k < len(ACCOUNTS) else (None, None, None, None)
    cell(su, f'C{r}', a[0], f=font(10.5, bold=True), bg=P['input'])
    cell(su, f'D{r}', a[1], bg=P['input'], al=CENTER)
    cell(su, f'E{r}', a[2], MONEY, bg=P['input'], al=RIGHT)
    cell(su, f'F{r}', a[3], bg=P['input'], al=CENTER)
    su.row_dimensions[r].height = 21
tips = ['Credit card: type what you owe as a minus number (for example -420).',
        '"Everyday money" = the accounts you spend from. They make the balance on the Calendar.',
        'Moving money between accounts? Use the type Transfer.',
        'Track a credit card as an account OR as a debt on Debt Payoff, not both.']
for i, t_ in enumerate(tips):
    cell(su, f'G{ACC0 + i}', t_, f=font(9.5, color=P['muted']), bg=P['bg'], border=False, al=LEFT)
dv_list(su, '"' + ','.join(ACC_TYPES) + '"', f'D{ACC0}:D{ACC1}')
dv_list(su, '"Yes,No"', f'F{ACC0}:F{ACC1}')

band(su, 26, '3 · Kinds of income', P['sand'], P['sandInk'], 'C', 'G')
header_row(su, 27, 3, ['Income type'], height=24)
for k in range(INCN):
    r = INC0 + k
    cell(su, f'C{r}', INCOME_CATS[k] if k < len(INCOME_CATS) else None, f=font(10.5, bold=True), bg=P['input'])
note(su, INC0, 'Salary, side hustle, benefits... Use these names as the category of Income lines.', 'D', 'G', color=P['muted'], size=9.5)

band(su, 35, '4 · Spending categories and monthly budgets', P['lav'], P['lavInk'], 'C', 'G')
header_row(su, 36, 3, ['Category', 'Kind', 'Needs, Wants or Savings', 'Monthly budget', 'Good to know'])
su[f'F36'] = f'="Monthly budget ("&{CUR}&")"'
for k in range(CATN):
    r = CAT0 + k
    c_ = CATEGORIES[k] if k < len(CATEGORIES) else (None, None, None, None)
    cell(su, f'C{r}', c_[0], f=font(10.5, bold=True), bg=P['input'])
    cell(su, f'D{r}', c_[1], bg=P['input'], al=CENTER)
    cell(su, f'E{r}', c_[2], bg=P['input'], al=CENTER)
    cell(su, f'F{r}', c_[3], MONEY0, bg=P['input'], al=RIGHT)
    su.row_dimensions[r].height = 20
cell(su, f'C{CAT1 + 1}', 'Total budget a month (Spending kind)', f=font(10.5, bold=True), bg=P['lav'])
cell(su, f'D{CAT1 + 1}', '', bg=P['lav'])
cell(su, f'E{CAT1 + 1}', '', bg=P['lav'])
cell(su, f'F{CAT1 + 1}', f'=SUMIFS(F{CAT0}:F{CAT1},D{CAT0}:D{CAT1},"Spending")', MONEY0, f=font(10.5, bold=True), bg=P['lav'], al=RIGHT)
ktips = ['Bills: rent, utilities, insurance... You can leave the budget blank: it uses what you planned on Recurring.',
         'Subscriptions: the same, and they also show on the Subscriptions tab.',
         'Spending: groceries, gas, fun... Give each one a monthly budget and log what you spend.',
         'Needs, Wants or Savings is for the 50-30-20 tab.',
         'Rename, add or remove categories at any time.']
for i, t_ in enumerate(ktips):
    cell(su, f'G{CAT0 + i}', t_, f=font(9.5, color=P['muted']), bg=P['bg'], border=False, al=LEFT)
    su.row_dimensions[CAT0 + i].height = 30
dv_list(su, '=Lists!$K$2:$K$4', f'D{CAT0}:D{CAT1}')
dv_list(su, '=Lists!$L$2:$L$4', f'E{CAT0}:E{CAT1}')

# =============================================================================
# Tab: Recurring  (set it once)
# =============================================================================
rc = sheet('Recurring', P['brandInk'], [2, 24, 13, 20, 11, 22, 12, 12, 17, 17, 9, 12, 11, 11, 2], rows=RC1 + 6, cols=20)
title(rc, 'Recurring', 'Set it once. Type each thing that repeats: the whole year fills itself in.')
banner(rc, 'B4:N4', f'=COUNTA(B{RC0}:B{RC1})&" things that repeat · about "&{CUR}&TEXT(SUMIFS(M{RC0}:M{RC1},C{RC0}:C{RC1},"Income"),"#,##0")'
       f'&" a month in · about "&{CUR}&TEXT(SUMIFS(M{RC0}:M{RC1},C{RC0}:C{RC1},"<>Income",C{RC0}:C{RC1},"<>Transfer"),"#,##0")&" a month out"',
       P['mint'], P['mintInk'], size=11.5, height=28)
note(rc, 5, 'Pay, bills, subscriptions, debt payments, savings and transfers. First date = the first time it happens this year '
     '(an earlier date is fine too). Leave the account blank to use your everyday account.', 'B', 'N', color=P['muted'], height=30, size=10)
labels = ['Item', 'Type', 'Category', 'Amount', 'How often', 'First date', 'Ends (optional)', 'From account', 'To account',
          'Times this year', 'This year', 'About a month', 'Next']
header_row(rc, RC0 - 1, 2, labels, height=34)
rc[f'E{RC0 - 1}'] = f'="Amount ("&{CUR}&")"'
for k in range(RCN):
    r = RC0 + k
    x = RECURRING[k] if k < len(RECURRING) else (None,) * 9
    for col, v, fmt, al, f_ in [('B', x[0], None, LEFT, font(10.5, bold=True)), ('C', x[1], None, CENTER, None),
                                ('D', x[2], None, LEFT, None), ('E', x[3], MONEY, RIGHT, None),
                                ('F', x[4], None, LEFT, None), ('G', x[5], 'mmm d, yyyy', CENTER, None),
                                ('H', x[6], 'mmm d, yyyy', CENTER, None), ('I', x[7], None, LEFT, None),
                                ('J', x[8], None, LEFT, None)]:
        cell(rc, f'{col}{r}', v, fmt, f=f_ or font(10), bg=P['input'], al=al)
    er = EN0 + k
    ok = f'Engine!$B${er}=1'
    cell(rc, f'K{r}', f'=IF({ok},COUNT(Engine!$K${er}:${OCC1}${er}),"")', '0', f=font(10, color=P['muted']), al=CENTER)
    cell(rc, f'L{r}', f'=IF({ok},SUMIFS({SC["A"]},{SC["X"]},{k + 1}),"")', MONEY0, f=font(10), al=RIGHT)
    cell(rc, f'M{r}', f'=IF({ok},N(E{r})*INDEX(Lists!$E$2:$E$11,Engine!$C${er})/12,"")', MONEY0, f=font(10), al=RIGHT)
    cell(rc, f'N{r}', f'=IF({ok},IFERROR(INT(SMALL(Engine!$K${er}:${OCC1}${er},COUNTIF(Engine!$K${er}:${OCC1}${er},"<"&{T}*100)+1)/100),"done"),"")',
         SHORT, f=font(10, color=P['muted']), al=CENTER)
    # hidden: resolved accounts, category kind, subscription row
    rc[f'P{r}'] = f'=IF(B{r}="","",IF(I{r}<>"",I{r},IF(OR(C{r}="Expense",C{r}="Savings",C{r}="Debt payment",C{r}="Transfer"),{MAIN},"")))'
    rc[f'Q{r}'] = f'=IF(B{r}="","",IF(J{r}<>"",J{r},IF(C{r}="Income",{MAIN},"")))'
    rc[f'R{r}'] = f'=IF(OR(B{r}="",C{r}<>"Expense"),"",IFERROR(INDEX({CATKIND},MATCH(D{r},{CATS},0)),""))'
    rc[f'S{r}'] = f'=IF(AND(R{r}="Subscriptions",{ok}),ROW(),"")'
    rc.row_dimensions[r].height = 20
for col in 'OPQRS':
    rc.column_dimensions[col].hidden = True
dv_list(rc, '=Lists!$G$2:$G$6', f'C{RC0}:C{RC1}', 'Income, Expense, Savings (money put aside for a goal), Debt payment, or Transfer between your accounts.')
dv_list(rc, f'={ALLCATS}', f'D{RC0}:D{RC1}', 'Expense: a spending category. Income: an income type. Savings: a savings goal. Debt payment: a debt. Transfer: leave blank.')
dv_list(rc, '=Lists!$D$2:$D$11', f'F{RC0}:F{RC1}')
dv_list(rc, f'={ACCS}', f'I{RC0}:J{RC1}')
dv_date(rc, f'G{RC0}:H{RC1}')
rc.conditional_formatting.add(f'B{RC0}:N{RC1}', FormulaRule(formula=[f'$C{RC0}="Income"'], font=font(10, color=P['mintInk'])))
rc.freeze_panes = f'C{RC0}'

# =============================================================================
# Hidden tab: Engine  (every date each recurring item happens in the year)
# =============================================================================
en = wb.create_sheet('Engine')
en['A1'] = ('Works out every date each Recurring line happens this year. Please do not edit. '
            'K onwards: date*100 + item number, so the Schedule can sort them with SMALL().')
en['A2'], en['B2'] = 'Dates found', f'=COUNT({ENGRID})'
for i, h in enumerate(['#', 'ok', 'how often', 'first date', 'last date', 'skip', 'month', 'half'], start=1):
    en.cell(4, i, h)
for k in range(KMAX):
    en.cell(4, 11 + k, k)
for k in range(RCN):
    r, rr = EN0 + k, RC0 + k
    S = f'$D{r}'
    en[f'A{r}'] = k + 1
    en[f'B{r}'] = f'=IF(AND(Recurring!$B{rr}<>"",Recurring!$C{rr}<>"",N(Recurring!$E{rr})<>0,ISNUMBER(Recurring!$G{rr})),1,0)'
    en[f'C{r}'] = f'=IFERROR(MATCH(Recurring!$F{rr},Lists!$D$2:$D$11,0),6)'
    en[f'D{r}'] = f'=IF(B{r}=1,INT(Recurring!$G{rr}),0)'
    lastd = f'MIN({YE},IF(ISNUMBER(Recurring!$H{rr}),Recurring!$H{rr},{YE}))'
    en[f'E{r}'] = f'=IF(B{r}=0,0,IF(AND(C{r}=1,{S}<{YS}),0,{lastd}))'
    md = f'MAX(0,(YEAR({YS})-YEAR({S}))*12+MONTH({YS})-MONTH({S}))'
    en[f'F{r}'] = (f'=IF(OR(B{r}=0,{S}>={YS}),0,CHOOSE(C{r},0,ROUNDUP(({YS}-{S})/7,0),ROUNDUP(({YS}-{S})/14,0),'
                   f'ROUNDUP(({YS}-{S})/28,0),MAX(0,2*{md}-H{r}),{md},ROUNDUP({md}/2,0),ROUNDUP({md}/3,0),'
                   f'ROUNDUP({md}/6,0),ROUNDUP({md}/12,0)))')
    en[f'G{r}'] = f'=IF(B{r}=0,0,DATE(YEAR({S}),MONTH({S}),1))'
    en[f'H{r}'] = f'=IF(B{r}=0,0,IF(DAY({S})>15,1,0))'
    for kk in range(KMAX):
        i = f'($F{r}+{kk})'
        j = f'({i}+$H{r})'
        d = (f'CHOOSE($C{r},$D{r},$D{r}+7*{i},$D{r}+14*{i},$D{r}+28*{i},'
             f'IF(MOD({j},2)=0,EDATE($G{r},INT({j}/2))+14,EOMONTH($G{r},INT({j}/2))),'
             f'EDATE($D{r},{i}),EDATE($D{r},2*{i}),EDATE($D{r},3*{i}),EDATE($D{r},6*{i}),EDATE($D{r},12*{i}))')
        skip = f'$B{r}=0' if kk == 0 else f'OR($B{r}=0,$C{r}=1)'
        en.cell(r, 11 + kk, f'=IF({skip},"",IF({d}>$E{r},"",{d}*100+$A{r}))')
en.sheet_state = 'hidden'

# =============================================================================
# Tab: Schedule  (every planned line of the year, in date order)
# =============================================================================
sc = sheet('Schedule', P['brandInk'], [2, 13, 24, 13, 20, 17, 17, 11, 12, 11, 3, 13, 24, 13, 22], rows=SC1 + 4, cols=26)
title(sc, 'Schedule', 'Every planned line of the year, in date order. It fills itself in from Recurring: nothing to type here.')
banner(sc, 'B4:J4', f'=IF(Engine!$B$2>{SCN},"⚠ More than {SCN:,} planned lines: only the first {SCN:,} are used. Fewer weekly items will fix it.",'
       f'Engine!$B$2&" planned lines this year · "&COUNTIFS(B{SC0}:B{SC1},"<="&{T})&" done · "&COUNTIFS(B{SC0}:B{SC1},">"&{T})&" to come")',
       P['mint'], P['mintInk'])
header_row(sc, SC0 - 1, 2, ['Date', 'Item', 'Type', 'Category', 'From', 'To', 'Planned', 'Amount', 'Status'])
sc[f'I{SC0 - 1}'] = f'="Amount ("&{CUR}&")"'
band(sc, 4, 'Changes', P['sand'], P['sandInk'], 'L', 'O', 12, 28)
note(sc, 5, 'One time different? Type the date and item, and the new amount (0 = skipped this time).', 'L', 'O', color=P['muted'], height=30, size=9.5)
header_row(sc, CH0 - 1, 12, ['Date', 'Item', 'New amount', 'Note'])
RCI = RCR('B')
for k in range(SCN):
    r = SC0 + k
    sc[f'W{r}'] = f'=IFERROR(SMALL({ENGRID},{k + 1}),"")'
    sc[f'X{r}'] = f'=IF(W{r}="","",ROUND(MOD(W{r},100),0))'
    vals = [('B', f'=IF(W{r}="","",INT(W{r}/100))', DATE, LEFT),
            ('C', f'=IF(W{r}="","",INDEX({RCI},X{r}))', None, LEFT),
            ('D', f'=IF(W{r}="","",INDEX({RCR("C")},X{r}))', None, CENTER),
            ('E', f'=IF(W{r}="","",IF(INDEX({RCR("D")},X{r})="","",INDEX({RCR("D")},X{r})))', None, LEFT),
            ('F', f'=IF(W{r}="","",INDEX({RCR("P")},X{r}))', None, LEFT),
            ('G', f'=IF(W{r}="","",INDEX({RCR("Q")},X{r}))', None, LEFT),
            ('H', f'=IF(W{r}="","",INDEX({RCR("E")},X{r}))', MONEY, RIGHT),
            ('I', f'=IF(W{r}="","",IF(COUNTIFS($L${CH0}:$L${CH1},B{r},$M${CH0}:$M${CH1},C{r})>0,'
                  f'SUMIFS($N${CH0}:$N${CH1},$L${CH0}:$L${CH1},B{r},$M${CH0}:$M${CH1},C{r}),H{r}))', MONEY, RIGHT),
            ('J', f'=IF(W{r}="","",IF(I{r}=0,"Skipped",IF(B{r}<={T},"✓ Done","Coming")))', None, CENTER)]
    for col, v, fmt, al in vals:
        cell(sc, f'{col}{r}', v, fmt, f=font(10, bold=col == 'I'), al=al)
    sc[f'Y{r}'] = f'=IF(W{r}="",0,IF({everyday(f"G{r}")},I{r},0)-IF({everyday(f"F{r}")},I{r},0))'
for k in range(CHN):
    r = CH0 + k
    cell(sc, f'L{r}', None, 'mmm d, yyyy', bg=P['input'], al=CENTER)
    cell(sc, f'M{r}', None, bg=P['input'])
    cell(sc, f'N{r}', None, MONEY, bg=P['input'], al=RIGHT)
    cell(sc, f'O{r}', None, f=font(9.5, color=P['muted']), bg=P['input'])
if not args.blank:
    cell(sc, f'L{CH0}', D_(2027, 1, 12), 'mmm d, yyyy', bg=P['input'], al=CENTER)
    cell(sc, f'M{CH0}', 'Electricity', bg=P['input'])
    cell(sc, f'N{CH0}', 97.30, MONEY, bg=P['input'], al=RIGHT)
    cell(sc, f'O{CH0}', 'Cold week', f=font(9.5, color=P['muted']), bg=P['input'])
dv_list(sc, f'={RCI}', f'M{CH0}:M{CH1}', 'Pick the item from Recurring.')
dv_date(sc, f'L{CH0}:L{CH1}')
for col in 'WXY':
    sc.column_dimensions[col].hidden = True
rng = f'B{SC0}:J{SC1}'
sc.conditional_formatting.add(rng, FormulaRule(formula=[f'$B{SC0}=""'], fill=fill(P['bg']), border=Border()))
sc.conditional_formatting.add(rng, FormulaRule(formula=[f'$J{SC0}="Skipped"'], font=font(10, italic=True, color=P['muted'])))
sc.conditional_formatting.add(rng, FormulaRule(formula=[f'$D{SC0}="Income"'], fill=fill(P['mint'])))
sc.conditional_formatting.add(rng, FormulaRule(formula=[f'$J{SC0}="✓ Done"'], font=font(10, color=P['muted'])))
sc.freeze_panes = f'C{SC0}'

# =============================================================================
# Tab: Money Log  (day-to-day)
# =============================================================================
lg = sheet('Money Log', P['sandInk'], [2, 13, 26, 13, 21, 12, 17, 17, 24], rows=LG1 + 4, cols=16)
title(lg, 'Money Log', 'One line each time you spend (or get extra money). Takes 10 seconds. Only date and amount are needed.')
banner(lg, 'B4:I4', f'=COUNT(B{LG0}:B{LG1})&" lines · this month: "&{CUR}&TEXT({flow("Expense", s=f"DATE({YR},{CURM},1)", e=f"EOMONTH(DATE({YR},{CURM},1),0)", sched=False)},"#,##0.00")&" spent"',
       P['sand'], P['sandInk'])
note(lg, 5, 'Type left blank = Expense. Account left blank = your everyday account. Bills and pay already come from Recurring: no need to log them.',
     'B', 'I', color=P['muted'], height=30, size=10)
header_row(lg, LG0 - 1, 2, ['Date', 'What', 'Type', 'Category', 'Amount', 'From account', 'To account', 'Note'])
lg[f'F{LG0 - 1}'] = f'="Amount ("&{CUR}&")"'
for k in range(LGN):
    r = LG0 + k
    x = LOG[k] if k < len(LOG) else (None,) * 7
    for col, v, fmt, al in [('B', x[0], 'mmm d, yyyy', CENTER), ('C', x[1], None, LEFT), ('D', x[2], None, CENTER),
                            ('E', x[3], None, LEFT), ('F', x[4], MONEY, RIGHT), ('G', x[5], None, LEFT),
                            ('H', x[6], None, LEFT), ('I', None, None, LEFT)]:
        cell(lg, f'{col}{r}', v, fmt, f=font(10), bg=P['input'], al=al)
    lg[f'N{r}'] = f'=IF(OR(B{r}="",F{r}=""),"",IF(D{r}="","Expense",D{r}))'
    lg[f'K{r}'] = f'=IF(N{r}="","",IF(G{r}<>"",G{r},IF(N{r}="Income","",{MAIN})))'
    lg[f'L{r}'] = f'=IF(N{r}="","",IF(H{r}<>"",H{r},IF(N{r}="Income",{MAIN},"")))'
    lg[f'M{r}'] = f'=IF(N{r}="",0,IF({everyday(f"L{r}")},F{r},0)-IF({everyday(f"K{r}")},F{r},0))'
for col in 'JKLMN':
    lg.column_dimensions[col].hidden = True
dv_date(lg, f'B{LG0}:B{LG1}')
dv_list(lg, '=Lists!$G$2:$G$6', f'D{LG0}:D{LG1}')
dv_list(lg, f'={ALLCATS}', f'E{LG0}:E{LG1}')
dv_list(lg, f'={ACCS}', f'G{LG0}:H{LG1}')
lg.conditional_formatting.add(f'B{LG0}:I{LG1}', FormulaRule(formula=[f'$D{LG0}="Income"'], font=font(10, color=P['mintInk'])))
lg.freeze_panes = f'C{LG0}'

# =============================================================================
# Hidden tab: Days  (everyday money, day by day)
# =============================================================================
dy = wb.create_sheet('Days')
dy['A1'] = 'Everyday money day by day. Please do not edit.'
dy['A2'], dy['B2'] = 'Start balance', f'=SUMIFS({ACCSTART},{ACCDAY},"Yes")'
for i, h in enumerate(['date', 'planned', 'logged', 'balance', 'spent', 'next 30 days', 'expected spending'], start=1):
    dy.cell(4, i, h)
for i in range(DYN):
    r = DY0 + i
    dy[f'A{r}'] = f'=IF({YS}+{i}>{YE},"",{YS}+{i})'
    dy[f'A{r}'].number_format = 'yyyy-mm-dd'
    dy[f'B{r}'] = f'=IF(A{r}="",0,SUMIFS({SC["N"]},{SC["D"]},A{r}))'
    dy[f'C{r}'] = f'=IF(A{r}="",0,SUMIFS({LG["N"]},{LG["D"]},A{r}))'
    prev = '$B$2' if i == 0 else f'IF(D{r - 1}="",$B$2,D{r - 1})'
    dy[f'G{r}'] = f'=IF(OR(A{r}="",A{r}<={T},A{r}<{ASOF}),0,{PLAN_DAY})'
    dy[f'D{r}'] = f'=IF(OR(A{r}="",A{r}<{ASOF}),"",{prev}+B{r}+C{r}-G{r})'
    dy[f'E{r}'] = f'=IF(A{r}="",0,SUMIFS({LG["A"]},{LG["D"]},A{r},{LG["T"]},"Expense"))'
    dy[f'F{r}'] = f'=IF(OR(D{r}="",A{r}<{T},A{r}>{T}+30),"",D{r})'
dy.sheet_state = 'hidden'

# =============================================================================
# Tab: Accounts
# =============================================================================
AC0 = 8


def exp_spend(acc, d):
    """Spending budgets expected from the everyday account between tomorrow and day d."""
    return f'IF({acc}={MAIN},{PLAN_DAY}*MAX(0,{d}-MAX({T},{ASOF}-1)),0)'


ac = sheet('Accounts', P['skyInk'], [2, 24, 13, 14, 14, 14, 15, 15, 15, 15] + [11] * 4, rows=40, cols=16)
title(ac, 'Accounts', 'Every account at a glance: today, the end of this month and the end of the year. Nothing to type here.')
banner(ac, 'B4:J4', f'="Everyday money today: "&{money_txt(bal_on(T))}&" · all accounts today: "&{money_txt(f"SUM(G{AC0}:G{AC0 + ACCN - 1})")}',
       P['sky'], P['skyInk'], size=12, height=30)
header_row(ac, AC0 - 1, 2, ['Account', 'Type', 'Start balance', 'In so far', 'Out so far', 'Today', 'Still planned this month',
                            'End of this month', 'End of the year'], height=34)
for k in range(ACCN):
    r = AC0 + k
    a = f'B{r}'
    cell(ac, a, f'=IF({SU}!$C${ACC0 + k}="","",{SU}!$C${ACC0 + k})', f=font(10.5, bold=True))
    cell(ac, f'C{r}', f'=IF(B{r}="","",{SU}!$D${ACC0 + k})', f=font(10, color=P['muted']), al=CENTER)
    cell(ac, f'D{r}', f'=IF(B{r}="","",N({SU}!$E${ACC0 + k}))', MONEY, al=RIGHT)
    cell(ac, f'E{r}', f'=IF(B{r}="","",{flow(to=a, s=ASOF, e=T)})', MONEY, f=font(10, color=P['mintInk']), al=RIGHT)
    cell(ac, f'F{r}', f'=IF(B{r}="","",{flow(frm=a, s=ASOF, e=T)})', MONEY, f=font(10, color=P['roseInk']), al=RIGHT)
    cell(ac, f'G{r}', f'=IF(B{r}="","",IF({T}<{ASOF},D{r},D{r}+E{r}-F{r}))', MONEY, f=font(11, bold=True), bg=P['sky'], al=RIGHT)
    eom = f'EOMONTH(DATE({YR},{CURM},1),0)'
    cell(ac, f'I{r}', f'=IF(B{r}="","",D{r}+{flow(to=a, s=ASOF, e=eom)}-{flow(frm=a, s=ASOF, e=eom)}-{exp_spend(a, eom)})', MONEY, al=RIGHT)
    cell(ac, f'H{r}', f'=IF(B{r}="","",I{r}-G{r})', MONEY, f=font(10, color=P['muted']), al=RIGHT)
    cell(ac, f'J{r}', f'=IF(B{r}="","",D{r}+{flow(to=a, s=ASOF, e=YE)}-{flow(frm=a, s=ASOF, e=YE)}-{exp_spend(a, YE)})', MONEY, al=RIGHT)
    ac.row_dimensions[r].height = 22
AT = AC0 + ACCN
cell(ac, f'B{AT}', 'Total', f=font(10.5, bold=True), bg=P['sky'])
for col in 'CDEFGHIJ':
    cell(ac, f'{col}{AT}', None if col == 'C' else f'=SUM({col}{AC0}:{col}{AT - 1})', MONEY, f=font(10.5, bold=True), bg=P['sky'], al=RIGHT)
ac.conditional_formatting.add(f'D{AC0}:J{AT}', FormulaRule(formula=[f'AND(ISNUMBER(D{AC0}),D{AC0}<0)'], font=font(10.5, bold=True, color=P['roseInk'])))
note(ac, AT + 1, 'End of month / year and the months to come include your spending budgets as expected spending from your everyday account.',
     'B', 'J', color=P['muted'], size=9.5)
MG0 = AT + 4
band(ac, MG0 - 2, 'Balance at the end of each month', P['soft'], P['softInk'], 'B', 'N', 12, 26)
header_row(ac, MG0 - 1, 2, ['Account'] + MTABS, height=24)
for col in 'DEFGHIJ':
    pass
for k in range(ACCN):
    r = MG0 + k
    a = f'B{r}'
    cell(ac, a, f'=B{AC0 + k}', f=font(10, bold=True))
    for m in range(12):
        me = f'EOMONTH(DATE({YR},{m + 1},1),0)'
        cell(ac, f'{L(3 + m)}{r}', f'=IF(OR(B{r}="",{me}<{ASOF}),"",D{AC0 + k}+{flow(to=a, s=ASOF, e=me)}-{flow(frm=a, s=ASOF, e=me)}-{exp_spend(a, me)})',
             MONEY0, f=font(9.5), al=RIGHT)
MGT = MG0 + ACCN
cell(ac, f'B{MGT}', 'All accounts', f=font(10, bold=True), bg=P['soft'])
for m in range(12):
    col = L(3 + m)
    cell(ac, f'{col}{MGT}', f'=IF(COUNT({col}{MG0}:{col}{MGT - 1})=0,"",SUM({col}{MG0}:{col}{MGT - 1}))', MONEY0, f=font(10, bold=True), bg=P['soft'], al=RIGHT)
ac.conditional_formatting.add(f'C{MG0}:N{MGT}', FormulaRule(formula=[f'AND(ISNUMBER(C{MG0}),C{MG0}<0)'], font=font(9.5, bold=True, color=P['roseInk'])))
ac.freeze_panes = f'C{AC0}'

# =============================================================================
# Tab: Calendar
# =============================================================================
ca = sheet('Calendar', P['skyInk'], [2] + [19] * 7 + [2, 26, 14], rows=44, cols=26)
ca['B1'] = '=TEXT($X$2,"mmmm yyyy")'
ca['B1'].font = Font(name=HEAD, size=24, bold=True, color=P['title'])
ca.row_dimensions[1].height = 40
ca['B2'] = 'Every planned line on its day, with your everyday money at the end of each day.'
ca['B2'].font = font(11, color=P['muted'], italic=True)
cell(ca, 'B3', 'Month (blank = this month)', f=font(10, bold=True), bg=P['bg'], border=False)
cell(ca, 'C3', None, f=font(11, bold=True, color=P['accent']), bg=P['input'], al=CENTER)
cell(ca, 'D3', None, bg=P['input'])
ca.merge_cells('C3:D3')
dv_list(ca, '=Lists!$I$2:$I$13', 'C3')
ca['X1'] = f'=IF(C3="",{CURM},MATCH(C3,Lists!$I$2:$I$13,0))'
ca['X2'] = f'=DATE({YR},X1,1)'
ca['X3'] = f'=X2-WEEKDAY(X2,IF({WK}="Sunday",1,2))+1'
ca['X4'], ca['X5'], ca['X6'] = f'={T}', f'=N({WARN})', f'=EOMONTH(X2,0)'
for c_ in ('X2', 'X3', 'X4', 'X6'):
    ca[c_].number_format = 'yyyy-mm-dd'
ca.column_dimensions['X'].hidden = True
low_m = f'MIN(INDEX({DAYBAL},MAX(1,$X$2-{YS}+1)):INDEX({DAYBAL},$X$6-{YS}+1))'
banner(ca, 'E3:H3', f'="In "&{money_txt(flow("Income", s="$X$2", e="$X$6", sched=True, log=False))}&" · out "&'
       f'{money_txt(flow(typ_expr=chr(34) + "<>Income" + chr(34), s="$X$2", e="$X$6", log=False) + "-" + flow("Transfer", s="$X$2", e="$X$6", log=False))}'
       f'&" planned · lowest everyday money "&IF(COUNT(INDEX({DAYBAL},MAX(1,$X$2-{YS}+1)):INDEX({DAYBAL},$X$6-{YS}+1))=0,"–",{money_txt(low_m)})',
       P['sky'], P['skyInk'], size=10.5, height=26)
for i in range(7):
    c = ca.cell(5, 2 + i, f'=TEXT($X$3+{i},"dddd")')
    c.fill, c.font, c.alignment, c.border = fill(P['skyH']), font(10, bold=True, color=P['skyInk']), CENTER, BOX
ca.row_dimensions[5].height = 24
SC_D, SC_I, SC_T, SC_A = SC['D'], SC['I'], SC['T'], SC['A']


def cal_item(d, n):
    pos = f'MATCH({d},{SC_D},0)+{n - 1}'
    sign = f'IF(INDEX({SC_T},{pos})="Income","+",IF(INDEX({SC_T},{pos})="Transfer","↔","−"))'
    return f'INDEX({SC_I},{pos})&"  "&{sign}&TEXT(INDEX({SC_A},{pos}),"#,##0")'


for w in range(6):
    r0 = 6 + 5 * w
    for i in range(7):
        col = L(2 + i)
        d = f'($X$3+{7 * w + i})'
        inm = f'MONTH({d})=$X$1'
        cnt = f'COUNTIF({SC_D},{d})'
        cell(ca, f'{col}{r0}', f'={d}', 'd', f=font(12, bold=True, color=P['brandInk']), al=Alignment(horizontal='left', vertical='center', indent=1))
        cell(ca, f'{col}{r0 + 1}', f'=IF(AND({inm},{cnt}>=1),{cal_item(d, 1)},"")', f=font(8.5), al=LEFT1)
        cell(ca, f'{col}{r0 + 2}', f'=IF(AND({inm},{cnt}>=2),{cal_item(d, 2)},"")', f=font(8.5), al=LEFT1)
        cell(ca, f'{col}{r0 + 3}', f'=IF(NOT({inm}),"",IF({cnt}=3,{cal_item(d, 3)},IF({cnt}>3,"+ "&({cnt}-2)&" more","")))', f=font(8.5), al=LEFT1)
        cell(ca, f'{col}{r0 + 4}', f'=IF(OR(NOT({inm}),{d}<{ASOF},YEAR({d})<>{YR}),"",INDEX({DAYBAL},{d}-{YS}+1))', '"💰 "#,##0;"💰 -"#,##0',
             f=font(9, bold=True, color=P['skyInk']), bg=P['sky'], al=Alignment(horizontal='right', vertical='center'))
    for rr, h in zip(range(r0, r0 + 5), [20, 15, 15, 15, 16]):
        ca.row_dimensions[rr].height = h
    blk = f'B{r0}:H{r0}'
    ca.conditional_formatting.add(blk, FormulaRule(formula=[f'B{r0}=$X$4'], fill=fill(P['sand']), font=font(12, bold=True, color=P['sandInk'])))
    ca.conditional_formatting.add(blk, FormulaRule(formula=[f'MONTH(B{r0})<>$X$1'], font=font(10, color=P['line']), fill=fill(P['bg'])))
    bl_ = f'B{r0 + 4}:H{r0 + 4}'
    ca.conditional_formatting.add(bl_, FormulaRule(formula=[f'AND(ISNUMBER(B{r0 + 4}),B{r0 + 4}<$X$5)'], fill=fill(P['rose']), font=font(9, bold=True, color=P['roseInk'])))
    ca.conditional_formatting.add(f'B{r0 + 1}:H{r0 + 3}', FormulaRule(formula=[f'MONTH(B${r0})<>$X$1'], fill=fill(P['bg'])))
    ca.conditional_formatting.add(bl_, FormulaRule(formula=[f'MONTH(B{r0})<>$X$1'], fill=fill(P['bg'])))
band(ca, 5, 'This month', P['soft'], P['softInk'], 'J', 'K', 12, 24)
side_rows = [('Money in (planned)', flow('Income', s='$X$2', e='$X$6', log=False), MONEY0),
             ('Bills & subscriptions', flow('Expense', s='$X$2', e='$X$6', log=False), MONEY0),
             ('Savings', flow('Savings', s='$X$2', e='$X$6', log=False), MONEY0),
             ('Debt payments', flow('Debt payment', s='$X$2', e='$X$6', log=False), MONEY0),
             ('Spent (Money Log)', flow('Expense', s='$X$2', e='$X$6', sched=False), MONEY0),
             ('Planned lines', f'COUNTIFS({SC_D},">="&$X$2,{SC_D},"<="&$X$6)', '0'),
             ('Lowest everyday money', f'IF(COUNT(INDEX({DAYBAL},MAX(1,$X$2-{YS}+1)):INDEX({DAYBAL},$X$6-{YS}+1))=0,"–",{low_m})', MONEY0),
             ('… on', f'IFERROR(INDEX(Days!$A${DY0}:$A${DY1},MAX(1,$X$2-{YS}+1)-1+MATCH({low_m},INDEX({DAYBAL},MAX(1,$X$2-{YS}+1)):INDEX({DAYBAL},$X$6-{YS}+1),0)),"–")', 'mmm d')]
for i, (lab, v, fmt) in enumerate(side_rows):
    r = 6 + i
    cell(ca, f'J{r}', lab, f=font(10))
    cell(ca, f'K{r}', f'={v}', fmt, f=font(10.5, bold=True), al=RIGHT)
    ca.row_dimensions[r].height = max(ca.row_dimensions[r].height or 15, 18)
ca.conditional_formatting.add('K12', FormulaRule(formula=['AND(ISNUMBER(K12),K12<$X$5)'], font=font(10.5, bold=True, color=P['roseInk'])))
ca.merge_cells('J15:K18')
cell(ca, 'J15', 'Pink day = your everyday money dips below the amount on Setup. Move a bill or a savings date to smooth it out.',
     f=font(9.5, color=P['muted']), al=TOPL, border=False)

# =============================================================================
# Tab: This Week
# =============================================================================
tw = sheet('This Week', P['skyInk'], [2, 26, 13, 13, 13, 16, 2, 11, 26, 12], rows=46, cols=26)
title(tw, 'This Week', 'Your week in one screen: what you can spend per category, and what is planned.')
cell(tw, 'B3', 'Any day of the week (blank = this week)', f=font(10, bold=True), bg=P['bg'], border=False)
cell(tw, 'C3', None, 'mmm d, yyyy', f=font(11, bold=True, color=P['accent']), bg=P['input'], al=CENTER)
dv_date(tw, 'C3')
tw['X1'] = f'=IF(ISNUMBER(C3),INT(C3),{T})'
tw['X2'] = f'=X1-WEEKDAY(X1,IF({WK}="Sunday",1,2))+1'
tw['X3'] = '=X2+6'
for c_ in ('X1', 'X2', 'X3'):
    tw[c_].number_format = 'yyyy-mm-dd'
tw.column_dimensions['X'].hidden = True
TW0 = 7
banner(tw, 'D3:J3', f'="Week of "&TEXT($X$2,"mmm d")&" – "&TEXT($X$3,"mmm d")&" · spent "&{money_txt(f"SUMIFS(D{TW0}:D{TW0 + CATN - 1},Y{TW0}:Y{TW0 + CATN - 1},\"Spending\")")}'
       f'&" of "&{money_txt(f"SUMIFS(C{TW0}:C{TW0 + CATN - 1},Y{TW0}:Y{TW0 + CATN - 1},\"Spending\")")}&" for the week"', P['sky'], P['skyInk'], size=11, height=28)
band(tw, 5, 'Budget this week', P['soft'], P['softInk'], 'B', 'F', 12, 26)
header_row(tw, TW0 - 1, 2, ['Category', 'This week', 'Spent', 'Left', ''], height=24)
for k in range(CATN):
    r = TW0 + k
    c_ = f'B{r}'
    cell(tw, c_, f'=IF({SU}!$C${CAT0 + k}="","",{SU}!$C${CAT0 + k})', f=font(10))
    tw[f'Y{r}'] = f'=IF(B{r}="","",{SU}!$D${CAT0 + k})'
    plan = flow('Expense', cat=c_, s='$X$2', e='$X$3', log=False)
    cell(tw, f'C{r}', f'=IF(B{r}="","",IF(Y{r}="Spending",N({SU}!$F${CAT0 + k})*12/52,{plan}))', MONEY0, al=RIGHT)
    cell(tw, f'D{r}', f'=IF(B{r}="","",{flow("Expense", cat=c_, s="$X$2", e="$X$3", actual=True)})', MONEY, al=RIGHT)
    cell(tw, f'E{r}', f'=IF(B{r}="","",C{r}-D{r})', MONEY, f=font(10, bold=True), al=RIGHT)
    cell(tw, f'F{r}', f'=IF(OR(B{r}="",N(C{r})=0),"",{bar(f"D{r}", f"C{r}", 8)})', f=font(9, color=P['brand']))
tw.column_dimensions['Y'].hidden = True
tw.conditional_formatting.add(f'E{TW0}:E{TW0 + CATN - 1}', FormulaRule(formula=[f'AND(ISNUMBER(E{TW0}),E{TW0}<0)'], font=font(10, bold=True, color=P['roseInk'])))
tw.conditional_formatting.add(f'B{TW0}:F{TW0 + CATN - 1}', FormulaRule(formula=[f'$B{TW0}=""'], fill=fill(P['bg']), border=Border()))
band(tw, 5, 'Planned this week', P['sand'], P['sandInk'], 'H', 'J', 12, 26)
header_row(tw, TW0 - 1, 8, ['Day', 'Item', 'Amount'], height=24)
tw['X4'] = f'=COUNTIF({SC_D},"<"&X2)+1'
tw['X5'] = f'=COUNTIFS({SC_D},">="&X2,{SC_D},"<="&X3)'
for i in range(14):
    r = TW0 + i
    pos = f'$X$4+{i}'
    cell(tw, f'H{r}', f'=IF({i}<$X$5,INDEX({SC_D},{pos}),"")', 'ddd d', f=font(10), al=CENTER)
    cell(tw, f'I{r}', f'=IF({i}<$X$5,{type_icon(f"INDEX({SC_T},{pos})")}&INDEX({SC_I},{pos}),"")', f=font(10), al=LEFT1)
    cell(tw, f'J{r}', f'=IF({i}<$X$5,INDEX({SC_A},{pos}),"")', MONEY0, f=font(10, bold=True), al=RIGHT)
cell(tw, f'H{TW0 + 14}', '=IF($X$5>14,"+ "&($X$5-14)&" more on the Schedule","")', f=font(9.5, italic=True, color=P['muted']), bg=P['bg'], border=False)
tw.merge_cells(f'H{TW0 + 14}:J{TW0 + 14}')
band(tw, TW0 + 16, 'Day by day', P['lav'], P['lavInk'], 'H', 'J', 12, 26)
header_row(tw, TW0 + 17, 8, ['Day', 'Spent', 'Everyday money'], height=24)
for i in range(7):
    r = TW0 + 18 + i
    d = f'($X$2+{i})'
    cell(tw, f'H{r}', f'={d}', 'ddd d', f=font(10, bold=True), al=CENTER)
    cell(tw, f'I{r}', f'=IF(YEAR({d})<>{YR},"",INDEX(Days!$E${DY0}:$E${DY1},{d}-{YS}+1))', MONEY, al=RIGHT)
    cell(tw, f'J{r}', f'=IF(OR(YEAR({d})<>{YR},{d}<{ASOF}),"",INDEX({DAYBAL},{d}-{YS}+1))', MONEY0, al=RIGHT)
tw.conditional_formatting.add(f'H{TW0 + 18}:J{TW0 + 24}', FormulaRule(formula=[f'$H{TW0 + 18}=$X$1'], fill=fill(P['sand'])))
bc = BarChart()
style_chart(bc, 'Spent each day')
bc.add_data(Reference(tw, min_col=9, min_row=TW0 + 18, max_row=TW0 + 24), titles_from_data=False)
bc.set_categories(Reference(tw, min_col=8, min_row=TW0 + 18, max_row=TW0 + 24))
bc.legend = None
color_series(bc.series[0], P['brand'])
bc.height, bc.width = 6.5, 12
tw.add_chart(bc, f'H{TW0 + 26}')

# =============================================================================
# Tabs: Jan ... Dec  (one dashboard per month)
# =============================================================================
MS = 18                     # rows 10-26 hold the "At a glance" charts; the tables start below them
MC0 = 11 + MS               # first category row on a month tab
MC1 = MC0 + CATN - 1
ML0, MLN = 24 + MS, 30      # planned list
M_ROWS = {k: v + MS for k, v in dict(carry=11, income=12, bills=13, subs=14, spending=15, savings=16, debt=17, left=18).items()}
# month-tab cells other tabs read
M_LEFT_SPEND, M_LEFTP, M_LEFTA = f'$E${M_ROWS["spending"]}', f'$C${M_ROWS["left"]}', f'$D${M_ROWS["left"]}'


def mrow(name):
    return M_ROWS[name]


# Hidden ChartData tab: small tables the charts read (charts in Excel skip hidden columns, so the
# helpers live on their own hidden tab instead).
cd = wb.create_sheet('ChartData')
CDW = 13                    # columns per month block


def cdc(m, j):
    """Column number on ChartData for month m, helper column j."""
    return 1 + m * CDW + j


TYPE_LABELS = ['Bills', 'Subscriptions', 'Spending', 'Savings', 'Debt payments', 'Left over']


def month_chart_data(m):
    t = q(MTABS[m])
    R = M_ROWS

    def C(j):
        return L(cdc(m, j))
    # 1) money by type (actual for a finished month, else the plan or more)
    cd[f'{C(0)}1'], cd[f'{C(1)}1'] = 'Type', 'Amount'
    for i, key in enumerate(['bills', 'subs', 'spending', 'savings', 'debt']):
        r_ = R[key]
        cd[f'{C(0)}{2 + i}'] = TYPE_LABELS[i]
        cd[f'{C(1)}{2 + i}'] = f'=IF({t}$Z$4=2,N({t}$D${r_}),MAX(N({t}$C${r_}),N({t}$D${r_})))'
    cd[f'{C(0)}7'] = TYPE_LABELS[5]
    cd[f'{C(1)}7'] = (f'=MAX(0,N({t}$C${R["carry"]})+MAX(N({t}$C${R["income"]}),N({t}$D${R["income"]}))'
                      f'-SUM({C(1)}2:{C(1)}6))')
    # 2) top 8 spending categories, budget vs spent
    keys = f'${C(2)}$2:${C(2)}${1 + CATN}'
    keys2 = f'${C(6)}$2:${C(6)}${1 + CATN}'
    G_, H_, I_ = (f'{t}${c}${MC0}:${c}${MC1}' for c in 'GHI')
    for k in range(CATN):
        r_ = MC0 + k
        cd[f'{C(2)}{2 + k}'] = (f'=IF(AND({t}$G${r_}<>"",{t}$Y${r_}="Spending"),'
                                f'MAX(N({t}$H${r_}),N({t}$I${r_}))+ROW()/1000000,-1)')
        cd[f'{C(6)}{2 + k}'] = f'=IF(AND({t}$G${r_}<>"",N({t}$I${r_})>0),N({t}$I${r_})+ROW()/1000000,-1)'
    cd[f'{C(3)}1'], cd[f'{C(4)}1'], cd[f'{C(5)}1'] = 'Category', 'Budget', 'Spent'
    for n in range(1, 9):
        r_ = 1 + n
        big = f'LARGE({keys},{n})'
        pos = f'MATCH({big},{keys},0)'
        cd[f'{C(3)}{r_}'] = f'=IF({big}<0.5,"",INDEX({G_},{pos}))'
        cd[f'{C(4)}{r_}'] = f'=IF({C(3)}{r_}="","",N(INDEX({H_},{pos})))'
        cd[f'{C(5)}{r_}'] = f'=IF({C(3)}{r_}="","",N(INDEX({I_},{pos})))'
    # 3) top 6 categories by what was spent + everything else
    cd[f'{C(7)}1'], cd[f'{C(8)}1'] = 'Category', 'Spent'
    for n in range(1, 7):
        r_ = 1 + n
        big = f'LARGE({keys2},{n})'
        cd[f'{C(7)}{r_}'] = f'=IF({big}<0,"",INDEX({G_},MATCH({big},{keys2},0)))'
        cd[f'{C(8)}{r_}'] = f'=IF({C(7)}{r_}="","",N(INDEX({I_},MATCH({big},{keys2},0))))'
    cd[f'{C(7)}8'] = 'Everything else'
    cd[f'{C(8)}8'] = f'=IF(SUM({C(8)}2:{C(8)}7)=0,"",MAX(0,SUM({I_})-SUM({C(8)}2:{C(8)}7)))'
    # 4) everyday money each day of the month (+ the low-money alert line)
    cd[f'{C(9)}1'], cd[f'{C(10)}1'], cd[f'{C(11)}1'] = 'Day', 'Everyday money', 'Low-money alert'
    for i in range(31):
        r_ = 2 + i
        cd[f'{C(9)}{r_}'] = f'=IF({t}$Z$2+{i}>{t}$Z$3,"",{i + 1})'
        cd[f'{C(10)}{r_}'] = '=' + bal_on(f'MIN({t}$Z$2+{i},{t}$Z$3)')
        cd[f'{C(11)}{r_}'] = f'=N({WARN})'


def tile_bar(part, whole, n=14):
    return f'IF(N({whole})<=0,REPT("▯",{n}),{bar(f"MAX(0,{part})", whole, n)})'


def build_month(m):
    name = MTABS[m]
    R = M_ROWS
    ws = sheet(name, CHART[m % len(CHART)], [2, 25, 13, 13, 13, 2, 24, 12, 12, 12, 16, 2], rows=90, cols=28)
    ws.sheet_view.zoomScale = 100
    ws['B1'] = f'="{MONTHS[m]} "&{YR}'
    ws['B1'].font = Font(name=HEAD, size=24, bold=True, color=P['title'])
    ws.row_dimensions[1].height = 40
    ws['B2'] = 'Your month at a glance: planned vs actual, budget by category, and every planned line.'
    ws['B2'].font = font(11, color=P['muted'], italic=True)
    ws['Z1'], ws['Z2'], ws['Z3'] = m + 1, f'=DATE({YR},{m + 1},1)', '=EOMONTH(Z2,0)'
    ws['Z4'] = f'=IF(Z3<{T},2,IF(Z2>{T},0,1))'                         # 0 coming, 1 now, 2 done
    ws['Z5'] = f'=IF(Z4=1,Z3-{T}+1,IF(Z4=0,Z3-Z2+1,0))'                 # days left
    ws['Z7'] = f'=COUNTIF({SC_D},"<"&Z2)+1'
    ws['Z8'] = f'=COUNTIFS({SC_D},">="&Z2,{SC_D},"<="&Z3)'
    for c_ in ('Z2', 'Z3'):
        ws[c_].number_format = 'yyyy-mm-dd'
    ws.column_dimensions['Z'].hidden = True
    s, e = '$Z$2', '$Z$3'
    inc, spend, left_r = R['income'], R['spending'], R['left']
    # ---- banner
    left = f'$E${spend}'
    banner(ws, 'B4:K4',
           f'=IF($Z$4=1,"Left to spend in {MONTHS[m]}: "&{money_txt(left)}&" · "&$Z$5&" days to go · about "&{money_txt(f"MAX(0,{left})/MAX(1,$Z$5)")}&" a day",'
           f'IF($Z$4=2,IF(D{left_r}>=0,"{MONTHS[m]} finished "&{money_txt(f"D{left_r}")}&" ahead 🌱","{MONTHS[m]} finished "&{money_txt(f"-D{left_r}")}&" over. That is OK: next month is a fresh start."),'
           f'"Coming up: "&{money_txt(f"C{inc}")}&" planned in · "&{money_txt(f"C{left_r}")}&" left over if it goes to plan"))',
           P['mint'], P['mintInk'], size=12, height=32)
    # ---- KPI tiles: label, big number, progress bar, small print
    owed = f'(C{R["bills"]}+C{R["subs"]}+C{R["debt"]})'
    still = f'(MAX(0,E{R["bills"]})+MAX(0,E{R["subs"]})+MAX(0,E{R["debt"]}))'
    tiles = [('B', 'C', '🛒  LEFT TO SPEND', f'={money_txt(left)}', tile_bar(left, f'C{spend}'),
              f'="of "&{money_txt(f"C{spend}")}&" spending budget"', P['mint'], P['mintInk']),
             ('D', 'E', '💰  MONEY IN', f'={money_txt(f"D{inc}")}', tile_bar(f'D{inc}', f'C{inc}', 11),
              f'="of "&{money_txt(f"C{inc}")}&" planned"', P['sky'], P['skyInk']),
             ('G', 'H', '🧾  STILL TO PAY', f'={money_txt(still)}', tile_bar(f'{owed}-{still}', owed),
              f'=IF({owed}=0,"bills, subscriptions and debt",TEXT(({owed}-{still})/{owed},"0%")&" of bills and debt paid")', P['sand'], P['sandInk']),
             ('I', 'K', '🌱  SAVED', f'={money_txt(f"D{R["savings"]}")}', tile_bar(f'D{R["savings"]}', f'C{R["savings"]}'),
              f'="of "&{money_txt(f"C{R["savings"]}")}&" planned"', P['lav'], P['lavInk'])]
    for c1, c2, lab, v, bar_, sub, bg, ink in tiles:
        for rr, val, f_, h in [(6, lab, font(9, bold=True, color=ink), 22),
                               (7, v, Font(name=HEAD, size=24, bold=True, color=ink), 38),
                               (8, '=' + bar_, font(10, color=ink), 17),
                               (9, sub, font(9, color=P['muted'], italic=True), 19)]:
            ws.merge_cells(f'{c1}{rr}:{c2}{rr}')
            cell(ws, f'{c1}{rr}', val, None, f=f_, bg=bg, al=CENTER, border=False)
            ws.row_dimensions[rr].height = h
    ws.conditional_formatting.add('B7', FormulaRule(formula=['LEFT(B7,1)="-"'], font=Font(name=HEAD, size=24, bold=True, color=P['roseInk'])))
    ws.row_dimensions[10].height = 10
    # ---- at a glance: three charts in a row
    band(ws, 11, '📊  At a glance', P['sky'], P['skyInk'], 'B', 'K', 12, 26)
    for r in range(12, 26):
        ws.row_dimensions[r].height = 15
    ws.row_dimensions[26].height = 12
    tw, th = 8.9, 7.1
    c0 = cdc(m, 0)
    d1 = DoughnutChart()
    style_chart(d1, f'Where {MONTHS[m]} goes')
    d1.add_data(Reference(cd, min_col=c0 + 1, min_row=2, max_row=7), titles_from_data=False)
    d1.set_categories(Reference(cd, min_col=c0, min_row=2, max_row=7))
    donut(d1)
    color_points(d1.series[0], [CHART[0], CHART[5], CHART[1], CHART[4], CHART[3], P['line']])
    d1.height, d1.width = th, tw
    place(ws, d1, 'B12', 0, 0.1)
    b1 = BarChart()
    b1.type = 'bar'
    style_chart(b1, 'Budget vs spent')
    b1.add_data(Reference(cd, min_col=c0 + 4, max_col=c0 + 5, min_row=1, max_row=7), titles_from_data=True)
    b1.set_categories(Reference(cd, min_col=c0 + 3, min_row=2, max_row=7))
    b1.x_axis.tickLblSkip = 1
    b1.y_axis.crosses = 'max'
    color_series(b1.series[0], P['ghost'])
    color_series(b1.series[1], P['brand'])
    b1.x_axis.scaling.orientation = 'maxMin'
    b1.y_axis.number_format = '#,##0'
    b1.gapWidth, b1.overlap = 60, -10
    b1.legend.position = 'b'
    b1.height, b1.width = th, tw
    place(ws, b1, 'B12', tw + 0.47, 0.1)
    l1 = LineChart()
    style_chart(l1, 'Everyday money, day by day')
    l1.add_data(Reference(cd, min_col=c0 + 10, max_col=c0 + 11, min_row=1, max_row=32), titles_from_data=True)
    l1.set_categories(Reference(cd, min_col=c0 + 9, min_row=2, max_row=32))
    line_look(l1.series[0], P['skyInk'], 2.5)
    line_look(l1.series[1], P['roseInk'], 1.25, dash='dash', smooth=False)
    l1.y_axis.number_format = '#,##0'
    l1.x_axis.tickLblSkip = 5
    l1.legend.position = 'b'
    l1.height, l1.width = th, tw
    place(ws, l1, 'B12', 2 * (tw + 0.47), 0.1)
    # ---- money summary
    T0 = R['carry'] - 2
    band(ws, T0, '💵  Money summary', P['soft'], P['softInk'], 'B', 'E', 12, 26)
    header_row(ws, T0 + 1, 2, ['', 'Planned', 'Actual', 'Still to go'], color=P['softH'], ink=P['softInk'], height=24)
    prev = f"N({q(MTABS[m - 1])}{M_LEFTA})" if m else '0'
    carry = f'=IF(AND({ROLL}="Yes",{m}>0,$Z$2<={T}),{prev},0)'
    kinds_sum = lambda col, kind: f'=SUMIFS(${col}${MC0}:${col}${MC1},$Y${MC0}:$Y${MC1},"{kind}")'
    srows = [(R['carry'], 'Carried in', carry, carry),
             (inc, '💰 Income', f'={flow("Income", s=s, e=e, log=False)}', f'={flow("Income", s=s, e=e, actual=True)}'),
             (R['bills'], '🧾 Bills', kinds_sum('H', 'Bills'), kinds_sum('I', 'Bills')),
             (R['subs'], '📺 Subscriptions', kinds_sum('H', 'Subscriptions'), kinds_sum('I', 'Subscriptions')),
             (spend, '🛒 Spending', kinds_sum('H', 'Spending'), kinds_sum('I', 'Spending')),
             (R['savings'], '🌱 Savings', f'={flow("Savings", s=s, e=e, log=False)}', f'={flow("Savings", s=s, e=e, actual=True)}'),
             (R['debt'], '💳 Debt payments', f'={flow("Debt payment", s=s, e=e, log=False)}', f'={flow("Debt payment", s=s, e=e, actual=True)}')]
    for r, lab, p_, a_ in srows:
        cell(ws, f'B{r}', lab, f=font(10.5, bold=r == inc))
        cell(ws, f'C{r}', p_, MONEY, al=RIGHT)
        cell(ws, f'D{r}', a_, MONEY, al=RIGHT)
        cell(ws, f'E{r}', None if r == R['carry'] else f'=C{r}-D{r}', MONEY, f=font(10.5, bold=True), al=RIGHT)
        ws.row_dimensions[r].height = 21
    cell(ws, f'B{left_r}', 'Left over', f=Font(name=HEAD, size=12, bold=True, color=P['mintInk']), bg=P['mint'])
    for col in 'CD':
        cell(ws, f'{col}{left_r}', f'={col}{R["carry"]}+{col}{inc}-SUM({col}{R["bills"]}:{col}{R["debt"]})', MONEY,
             f=font(11.5, bold=True, color=P['mintInk']), bg=P['mint'], al=RIGHT)
    cell(ws, f'E{left_r}', '', bg=P['mint'])
    ws.row_dimensions[left_r].height = 26
    for ref in (f'C{left_r}', f'D{left_r}'):
        ws.conditional_formatting.add(ref, FormulaRule(formula=[f'{ref}<0'], fill=fill(P['rose']), font=font(11.5, bold=True, color=P['roseInk'])))
    ws.conditional_formatting.add(f'E{R["bills"]}:E{R["debt"]}', FormulaRule(formula=[f'E{R["bills"]}<0'], font=font(10.5, bold=True, color=P['roseInk'])))
    ws.merge_cells(f'B{left_r + 1}:E{left_r + 2}')
    cell(ws, f'B{left_r + 1}', f'=IF(C{left_r}>0.5,"💡 "&{money_txt(f"C{left_r}")}&" of the planned money has no job yet. Add it to a savings goal or a debt?",'
         f'IF(C{left_r}<-0.5,"💗 The plan spends "&{money_txt(f"-C{left_r}")}&" more than comes in. Trim a budget or move a bill.","✓ Every dollar has a job."))',
         f=font(10, italic=True, color=P['muted']), bg=P['bg'], al=TOPL, border=False)
    # ---- budget by category
    band(ws, T0, '🗂️  Budget by category', P['lav'], P['lavInk'], 'G', 'K', 12, 26)
    header_row(ws, T0 + 1, 7, ['Category', 'Budget', 'Spent', 'Left', 'Used'], color=P['lavH'], ink=P['lavInk'], height=24)
    for k in range(CATN):
        r = MC0 + k
        c_ = f'G{r}'
        cell(ws, c_, f'=IF({SU}!$C${CAT0 + k}="","",{SU}!$C${CAT0 + k})', f=font(10), al=LEFT1)
        ws[f'Y{r}'] = f'=IF(G{r}="","",{SU}!$D${CAT0 + k})'
        plan = flow('Expense', cat=c_, s=s, e=e, log=False)
        cell(ws, f'H{r}', f'=IF(G{r}="","",IF(ISNUMBER({SU}!$F${CAT0 + k}),{SU}!$F${CAT0 + k},IF(Y{r}="Spending",0,{plan})))', MONEY0, al=RIGHT)
        cell(ws, f'I{r}', f'=IF(G{r}="","",{flow("Expense", cat=c_, s=s, e=e, actual=True)})', MONEY, al=RIGHT)
        cell(ws, f'J{r}', f'=IF(G{r}="","",H{r}-I{r})', MONEY, f=font(10, bold=True), al=RIGHT)
        cell(ws, f'K{r}', f'=IF(OR(G{r}="",N(H{r})=0),"",{bar(f"I{r}", f"H{r}", 8)})', f=font(9, color=P['brand']))
        if r > left_r + 2:
            ws.row_dimensions[r].height = 19
    ws.column_dimensions['Y'].hidden = True
    cell(ws, f'G{MC1 + 1}', 'Total', f=font(10.5, bold=True, color=P['lavInk']), bg=P['lavH'])
    for col in 'HIJ':
        cell(ws, f'{col}{MC1 + 1}', f'=SUM({col}{MC0}:{col}{MC1})', MONEY0, f=font(10.5, bold=True, color=P['lavInk']), bg=P['lavH'], al=RIGHT)
    cell(ws, f'K{MC1 + 1}', '', bg=P['lavH'])
    ws.conditional_formatting.add(f'J{MC0}:J{MC1}', FormulaRule(formula=[f'AND(ISNUMBER(J{MC0}),J{MC0}<0)'], font=font(10, bold=True, color=P['roseInk'])))
    ws.conditional_formatting.add(f'K{MC0}:K{MC1}', FormulaRule(formula=[f'AND(ISNUMBER(J{MC0}),J{MC0}<0)'], font=font(9, color=P['roseInk'])))
    ws.conditional_formatting.add(f'G{MC0}:K{MC1}', FormulaRule(formula=[f'$G{MC0}=""'], fill=fill(P['bg']), border=Border()))
    # ---- planned list
    band(ws, ML0 - 2, '📌  Planned this month', P['sand'], P['sandInk'], 'B', 'E', 12, 26)
    header_row(ws, ML0 - 1, 2, ['Day · item', 'Amount', 'Status', ''], color=P['sandH'], ink=P['sandInk'], height=22)
    ws.merge_cells(f'D{ML0 - 1}:E{ML0 - 1}')
    for i in range(MLN):
        r = ML0 + i
        pos = f'$Z$7+{i}'
        cell(ws, f'B{r}', f'=IF({i}<$Z$8,TEXT(INDEX({SC_D},{pos}),"ddd d")&"   "&{type_icon(f"INDEX({SC_T},{pos})")}&INDEX({SC_I},{pos}),"")', f=font(10), al=LEFT1)
        cell(ws, f'C{r}', f'=IF({i}<$Z$8,INDEX({SC_A},{pos}),"")', MONEY, f=font(10, bold=True), al=RIGHT)
        cell(ws, f'D{r}', f'=IF({i}<$Z$8,INDEX({SCR("J")},{pos}),"")', f=font(9.5, color=P['muted']), al=CENTER)
        cell(ws, f'E{r}', None)
        ws.merge_cells(f'D{r}:E{r}')
    ws.conditional_formatting.add(f'B{ML0}:E{ML0 + MLN - 1}', FormulaRule(formula=[f'$D{ML0}="✓ Done"'], fill=fill(P['mint'])))
    ws.conditional_formatting.add(f'B{ML0}:E{ML0 + MLN - 1}', FormulaRule(formula=[f'$B{ML0}=""'], fill=fill(P['bg']), border=Border()))
    ws.merge_cells(f'B{ML0 + MLN}:E{ML0 + MLN}')
    cell(ws, f'B{ML0 + MLN}', f'=IF($Z$8>{MLN},"+ "&($Z$8-{MLN})&" more on the Schedule tab","")', f=font(9.5, italic=True, color=P['muted']), bg=P['bg'], border=False)
    # ---- spent by category doughnut, under the category table
    dn = DoughnutChart()
    style_chart(dn, 'Spent by category')
    dn.add_data(Reference(cd, min_col=c0 + 8, min_row=2, max_row=8), titles_from_data=False)
    dn.set_categories(Reference(cd, min_col=c0 + 7, min_row=2, max_row=8))
    donut(dn)
    color_points(dn.series[0], CHART[:6] + [P['line']])
    dn.height, dn.width = 8.5, 14.6
    place(ws, dn, f'G{MC1 + 3}', 0, 0)
    ws.freeze_panes = 'A5'
    return ws


for m in range(12):
    month_chart_data(m)
    build_month(m)

# =============================================================================
# Tab: Savings Goals
# =============================================================================
sg = sheet('Savings Goals', P['mintInk'], [2, 22, 12, 12, 13, 13, 8, 14, 12, 13, 14, 20], rows=40, cols=16)
title(sg, 'Savings Goals', 'Name a goal here, then add a Savings line on Recurring (or the Money Log) with the goal as its category.')
banner(sg, 'B4:L4', f'=IF(COUNTA(B{SG0}:B{SG1})=0,"Add your first goal below. 🌱","Saved so far: "&{money_txt(f"SUM(F{SG0}:F{SG1})")}&" of "&{money_txt(f"SUM(C{SG0}:C{SG1})")}'
       f'&" · "&COUNTIF(L{SG0}:L{SG1},"🎉*")&" done · "&COUNTIF(L{SG0}:L{SG1},"🌿*")&" on track")', P['mint'], P['mintInk'], size=12, height=30)
header_row(sg, SG0 - 1, 2, ['Goal', 'Target', 'By (date)', 'Saved before the start', 'Saved so far', '%', '', 'Still to go',
                            'A month to get there', 'Planned by the date', 'How it looks'], height=36)
for k in range(SGN):
    r = SG0 + k
    g = GOALS[k] if k < len(GOALS) else (None,) * 4
    cell(sg, f'B{r}', g[0], f=font(10.5, bold=True), bg=P['input'])
    cell(sg, f'C{r}', g[1], MONEY0, bg=P['input'], al=RIGHT)
    cell(sg, f'D{r}', g[2], 'mmm yyyy', bg=P['input'], al=CENTER)
    cell(sg, f'E{r}', g[3], MONEY0, bg=P['input'], al=RIGHT)
    b = f'B{r}'
    cell(sg, f'F{r}', f'=IF(B{r}="","",N(E{r})+{flow("Savings", cat=b, s=ASOF, e=T, actual=True)})', MONEY0, f=font(10.5, bold=True, color=P['mintInk']), al=RIGHT)
    cell(sg, f'G{r}', f'=IF(OR(B{r}="",N(C{r})=0),"",MIN(1,F{r}/C{r}))', '0%', f=font(10.5, bold=True), al=CENTER)
    cell(sg, f'H{r}', f'=IF(G{r}="","",{bar(f"G{r}", "1", 8)})', f=font(9, color=P['mintInk']))
    cell(sg, f'I{r}', f'=IF(OR(B{r}="",N(C{r})=0),"",MAX(0,C{r}-F{r}))', MONEY0, al=RIGHT)
    mo = f'MAX(1,(YEAR(D{r})-YEAR({T}))*12+MONTH(D{r})-MONTH({T}))'
    cell(sg, f'J{r}', f'=IF(OR(I{r}="",NOT(ISNUMBER(D{r}))),"",IF(I{r}<=0,0,I{r}/{mo}))', MONEY0, al=RIGHT)
    planned = f'N(E{r})+{flow("Savings", cat=b, s=ASOF, e=f"D{r}", log=False)}+{flow("Savings", cat=b, s=ASOF, e=T, sched=False)}'
    cell(sg, f'K{r}', f'=IF(OR(B{r}="",NOT(ISNUMBER(D{r}))),"",{planned})', MONEY0, al=RIGHT)
    cell(sg, f'L{r}', f'=IF(OR(B{r}="",N(C{r})=0),"",IF(F{r}>=C{r},"🎉 Done!",IF(AND(ISNUMBER(K{r}),K{r}>=C{r}),"🌿 On track","💗 "&{money_txt(f"C{r}-N(K{r})")}&" short")))',
         f=font(10, bold=True), al=CENTER)
    sg.row_dimensions[r].height = 22
sg.conditional_formatting.add(f'B{SG0}:L{SG1}', FormulaRule(formula=[f'LEFT($L{SG0},2)="🎉"'], fill=fill(P['mint'])))
sbc = BarChart()
sbc.type = 'bar'
style_chart(sbc, 'How full is each goal')
sbc.add_data(Reference(sg, min_col=7, min_row=SG0, max_row=SG1), titles_from_data=False)
sbc.set_categories(Reference(sg, min_col=2, min_row=SG0, max_row=SG1))
sbc.legend = None
color_series(sbc.series[0], P['mintInk'])
sbc.x_axis.scaling.orientation = 'maxMin'
sbc.y_axis.scaling.min, sbc.y_axis.scaling.max = 0, 1
sbc.y_axis.number_format = '0%'
sbc.height, sbc.width = 8, 16
sg.add_chart(sbc, f'B{SG1 + 3}')

# =============================================================================
# Tab: Debt Payoff  (plan runs on hidden DebtCalc)
# =============================================================================
dp = sheet('Debt Payoff', P['roseInk'], [2, 20, 13, 10, 12, 9, 10, 9, 14, 10, 16, 15, 14], rows=60, cols=22)
title(dp, 'Debt Payoff', 'Type your debts. Pick a method. See when each one is gone and your debt-free date.')
TODAY_M = f'MAX(0,(YEAR({T})-YEAR({ASOF}))*12+MONTH({T})-MONTH({ASOF}))'
banner(dp, 'B4:M4', f'=IF(COUNT(C{D0}:C{D1})=0,"No debts here. 🌿 Lovely.","Debt-free by "&TEXT(D25,"mmmm yyyy")&" · "&D26&" months to go · "&{CUR}&TEXT(D27,"#,##0")&" interest on the way")',
       P['rose'], P['roseInk'], size=12, height=30)
for r, lab, val, fmt in [(6, 'Method', METHODS[0], None), (7, 'Extra toward debt each month', None if args.blank else 100, MONEY)]:
    cell(dp, f'B{r}', lab, f=font(11, bold=True))
    cell(dp, f'C{r}', None)
    dp.merge_cells(f'B{r}:C{r}')
    cell(dp, f'D{r}', val, fmt, f=font(11, bold=True, color=P['accent']), bg=P['input'], al=CENTER)
    for c_ in 'EF':
        cell(dp, f'{c_}{r}', None, bg=P['input'])
    dp.merge_cells(f'D{r}:F{r}')
    dp.row_dimensions[r].height = 24
dv_list(dp, '=Lists!$N$2:$N$4', 'D6', 'Snowball = quick wins first. Avalanche = least interest.')
dp['O6'] = '=IFERROR(MATCH(D6,Lists!$N$2:$N$4,0),1)'
dp.merge_cells('H6:M8')
cell(dp, 'H6', 'Each month pays the minimums plus your extra. When a debt is gone, its minimum rolls into the next one, '
     'so the snowball grows. Add each minimum as a Debt payment line on Recurring so it shows in your months.',
     f=font(9.5, color=P['muted'], italic=True), bg=P['bg'], al=TOPL, border=False)
header_row(dp, D0 - 1, 2, ['Debt', 'Balance on the start date', 'Interest (APR)', 'Minimum a month', 'Due day', 'My order (optional)',
                           'Order', 'Gone by', 'Months', 'With minimums only', 'Balance today (plan)', 'Paid so far'], height=36)
for k in range(DN):
    r = D0 + k
    d = DEBTS[k] if k < len(DEBTS) else (None,) * 5
    for col, v, fmt, al, f_ in [('B', d[0], None, LEFT, font(10.5, bold=True)), ('C', d[1], MONEY, RIGHT, None),
                                ('D', d[2], '0.00%', CENTER, None), ('E', d[3], MONEY, RIGHT, None),
                                ('F', d[4], '0', CENTER, None), ('G', None, '0', CENTER, None)]:
        cell(dp, f'{col}{r}', v, fmt, f=f_, bg=P['input'], al=al)
    has = f'AND(B{r}<>"",N(C{r})>0)'
    dp[f'P{r}'] = f'=IF({has},CHOOSE($O$6,N(C{r}),-N(D{r}),IF(ISNUMBER(G{r}),G{r},1000+ROW())),1E+12+ROW())'
    dp[f'Q{r}'] = f'=COUNTIF($P${D0}:$P${D1},"<"&P{r})+1'
    pm = f'INDEX(DebtCalc!$G$6:$P$6,Q{r})'
    cell(dp, f'H{r}', f'=IF({has},Q{r},"")', '0', f=font(11, bold=True, color=P['roseInk']), al=CENTER)
    cell(dp, f'I{r}', f'=IF({has},IF({pm}>300,"25+ years",EDATE({ASOF},{pm})),"")', 'mmm yyyy', f=font(10.5, bold=True), al=CENTER)
    cell(dp, f'J{r}', f'=IF({has},IF({pm}>300,"",{pm}),"")', '0', al=CENTER)
    nper = f'IF(N(D{r})=0,N(C{r})/E{r},NPER(D{r}/12,-E{r},C{r}))'
    dp[f'R{r}'] = f'=IF({has},IFERROR(ROUNDUP({nper},0),9999),"")'
    cell(dp, f'K{r}', f'=IF({has},IF(R{r}>=9999,"never at this payment",EDATE({ASOF},R{r})),"")', 'mmm yyyy', f=font(10, color=P['muted']), al=CENTER)
    dp[f'S{r}'] = f'=IF({has},IF(R{r}>=9999,0,MAX(0,R{r}*E{r}-C{r})),0)'
    cell(dp, f'L{r}', f'=IF({has},INDEX(DebtCalc!$G${DC0}:$P${DC1},MIN({TODAY_M},300)+1,Q{r}),"")', MONEY, al=RIGHT)
    cell(dp, f'M{r}', f'=IF(B{r}="","",{flow("Debt payment", cat=f"B{r}", s=ASOF, e=T, actual=True)})', MONEY, f=font(10, color=P['mintInk']), al=RIGHT)
    dp.row_dimensions[r].height = 21
for col in 'NOPQRS':
    dp.column_dimensions[col].hidden = True
dv_whole(dp, f'F{D0}:F{D1}', 1, 31, 'Type a day of the month from 1 to 31.')
cell(dp, f'B{D1 + 1}', 'Total', f=font(10.5, bold=True), bg=P['rose'])
for col in 'CDEFGHIJKLM':
    v = f'=SUM({col}{D0}:{col}{D1})' if col in 'CELM' else ''
    cell(dp, f'{col}{D1 + 1}', v, MONEY, f=font(10.5, bold=True), bg=P['rose'], al=RIGHT)
dp.conditional_formatting.add(f'B{D0}:M{D1}', FormulaRule(formula=[f'AND($B{D0}<>"",ISNUMBER($L{D0}),$L{D0}<=0)'], fill=fill(P['mint'])))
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

dc = wb.create_sheet('DebtCalc')
dc['A1'] = 'Month-by-month debt plan. Please do not edit. G-P balance, Q-Z minimum paid, AA-AJ extra paid, one column per payoff slot.'
dc['B2'], dc['C2'] = 'Monthly extra', "=N('Debt Payoff'!$D$7)"
dc['B3'], dc['C3'] = 'Paid each month', f'=SUMPRODUCT(({DR("B")}<>"")*({DR("C")}>0)*{DR("E")})+C2'
dc['B5'], dc['C5'] = 'Months to debt-free', f'=COUNTIF($D${DC0 + 1}:$D${DC1},">0.005")+1'
dc['B6'], dc['C6'] = 'Total interest', f'=SUM($E${DC0 + 1}:$E${DC1})'
for k in range(DN):
    b = L(7 + k)
    dc[f'{b}1'] = f'slot {k + 1}'
    dc[f'{b}2'] = f"=IFERROR(MATCH({k + 1},'Debt Payoff'!$Q${D0}:$Q${D1},0),0)"
    real = f'AND({b}2>0,INDEX({DR("B")},MAX(1,{b}2))<>"")'
    dc[f'{b}3'] = f'=IF({real},N(INDEX({DR("D")},{b}2))/12,0)'
    dc[f'{b}4'] = f'=IF({real},N(INDEX({DR("E")},{b}2)),0)'
    dc[f'{b}5'] = f'=IF({real},MAX(0,N(INDEX({DR("C")},{b}2))),0)'
    dc[f'{b}6'] = f'=IF({b}5<=0,0,COUNTIF({b}{DC0 + 1}:{b}{DC1},">0.005")+1)'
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
    dc[f'C{r}'] = f'=MAX(0,$C$3-SUM(Q{r}:Z{r}))'
    dc[f'D{r}'] = f'=SUM(G{r}:P{r})'
    dc[f'E{r}'] = f'=SUMPRODUCT(G{r - 1}:P{r - 1},$G$3:$P$3)'
dc.sheet_state = 'hidden'
lc = LineChart()
style_chart(lc, 'Your total debt, month by month')
lc.height, lc.width = 8, 17
lc.add_data(Reference(dc, min_col=4, min_row=DC0, max_row=DC0 + 96), titles_from_data=False)
lc.set_categories(Reference(dc, min_col=2, min_row=DC0, max_row=DC0 + 96))
lc.legend = None
color_series(lc.series[0], P['roseInk'])
lc.series[0].smooth = True
lc.x_axis.number_format = 'mmm yy'
lc.x_axis.tickLblSkip = 12
lc.y_axis.number_format = '#,##0'
dp.add_chart(lc, 'H24')

# =============================================================================
# Tab: Subscriptions
# =============================================================================
SB0, SBN = 8, 30
sb = sheet('Subscriptions', P['lavInk'], [2, 26, 11, 20, 11, 12, 12, 18, 13], rows=SB0 + SBN + 6, cols=14)
title(sb, 'Subscriptions', 'Every Recurring line whose category is a Subscriptions kind. Mark the ones to cancel and see what you save.')
banner(sb, 'B4:I4', f'=COUNT(Recurring!$S${RC0}:$S${RC1})&" subscriptions · "&{money_txt(f"SUM(F{SB0}:F{SB0 + SBN - 1})")}&" a month · "'
       f'&{money_txt(f"SUM(F{SB0}:F{SB0 + SBN - 1})*12")}&" a year"&IF(COUNTIF(I{SB0}:I{SB0 + SBN - 1},"Cancel")=0,"",'
       f'" · cancel the ones marked Cancel to save "&{money_txt(f"SUMIFS(F{SB0}:F{SB0 + SBN - 1},I{SB0}:I{SB0 + SBN - 1},\"Cancel\")*12")}&" a year")',
       P['lav'], P['lavInk'], size=11.5, height=30)
header_row(sb, SB0 - 1, 2, ['Subscription', 'Amount', 'How often', 'Next', 'A month', 'This year', 'Paid from', 'Keep it?'])
for k in range(SBN):
    r = SB0 + k
    row = f'SMALL(Recurring!$S${RC0}:$S${RC1},{k + 1})'

    def rcol(c, row=row):
        return f'IFERROR(INDEX(Recurring!${c}:${c},{row}),"")'
    cell(sb, f'B{r}', f'={rcol("B")}', f=font(10.5, bold=True))
    cell(sb, f'C{r}', f'={rcol("E")}', MONEY, al=RIGHT)
    cell(sb, f'D{r}', f'={rcol("F")}', f=font(10, color=P['muted']))
    cell(sb, f'E{r}', f'={rcol("N")}', SHORT, al=CENTER)
    cell(sb, f'F{r}', f'={rcol("M")}', MONEY, f=font(10.5, bold=True), al=RIGHT)
    cell(sb, f'G{r}', f'={rcol("L")}', MONEY0, al=RIGHT)
    cell(sb, f'H{r}', f'={rcol("P")}', f=font(10, color=P['muted']))
    cell(sb, f'I{r}', 'Keep' if (not args.blank and k < 6) else None, bg=P['input'], al=CENTER)
dv_list(sb, '"Keep,Cancel,Not sure"', f'I{SB0}:I{SB0 + SBN - 1}')
sb.conditional_formatting.add(f'B{SB0}:I{SB0 + SBN - 1}', FormulaRule(formula=[f'$I{SB0}="Cancel"'], fill=fill(P['rose']), font=font(10.5, color=P['roseInk'])))
sb.conditional_formatting.add(f'B{SB0}:H{SB0 + SBN - 1}', FormulaRule(formula=[f'$B{SB0}=""'], fill=fill(P['bg']), border=Border()))
note(sb, SB0 + SBN + 1, 'Tip: "Keep it?" stays next to the same line as long as you add new subscriptions at the bottom of Recurring.', 'B', 'I', color=P['muted'], size=9.5)

# =============================================================================
# Tab: Net Worth
# =============================================================================
nw = sheet('Net Worth', P['mintInk'], [2, 28, 12] + [10.5] * 12, rows=50, cols=18)
title(nw, 'Net Worth', 'What you own minus what you owe, month by month. Accounts and debts fill in by themselves.')
header_row(nw, 6, 2, ['Your accounts (month end)', ''] + MTABS, height=24)
NA0 = 7
for k in range(ACCN):
    r = NA0 + k
    cell(nw, f'B{r}', f'=Accounts!B{MG0 + k}', f=font(10))
    cell(nw, f'C{r}', '', bg=P['bg'], border=False)
    for m in range(12):
        cell(nw, f'{L(4 + m)}{r}', f'=IF(Accounts!{L(3 + m)}{MG0 + k}="","",Accounts!{L(3 + m)}{MG0 + k})', MONEY0, f=font(9.5), al=RIGHT)
OA0, OAN = NA0 + ACCN + 2, 5
header_row(nw, OA0 - 1, 2, ['Other things you own', 'Worth'] + [''] * 12, height=24)
for k in range(OAN):
    r = OA0 + k
    a_ = OTHER_ASSETS[k] if k < len(OTHER_ASSETS) else (None, None)
    cell(nw, f'B{r}', a_[0], f=font(10, bold=True), bg=P['input'])
    cell(nw, f'C{r}', a_[1], MONEY0, bg=P['input'], al=RIGHT)
    for m in range(12):
        cell(nw, f'{L(4 + m)}{r}', f'=IF(C{r}="","",C{r})', MONEY0, f=font(9.5, color=P['muted']), al=RIGHT)
OD0, ODN = OA0 + OAN + 2, 4
header_row(nw, OD0 - 1, 2, ['What you owe', 'Balance'] + [''] * 12, height=24)
cell(nw, f'B{OD0}', 'Debts on your Debt Payoff plan', f=font(10, bold=True))
cell(nw, f'C{OD0}', '', bg=P['bg'], border=False)
for m in range(12):
    mi = f'({m + 1}-MONTH({ASOF}))'
    cell(nw, f'{L(4 + m)}{OD0}', f'=IF({mi}<0,"",INDEX(DebtCalc!$D${DC0}:$D${DC1},MIN(300,{mi}+1)+1))', MONEY0, f=font(9.5), al=RIGHT)
for k in range(ODN):
    r = OD0 + 1 + k
    cell(nw, f'B{r}', None, f=font(10, bold=True), bg=P['input'])
    cell(nw, f'C{r}', None, MONEY0, bg=P['input'], al=RIGHT)
    for m in range(12):
        cell(nw, f'{L(4 + m)}{r}', f'=IF(C{r}="","",C{r})', MONEY0, f=font(9.5, color=P['muted']), al=RIGHT)
NR = OD0 + ODN + 2
cell(nw, f'B{NR}', 'Net worth', f=Font(name=HEAD, size=13, bold=True, color=P['mintInk']), bg=P['mint'])
cell(nw, f'C{NR}', '', bg=P['mint'])
cell(nw, f'B{NR + 1}', 'Change from last month', f=font(10, color=P['muted']))
for m in range(12):
    col = L(4 + m)
    own = f'SUM({col}{NA0}:{col}{NA0 + ACCN - 1})+SUM({col}{OA0}:{col}{OA0 + OAN - 1})'
    owe = f'SUM({col}{OD0}:{col}{OD0 + ODN})'
    cell(nw, f'{col}{NR}', f'=IF(COUNT({col}{NA0}:{col}{NA0 + ACCN - 1})=0,"",{own}-{owe})', MONEY0, f=font(11, bold=True, color=P['mintInk']), bg=P['mint'], al=RIGHT)
    pc_ = L(3 + m)
    cell(nw, f'{col}{NR + 1}', None if m == 0 else f'=IF(OR({col}{NR}="",{pc_}{NR}=""),"",{col}{NR}-{pc_}{NR})', MONEY0, f=font(9.5, color=P['muted']), al=RIGHT)
NW_NOW = f"INDEX('Net Worth'!$D${NR}:$O${NR},{CURM})"
banner(nw, 'B4:O4', f'=IF(ISNUMBER({NW_NOW}),"Net worth this month: "&{money_txt(NW_NOW)},"Add your accounts on Setup to see your net worth.")', P['mint'], P['mintInk'], size=12, height=30)
nw.conditional_formatting.add(f'D{NR}:O{NR}', FormulaRule(formula=[f'AND(ISNUMBER(D{NR}),D{NR}<0)'], font=font(11, bold=True, color=P['roseInk'])))
nlc = LineChart()
style_chart(nlc, 'Net worth, month by month')
nlc.add_data(Reference(nw, min_col=4, max_col=15, min_row=NR, max_row=NR), from_rows=True, titles_from_data=False)
nlc.set_categories(Reference(nw, min_col=4, max_col=15, min_row=6, max_row=6))
nlc.legend = None
color_series(nlc.series[0], P['mintInk'])
nlc.height, nlc.width = 7.5, 19
nw.add_chart(nlc, f'B{NR + 3}')
nw.freeze_panes = 'D7'

# =============================================================================
# Tab: Quarter
# =============================================================================
qt = sheet('Quarter', P['brand'], [2, 26, 13, 13, 13, 14, 15, 13, 14], rows=60, cols=26)
title(qt, 'Quarter', 'Three months side by side: actual for months gone, so far for this month.')
cell(qt, 'B3', 'Quarter (blank = this one)', f=font(10, bold=True), bg=P['bg'], border=False)
cell(qt, 'C3', None, f=font(11, bold=True, color=P['accent']), bg=P['input'], al=CENTER)
dv_list(qt, '=Lists!$R$2:$R$5', 'C3')
qt['X1'] = f'=IF(C3="",ROUNDUP({CURM}/3,0),MATCH(C3,Lists!$R$2:$R$5,0))'
QM = [f'(3*($X$1-1)+{j + 1})' for j in range(3)]
qt.column_dimensions['X'].hidden = True
header_row(qt, 6, 2, ['', '', '', '', 'Quarter', 'Planned', 'Still to go'], height=24)
for j in range(3):
    qt.cell(6, 3 + j, f'=INDEX(Lists!$I$2:$I$13,{QM[j]})')
qrows = [('💰 Income', 12 + MS), ('🧾 Bills', 13 + MS), ('📺 Subscriptions', 14 + MS), ('🛒 Spending', 15 + MS), ('🌱 Savings', 16 + MS), ('💳 Debt payments', 17 + MS)]
for i, (lab, mr) in enumerate(qrows):
    r = 7 + i
    cell(qt, f'B{r}', lab, f=font(10.5))
    for j in range(3):
        cell(qt, f'{L(3 + j)}{r}', f'={mref(QM[j], f"$D${mr}")}', MONEY0, al=RIGHT)
    cell(qt, f'F{r}', f'=SUM(C{r}:E{r})', MONEY0, f=font(10.5, bold=True), al=RIGHT)
    cell(qt, f'G{r}', '=' + '+'.join(mref(QM[j], f'$C${mr}') for j in range(3)), MONEY0, al=RIGHT)
    cell(qt, f'H{r}', f'=G{r}-F{r}', MONEY0, f=font(10, color=P['muted']), al=RIGHT)
cell(qt, 'B13', 'Money out', f=font(10.5, bold=True), bg=P['soft'])
cell(qt, 'B14', 'Left over', f=Font(name=HEAD, size=12, bold=True, color=P['mintInk']), bg=P['mint'])
for col in 'CDEFGH':
    cell(qt, f'{col}13', f'=SUM({col}8:{col}12)', MONEY0, f=font(10.5, bold=True), bg=P['soft'], al=RIGHT)
    cell(qt, f'{col}14', '' if col == 'H' else f'={col}7-{col}13', MONEY0, f=font(11, bold=True, color=P['mintInk']), bg=P['mint'], al=RIGHT)
qt.conditional_formatting.add('C14:G14', FormulaRule(formula=['AND(ISNUMBER(C14),C14<0)'], font=font(11, bold=True, color=P['roseInk'])))
banner(qt, 'D3:H3', f'="Q"&$X$1&" "&{YR}&" · in "&{money_txt("F7")}&" · out "&{money_txt("F13")}&" · left over "&{money_txt("F14")}', P['soft'], P['softInk'], size=11, height=26)
QC0 = 18
band(qt, QC0 - 2, 'Spent by category', P['lav'], P['lavInk'], 'B', 'H', 12, 26)
header_row(qt, QC0 - 1, 2, ['Category', '', '', '', 'Quarter', 'Budget', 'Left'], height=24)
for j in range(3):
    qt.cell(QC0 - 1, 3 + j, f'=C6')
    qt.cell(QC0 - 1, 3 + j).value = f'={L(3 + j)}6'
for k in range(CATN):
    r = QC0 + k
    cell(qt, f'B{r}', f'=IF({SU}!$C${CAT0 + k}="","",{SU}!$C${CAT0 + k})', f=font(10), al=LEFT1)
    for j in range(3):
        cell(qt, f'{L(3 + j)}{r}', f'=IF($B{r}="","",N({mref(QM[j], f"$I${MC0 + k}")}))', MONEY0, f=font(10), al=RIGHT)
    cell(qt, f'F{r}', f'=IF($B{r}="","",SUM(C{r}:E{r}))', MONEY0, f=font(10, bold=True), al=RIGHT)
    cell(qt, f'G{r}', f'=IF($B{r}="","",' + '+'.join(f'N({mref(QM[j], f"$H${MC0 + k}")})' for j in range(3)) + ')', MONEY0, al=RIGHT)
    cell(qt, f'H{r}', f'=IF($B{r}="","",G{r}-F{r})', MONEY0, f=font(10, bold=True), al=RIGHT)
qt.conditional_formatting.add(f'H{QC0}:H{QC0 + CATN - 1}', FormulaRule(formula=[f'AND(ISNUMBER(H{QC0}),H{QC0}<0)'], font=font(10, bold=True, color=P['roseInk'])))
qt.conditional_formatting.add(f'B{QC0}:H{QC0 + CATN - 1}', FormulaRule(formula=[f'$B{QC0}=""'], fill=fill(P['bg']), border=Border()))
qb = BarChart()
style_chart(qb, 'In vs out')
qb.add_data(Reference(qt, min_col=2, max_col=5, min_row=7, max_row=7), from_rows=True, titles_from_data=True)
qb.add_data(Reference(qt, min_col=2, max_col=5, min_row=13, max_row=13), from_rows=True, titles_from_data=True)
qb.set_categories(Reference(qt, min_col=3, max_col=5, min_row=6, max_row=6))
color_series(qb.series[0], P['mintInk'])
color_series(qb.series[1], CHART[1])
qb.height, qb.width = 7.5, 11
qt.add_chart(qb, 'J5')

# =============================================================================
# Tab: Year
# =============================================================================
yr = sheet('Year', P['brand'], [2, 13, 13, 12, 13, 12, 12, 13, 13, 13, 15, 10], rows=60, cols=16)
title(yr, 'Year', 'Your whole year: actual for months gone, the plan (or more, if you went over) for months to come.')
YR0 = 8
header_row(yr, YR0 - 1, 2, ['Month', 'Income', 'Bills', 'Subscriptions', 'Spending', 'Savings', 'Debt payments', 'Money out',
                            'Left over', 'Everyday money at month end', 'Status'], color=P['softH'], ink=P['softInk'], height=36)
for m in range(12):
    r = YR0 + m
    t_ = q(MTABS[m])
    cell(yr, f'B{r}', MONTHS[m], f=font(10.5, bold=True))
    for col, mr in zip('CDEFGH', [r_ + MS for r_ in (12, 13, 14, 15, 16, 17)]):
        cell(yr, f'{col}{r}', f'=IF({t_}$Z$4=2,{t_}$D${mr},MAX({t_}$C${mr},{t_}$D${mr}))', MONEY0, al=RIGHT)
    cell(yr, f'I{r}', f'=SUM(D{r}:H{r})', MONEY0, f=font(10.5, bold=True), al=RIGHT)
    cell(yr, f'J{r}', f'=C{r}-I{r}', MONEY0, f=font(10.5, bold=True, color=P['mintInk']), al=RIGHT)
    me = f'EOMONTH(DATE({YR},{m + 1},1),0)'
    cell(yr, f'K{r}', f'=IF({me}<{ASOF},"",INDEX({DAYBAL},{me}-{YS}+1))', MONEY0, al=RIGHT)
    cell(yr, f'L{r}', f'=CHOOSE({t_}$Z$4+1,"plan","now","done")', f=font(9.5, color=P['muted']), al=CENTER)
    yr.row_dimensions[r].height = 21
YT = YR0 + 12
cell(yr, f'B{YT}', 'Year', f=font(11, bold=True), bg=P['soft'])
for col in 'CDEFGHIJ':
    cell(yr, f'{col}{YT}', f'=SUM({col}{YR0}:{col}{YT - 1})', MONEY0, f=font(11, bold=True), bg=P['soft'], al=RIGHT)
cell(yr, f'K{YT}', '', bg=P['soft'])
cell(yr, f'L{YT}', '', bg=P['soft'])
yr.conditional_formatting.add(f'B{YR0}:L{YT - 1}', FormulaRule(formula=[f'$L{YR0}="now"'], fill=fill(P['sand']), font=font(10.5, bold=True, color=P['sandInk'])))
yr.conditional_formatting.add(f'J{YR0}:J{YT}', FormulaRule(formula=[f'J{YR0}<0'], font=font(10.5, bold=True, color=P['roseInk'])))
banner(yr, 'B4:L4', f'="In "&{YR}&": "&{money_txt(f"C{YT}")}&" in · "&{money_txt(f"I{YT}")}&" out · "&{money_txt(f"G{YT}")}&" saved · "&{money_txt(f"J{YT}")}&" left over"',
       P['soft'], P['softInk'], size=12, height=30)
yb = BarChart()
style_chart(yb, 'Money in vs money out')
yb.add_data(Reference(yr, min_col=3, min_row=YR0 - 1, max_row=YT - 1), titles_from_data=True)
yb.add_data(Reference(yr, min_col=9, min_row=YR0 - 1, max_row=YT - 1), titles_from_data=True)
yb.set_categories(Reference(yr, min_col=2, min_row=YR0, max_row=YT - 1))
color_series(yb.series[0], P['mintInk'])
color_series(yb.series[1], CHART[1])
yb.y_axis.number_format = '#,##0'
yb.gapWidth, yb.overlap = 60, -5
yb.legend.position = 'b'
yb.height, yb.width = 8, 13.3
place(yr, yb, f'B{YT + 2}', 0, 0)
yl = LineChart()
style_chart(yl, 'Everyday money, day by day')
yl.add_data(Reference(dy, min_col=4, min_row=DY0, max_row=DY1), titles_from_data=False)
yl.set_categories(Reference(dy, min_col=1, min_row=DY0, max_row=DY1))
yl.legend = None
color_series(yl.series[0], P['skyInk'])
yl.x_axis.number_format = 'mmm'
yl.x_axis.tickLblSkip = 31
yl.y_axis.number_format = '#,##0'
line_look(yl.series[0], P['skyInk'], 1.75, smooth=False)
yl.height, yl.width = 8, 13.3
place(yr, yl, f'B{YT + 19}', 0, 0)

# =============================================================================
# Tab: Year by Category
# =============================================================================
yc = sheet('Year by Category', P['brand'], [2, 26] + [9.5] * 12 + [11, 11, 11], rows=50, cols=20)
title(yc, 'Year by Category', 'What each category cost, month by month (actual). Darker = more.')
YC0 = 6
header_row(yc, YC0 - 1, 2, ['Category'] + MTABS + ['Total', 'A month', 'Budget'], height=24)
for k in range(CATN):
    r = YC0 + k
    cell(yc, f'B{r}', f'=IF({SU}!$C${CAT0 + k}="","",{SU}!$C${CAT0 + k})', f=font(10), al=LEFT1)
    for m in range(12):
        cell(yc, f'{L(3 + m)}{r}', f'=IF($B{r}="","",N({q(MTABS[m])}$I${MC0 + k}))', MONEY0, f=font(9.5), al=RIGHT)
    cell(yc, f'O{r}', f'=IF($B{r}="","",SUM(C{r}:N{r}))', MONEY0, f=font(10, bold=True), al=RIGHT)
    cell(yc, f'P{r}', f'=IF($B{r}="","",O{r}/12)', MONEY0, al=RIGHT)
    cell(yc, f'Q{r}', f'=IF($B{r}="","",' + '+'.join(f'N({q(t)}$H${MC0 + k})' for t in MTABS) + ')', MONEY0, f=font(10, color=P['muted']), al=RIGHT)
YCT = YC0 + CATN
cell(yc, f'B{YCT}', 'All spending', f=font(10.5, bold=True), bg=P['soft'])
for c in range(3, 18):
    col = L(c)
    cell(yc, f'{col}{YCT}', f'=SUM({col}{YC0}:{col}{YCT - 1})', MONEY0, f=font(10, bold=True), bg=P['soft'], al=RIGHT)
yc.conditional_formatting.add(f'C{YC0}:N{YCT - 1}', ColorScaleRule(start_type='num', start_value=0, start_color=P['card'],
                                                                  end_type='max', end_color=P['brand'] if args.theme == 'sage' else '4F7A63'))
YI0 = YCT + 3
header_row(yc, YI0 - 1, 2, ['Income'] + MTABS + ['Total', 'A month', ''], height=24)
for k in range(INCN):
    r = YI0 + k
    cb = f'$B{r}'
    cell(yc, f'B{r}', f'=IF({SU}!$C${INC0 + k}="","",{SU}!$C${INC0 + k})', f=font(10), al=LEFT1)
    for m in range(12):
        s_, e_ = f'DATE({YR},{m + 1},1)', f'EOMONTH(DATE({YR},{m + 1},1),0)'
        cell(yc, f'{L(3 + m)}{r}', f'=IF({cb}="","",{flow("Income", cat=cb, s=s_, e=e_, actual=True)})', MONEY0, f=font(9.5), al=RIGHT)
    cell(yc, f'O{r}', f'=IF({cb}="","",SUM(C{r}:N{r}))', MONEY0, f=font(10, bold=True), al=RIGHT)
    cell(yc, f'P{r}', f'=IF({cb}="","",O{r}/12)', MONEY0, al=RIGHT)
    cell(yc, f'Q{r}', '', bg=P['bg'], border=False)
yc.conditional_formatting.add(f'B{YC0}:Q{YI0 + INCN - 1}', FormulaRule(formula=[f'AND($B{YC0}="",ROW()<>{YCT},ROW()<>{YI0 - 1})'], fill=fill(P['bg']), border=Border()))
yc.freeze_panes = f'C{YC0}'

# =============================================================================
# Tab: 50-30-20
# =============================================================================
ls['I14'] = 'Whole year'
ft = sheet('50-30-20', P['lavInk'], [2, 24, 14, 13, 12, 14, 14, 30], rows=50, cols=40)
title(ft, '50-30-20', 'Needs, wants and savings as a share of your income, next to the split you aim for.')
for r, lab, val, dv in [(3, 'Month (blank = this month)', None, '=Lists!$I$2:$I$14'), (4, 'Your target split', SPLITS[0][0], '=Lists!$T$2:$T$5')]:
    cell(ft, f'B{r}', lab, f=font(10, bold=True), bg=P['bg'], border=False)
    cell(ft, f'C{r}', val, f=font(11, bold=True, color=P['accent']), bg=P['input'], al=CENTER)
    cell(ft, f'D{r}', None, bg=P['input'])
    ft.merge_cells(f'C{r}:D{r}')
    dv_list(ft, dv, f'C{r}')
ft['X1'] = f'=IF(C3="",{CURM},MATCH(C3,Lists!$I$2:$I$14,0))'
ft['X2'] = f'=IF(X1=13,{YS},DATE({YR},X1,1))'
ft['X3'] = f'=IF(X1=13,{YE},EOMONTH(X2,0))'
ft['X4'] = f'=IFERROR(MATCH(C4,Lists!$T$2:$T$5,0),1)'
ft['X5'] = f'={flow("Income", s="$X$2", e="$X$3", actual=True)}'
ft['X6'] = f'={flow("Income", s="$X$2", e="$X$3", log=False)}'
ft['X7'] = '=MAX(X5,X6)'
for c_ in ('X2', 'X3'):
    ft[c_].number_format = 'yyyy-mm-dd'
for k in range(CATN):  # hidden helper: each category, its group, and what it cost in the period
    r = 10 + k
    ft[f'Y{r}'] = f'={SU}!$C${CAT0 + k}&""'
    ft[f'Z{r}'] = f'={SU}!$E${CAT0 + k}&""'
    ft[f'AA{r}'] = f'=IF(Y{r}="",0,{flow("Expense", cat=f"Y{r}", s="$X$2", e="$X$3", actual=True)})'
for col in ['X', 'Y', 'Z', 'AA']:
    ft.column_dimensions[col].hidden = True
banner(ft, 'E3:H4', f'=IF(X1=13,"Whole year","{""}"&INDEX(Lists!$I$2:$I$13,X1))&" · income "&{money_txt("$X$7")}&IF($X$5>=$X$6,""," (planned)")',
       P['lav'], P['lavInk'], size=12, height=24)
header_row(ft, 7, 2, ['', 'Spent', '% of income', 'Target %', 'Target amount', 'Difference', 'How it looks'], height=28)
groups = [('🏠 Needs', f'SUMIFS($AA$10:$AA${9 + CATN},$Z$10:$Z${9 + CATN},"Needs")', 'U'),
          ('🎉 Wants', f'SUMIFS($AA$10:$AA${9 + CATN},$Z$10:$Z${9 + CATN},"Wants")', 'V'),
          ('🌱 Savings & debt', f'SUMIFS($AA$10:$AA${9 + CATN},$Z$10:$Z${9 + CATN},"Savings")+{flow("Savings", s="$X$2", e="$X$3", actual=True)}+{flow("Debt payment", s="$X$2", e="$X$3", actual=True)}', 'W')]
for i, (lab, v, lc_) in enumerate(groups):
    r = 8 + i
    cell(ft, f'B{r}', lab, f=font(11, bold=True))
    cell(ft, f'C{r}', f'={v}', MONEY0, f=font(11, bold=True), al=RIGHT)
    cell(ft, f'D{r}', f'=IF($X$7=0,"",C{r}/$X$7)', '0%', f=font(11, bold=True, color=P['brandInk']), al=CENTER)
    cell(ft, f'E{r}', f'=IF($X$4=4,N(I{r}),INDEX(Lists!${lc_}$2:${lc_}$5,$X$4))', '0%', al=CENTER)
    cell(ft, f'F{r}', f'=$X$7*E{r}', MONEY0, al=RIGHT)
    better = 'C{r}-F{r}' if i == 2 else 'F{r}-C{r}'
    cell(ft, f'G{r}', f'={better.format(r=r)}', MONEY0, f=font(10.5, bold=True), al=RIGHT)
    msg_ok = '"🌿 Right where you want it"' if i < 2 else '"🌱 Lovely, you are saving"'
    msg_bad = '"💗 "&' + money_txt(f'ABS(G{r})') + ('&" over your target"' if i < 2 else '&" under your target"')
    cell(ft, f'H{r}', f'=IF($X$7=0,"",IF(G{r}>=0,{msg_ok},{msg_bad}))', f=font(10), al=LEFT)
    cell(ft, f'I{r}', [.5, .3, .2][i], '0%', bg=P['input'], al=CENTER)
    ft.row_dimensions[r].height = 26
cell(ft, 'I7', 'My own %', f=font(9.5, bold=True, color=P['lavInk']), bg=P['lavH'], al=CENTER)
ft.column_dimensions['I'].width = 11
cell(ft, 'B11', 'Not budgeted yet', f=font(10, color=P['muted']))
cell(ft, 'C11', '=MAX(0,$X$7-SUM(C8:C10))', MONEY0, f=font(10, color=P['muted']), al=RIGHT)
cell(ft, 'D11', '=IF($X$7=0,"",C11/$X$7)', '0%', f=font(10, color=P['muted']), al=CENTER)
ft.conditional_formatting.add('G8:G10', FormulaRule(formula=['G8<0'], font=font(10.5, bold=True, color=P['roseInk'])))
note(ft, 13, 'Needs and wants come from the group you gave each category on Setup. Savings & debt = categories in the Savings group, '
     'plus every Savings and Debt payment line. "My own %" is used when you pick My own split.', 'B', 'H', color=P['muted'], height=44, size=9.5)
fd = DoughnutChart()
style_chart(fd, 'Your split')
fd.add_data(Reference(ft, min_col=3, min_row=8, max_row=11), titles_from_data=False)
fd.set_categories(Reference(ft, min_col=2, min_row=8, max_row=11))
fd.holeSize = 55
color_points(fd.series[0], [CHART[0], CHART[1], CHART[2], P['line']])
fd.height, fd.width = 8, 12
ft.add_chart(fd, 'B15')

# =============================================================================
# Tab: Dashboard (home)
# =============================================================================
db = sheet('Dashboard', P['brand'], [2, 30, 17, 3, 30, 17, 3] + [9] * 7, rows=60, cols=18)
db.sheet_view.zoomScale = 100
title(db, 'Dashboard', '')
db['B2'] = f'=TEXT({T},"dddd, mmmm d, yyyy")'
for rr, v, f_, h in [(4, '="LEFT TO SPEND IN "&UPPER(INDEX(Lists!$I$2:$I$13,' + CURM + '))', font(10, bold=True, color=P['muted']), 20),
                     (5, f'={money_txt(mref(CURM, M_LEFT_SPEND))}', Font(name=HEAD, size=40, bold=True, color=P['brandInk']), 62),
                     (6, f'="of your "&{money_txt(mref(CURM, f"$C${M_ROWS['spending']}"))}&" spending budget · "&{mref(CURM, "$Z$5")}&" days to go"', font(10, italic=True, color=P['muted']), 22)]:
    db.merge_cells(f'B{rr}:F{rr}')
    f_.color = P['mintInk'] if rr != 6 else P['muted']
    cell(db, f'B{rr}', v, None, f=f_, bg=P['mint'], al=CENTER, border=False)
    db.row_dimensions[rr].height = h
db.merge_cells('B7:F7')
cell(db, 'B7', '=' + tile_bar(mref(CURM, M_LEFT_SPEND), mref(CURM, f"$C${M_ROWS['spending']}"), 28), None,
     f=font(13, color=P['mintInk']), bg=P['mint'], al=Alignment(horizontal='center', vertical='top'), border=False)
db.row_dimensions[7].height = 26
db.conditional_formatting.add('B5', FormulaRule(formula=['LEFT(B5,1)="-"'], font=Font(name=HEAD, size=40, bold=True, color=P['roseInk'])))
low30 = f'MIN(Days!$F${DY0}:$F${DY1})'
GSUM_C = f"SUM('Savings Goals'!$C${SG0}:$C${SG1})"
GSUM_F = f"SUM('Savings Goals'!$F${SG0}:$F${SG1})"
out7 = '+'.join(flow(t_, s=f'{T}+1', e=f'{T}+7', log=False) for t_ in ('Expense', 'Savings', 'Debt payment'))
cards = [
    (8, 'B', 'Everyday money now', f'={money_txt(bal_on(T))}', P['sky'], P['skyInk']),
    (9, 'B', 'Lowest in the next 30 days', f'=IF(COUNT(Days!$F${DY0}:$F${DY1})=0,"–",{money_txt(low30)}&" · "&TEXT(INDEX(Days!$A${DY0}:$A${DY1},MATCH({low30},Days!$F${DY0}:$F${DY1},0)),"mmm d"))', P['sky'], P['skyInk']),
    (10, 'B', 'Going out in the next 7 days', f'={money_txt(out7)}', P['sand'], P['sandInk']),
    (11, 'B', 'Money in this month', f'={money_txt(mref(CURM, f"$D${M_ROWS['income']}"))}&" of "&{money_txt(mref(CURM, f"$C${M_ROWS['income']}"))}', P['mint'], P['mintInk']),
    (8, 'E', 'Net worth', f'=IF(ISNUMBER({NW_NOW}),{money_txt(NW_NOW)},"–")', P['mint'], P['mintInk']),
    (9, 'E', 'Debt-free date', f'=IF(COUNT({DR("C")})=0,"No debt 🎉",TEXT({DEBTFREE},"mmmm yyyy"))', P['rose'], P['roseInk']),
    (10, 'E', 'Saved toward your goals', '=IF(' + GSUM_C + '=0,"–",TEXT(' + GSUM_F + '/' + GSUM_C + ',"0%")&" · "&' + money_txt(GSUM_F) + ')', P['lav'], P['lavInk']),
    (11, 'E', 'Subscriptions a month', f"={money_txt(f'SUM(Subscriptions!$F${SB0}:$F${SB0 + SBN - 1})')}", P['lav'], P['lavInk']),
]
for r, c1, lab, v, bg, ink in cards:
    r += 1
    c2 = L(ord(c1) - 64 + 1)
    cell(db, f'{c1}{r}', lab, f=font(10.5, bold=True))
    cell(db, f'{c2}{r}', v, f=font(12, bold=True, color=ink), bg=bg, al=CENTER)
    db.row_dimensions[r].height = 30
db.conditional_formatting.add('C9', FormulaRule(formula=[f'N({bal_on(T)})<N({WARN})'], fill=fill(P['rose'])))
band(db, 14, '⏭  Coming up', P['sand'], P['sandInk'], 'B', 'C', 12, 26)
db['Z1'] = f'=COUNTIF({SC_D},"<"&{T})+1'
db.column_dimensions['Z'].hidden = True
for i in range(10):
    r = 15 + i
    pos = f'$Z$1+{i}'
    cell(db, f'B{r}', f'=IFERROR(IF(INDEX({SC_D},{pos})="","",TEXT(INDEX({SC_D},{pos}),"ddd d")&"  "&{type_icon(f"INDEX({SC_T},{pos})")}&INDEX({SC_I},{pos})),"")', f=font(10), al=LEFT1)
    cell(db, f'C{r}', f'=IFERROR(IF(INDEX({SC_D},{pos})="","",INDEX({SC_A},{pos})),"")', MONEY0, f=font(10.5, bold=True), al=RIGHT)
    db.row_dimensions[r].height = 19
band(db, 14, '📅  This month so far', P['soft'], P['softInk'], 'E', 'F', 12, 26)
CR_, IRC_, IRD_ = f'$C${M_ROWS["carry"]}', f'$C${M_ROWS["income"]}', f'$D${M_ROWS["income"]}'
for i, (lab, mr) in enumerate([('💰 Income', 12), ('🧾 Bills', 13), ('📺 Subscriptions', 14), ('🛒 Spending', 15),
                               ('🌱 Savings', 16), ('💳 Debt payments', 17), ('Left at month end', 18)]):
    r = 15 + i
    mr += MS
    last = mr == M_ROWS['left']
    cell(db, f'E{r}', lab, f=font(10.5, bold=last), bg=P['mint'] if last else P['card'])
    v_ = (f'={money_txt(mref(CURM, f"$D${mr}"))}&" / "&{money_txt(mref(CURM, f"$C${mr}"))}' if not last else
          '="about "&' + money_txt(f'{mref(CURM, CR_)}+MAX({mref(CURM, IRC_)},{mref(CURM, IRD_)})-'
                                   + '-'.join(f'MAX({mref(CURM, f"$C${x + MS}")},{mref(CURM, f"$D${x + MS}")})' for x in range(13, 18))))
    cell(db, f'F{r}', v_, f=font(10.5, bold=last, color=P['mintInk'] if last else P['ink']),
         bg=P['mint'] if last else P['card'], al=RIGHT)
db.merge_cells('E22:F23')
cell(db, 'E22', 'actual / planned · left at month end = if the rest goes to plan', f=font(9, italic=True, color=P['muted']), bg=P['bg'], al=TOPL, border=False)
band(db, 26, '🌱  Savings goals', P['mint'], P['mintInk'], 'B', 'F', 12, 26)
for i in range(4):
    r = 27 + i
    g = f"'Savings Goals'!"
    cell(db, f'B{r}', f'=IF({g}$B${SG0 + i}="","",{g}$B${SG0 + i})', f=font(10.5, bold=True))
    db.merge_cells(f'C{r}:E{r}')
    cell(db, f'C{r}', f'=IF(B{r}="","",{g}$H${SG0 + i}&"  "&TEXT(N({g}$G${SG0 + i}),"0%"))', f=font(11, color=P['mintInk']))
    cell(db, f'F{r}', f'=IF(B{r}="","",{money_txt(f"N({g}$F${SG0 + i})")}&" of "&{money_txt(f"N({g}$C${SG0 + i})")})', f=font(10), al=RIGHT)
    db.row_dimensions[r].height = 22
note(db, 32, 'Daily habit: add what you spend to the Money Log. Everything else (bills, pay, savings) fills in from Recurring.',
     'B', 'F', color=P['muted'], italic=True, height=30, size=10)

# ---- chart data for the Dashboard and Year (hidden ChartData tab)
DBC = 12 * CDW + 2


def DC(j):
    return L(DBC + j)


cd[f'{DC(0)}1'], cd[f'{DC(1)}1'], cd[f'{DC(2)}1'] = 'Month', 'Money in', 'Money out'
for m in range(12):
    cd[f'{DC(0)}{2 + m}'] = MTABS[m]
    cd[f'{DC(1)}{2 + m}'] = f'=N(Year!$C${YR0 + m})'
    cd[f'{DC(2)}{2 + m}'] = f'=N(Year!$I${YR0 + m})'
cd[f'{DC(3)}1'], cd[f'{DC(4)}1'], cd[f'{DC(5)}1'] = 'Day', 'Everyday money', 'Low-money alert'
for i in range(60):
    cd[f'{DC(3)}{2 + i}'] = f'={T}+{i}'
    cd[f'{DC(3)}{2 + i}'].number_format = 'mmm d'
    cd[f'{DC(4)}{2 + i}'] = '=' + bal_on(f'{T}+{i}')
    cd[f'{DC(5)}{2 + i}'] = f'=N({WARN})'
cd[f'{DC(6)}1'], cd[f'{DC(7)}1'] = 'Type', 'This month'
for i in range(6):
    cd[f'{DC(6)}{2 + i}'] = TYPE_LABELS[i]
    cd[f'{DC(7)}{2 + i}'] = f'=CHOOSE({CURM},' + ','.join(f'{L(cdc(m, 1))}{2 + i}' for m in range(12)) + ')'
YKEYS = f'${DC(8)}$2:${DC(8)}${1 + CATN}'
for k in range(CATN):
    cd[f'{DC(8)}{2 + k}'] = f"=IF(N('Year by Category'!$O${YC0 + k})>0,'Year by Category'!$O${YC0 + k}+ROW()/1000000,-1)"
cd[f'{DC(9)}1'], cd[f'{DC(10)}1'] = 'Category', 'Spent this year'
for n in range(1, 7):
    big = f'LARGE({YKEYS},{n})'
    cd[f'{DC(9)}{1 + n}'] = f"=IF({big}<0,\"\",INDEX('Year by Category'!$B${YC0}:$B${YC0 + CATN - 1},MATCH({big},{YKEYS},0)))"
    cd[f'{DC(10)}{1 + n}'] = f"=IF({DC(9)}{1 + n}=\"\",\"\",N(INDEX('Year by Category'!$O${YC0}:$O${YC0 + CATN - 1},MATCH({big},{YKEYS},0))))"
cd[f'{DC(9)}8'] = 'Everything else'
cd[f'{DC(10)}8'] = f"=IF(SUM({DC(10)}2:{DC(10)}7)=0,\"\",MAX(0,'Year by Category'!$O${YCT}-SUM({DC(10)}2:{DC(10)}7)))"
cd[f'{DC(11)}1'], cd[f'{DC(12)}1'], cd[f'{DC(13)}1'] = 'Goal', 'Target', 'Saved so far'
for i in range(6):
    g = f"'Savings Goals'!"
    cd[f'{DC(11)}{2 + i}'] = f'={g}$B${SG0 + i}&""'
    cd[f'{DC(12)}{2 + i}'] = f'=IF({DC(11)}{2 + i}="","",N({g}$C${SG0 + i}))'
    cd[f'{DC(13)}{2 + i}'] = f'=IF({DC(11)}{2 + i}="","",N({g}$F${SG0 + i}))'


cd[f'{DC(14)}1'], cd[f'{DC(15)}1'] = 'Date', 'Everyday money'
for i in range(366):
    cd[f'{DC(14)}{2 + i}'] = f'=MIN({YS}+{i},{YE})'
    cd[f'{DC(14)}{2 + i}'].number_format = 'mmm'
    cd[f'{DC(15)}{2 + i}'] = '=' + bal_on(f'MIN({YS}+{i},{YE})')
yl.series[0].val.numRef.f = f"'ChartData'!${DC(15)}$2:${DC(15)}$367"
yl.series[0].cat.numRef.f = f"'ChartData'!${DC(14)}$2:${DC(14)}$367"
yb.set_categories(Reference(cd, min_col=DBC, min_row=2, max_row=13))


def chart_in_out(title_text, w, h):
    ch = BarChart()
    style_chart(ch, title_text)
    ch.add_data(Reference(cd, min_col=DBC + 1, max_col=DBC + 2, min_row=1, max_row=13), titles_from_data=True)
    ch.set_categories(Reference(cd, min_col=DBC, min_row=2, max_row=13))
    color_series(ch.series[0], P['brand'])
    color_series(ch.series[1], CHART[1])
    ch.y_axis.number_format = '#,##0'
    ch.gapWidth, ch.overlap = 60, -5
    ch.legend.position = 'b'
    ch.height, ch.width = h, w
    return ch


def chart_year_cats(title_text, w, h):
    ch = DoughnutChart()
    style_chart(ch, title_text)
    ch.add_data(Reference(cd, min_col=DBC + 10, min_row=2, max_row=8), titles_from_data=False)
    ch.set_categories(Reference(cd, min_col=DBC + 9, min_row=2, max_row=8))
    donut(ch)
    color_points(ch.series[0], CHART[:6] + [P['line']])
    ch.height, ch.width = h, w
    return ch


# ---- right-hand chart panel
PW, PH = 12.4, 6.95
ch1 = chart_in_out('Money in vs out, month by month', PW, PH)
place(db, ch1, 'H4', 0.15, 0)
ch2 = LineChart()
style_chart(ch2, 'Everyday money, the next 60 days')
ch2.add_data(Reference(cd, min_col=DBC + 4, max_col=DBC + 5, min_row=1, max_row=61), titles_from_data=True)
ch2.set_categories(Reference(cd, min_col=DBC + 3, min_row=2, max_row=61))
line_look(ch2.series[0], P['skyInk'], 2.5)
line_look(ch2.series[1], P['roseInk'], 1.25, dash='dash', smooth=False)
ch2.x_axis.number_format = 'mmm d'
ch2.x_axis.tickLblSkip = 10
ch2.y_axis.number_format = '#,##0'
ch2.legend.position = 'b'
ch2.height, ch2.width = PH, PW
place(db, ch2, 'H4', 0.15, PH + 0.35)
ch3 = DoughnutChart()
style_chart(ch3, 'This month: where the money goes')
ch3.add_data(Reference(cd, min_col=DBC + 7, min_row=2, max_row=7), titles_from_data=False)
ch3.set_categories(Reference(cd, min_col=DBC + 6, min_row=2, max_row=7))
donut(ch3)
color_points(ch3.series[0], [CHART[0], CHART[5], CHART[1], CHART[4], CHART[3], P['line']])
ch3.height, ch3.width = PH, PW
place(db, ch3, 'H4', 0.15, 2 * (PH + 0.35))
# ---- Year tab: two more charts beside the first two
ys = BarChart()
ys.grouping, ys.overlap = 'stacked', 100
style_chart(ys, 'Where the money went, month by month')
ys.add_data(Reference(yr, min_col=4, max_col=8, min_row=YR0 - 1, max_row=YT - 1), titles_from_data=True)
ys.set_categories(Reference(cd, min_col=DBC, min_row=2, max_row=13))
for i, c_ in enumerate([CHART[0], CHART[5], CHART[1], CHART[4], CHART[3]]):
    color_series(ys.series[i], c_)
ys.y_axis.number_format = '#,##0'
ys.gapWidth = 50
ys.legend.position = 'b'
ys.height, ys.width = 8, 13.3
place(yr, ys, f'B{YT + 2}', 13.8, 0)
place(yr, chart_year_cats('Your year by category', 13.3, 8), f'B{YT + 19}', 13.8, 0)
# ---- bottom row: the year at a glance
band(db, 34, '📊  Your year at a glance', P['sky'], P['skyInk'], 'B', 'N', 12, 26)
BW, BH = 10.35, 7.4
place(db, chart_year_cats('Spending by category, this year', BW, BH), 'B35', 0, 0.2)
gb = BarChart()
style_chart(gb, 'Savings goals: saved vs target')
gb.add_data(Reference(cd, min_col=DBC + 12, max_col=DBC + 13, min_row=1, max_row=7), titles_from_data=True)
gb.set_categories(Reference(cd, min_col=DBC + 11, min_row=2, max_row=7))
color_series(gb.series[0], P['ghost'])
color_series(gb.series[1], P['mintInk'])
gb.y_axis.number_format = '#,##0'
gb.gapWidth, gb.overlap = 60, -5
gb.legend.position = 'b'
gb.height, gb.width = BH, BW
place(db, gb, 'B35', BW + 0.45, 0.2)
nb = LineChart()
style_chart(nb, 'Net worth, month by month')
nb.add_data(Reference(nw, min_col=4, max_col=15, min_row=NR, max_row=NR), from_rows=True, titles_from_data=False)
nb.set_categories(Reference(nw, min_col=4, max_col=15, min_row=6, max_row=6))
line_look(nb.series[0], P['mintInk'], 2.5)
nb.legend = None
nb.y_axis.number_format = '#,##0'
nb.height, nb.width = BH, BW
place(db, nb, 'B35', 2 * (BW + 0.45), 0.2)

# =============================================================================
# Tab: Start Here
# =============================================================================
st = sheet('Start Here', P['brand'], [3, 5, 26, 34, 52], rows=70)
title(st, 'Set-It-Once Budget ' + YEAR_LABEL, 'Annual + monthly budget · ADHD-friendly · set it once, see the whole year · by QuietWinsMoney')
band(st, 4, '🌿  Start in 3 small steps (about 15 minutes)', P['soft'], P['softInk'])
note(st, 5, ('Green cells are yours to type in. Everything else fills itself in. This is the blank copy: only the category names are filled in. '
             'Want to see it working first? Open the copy with example numbers.') if args.empty else
     ('Green cells are yours to type in. Everything else fills itself in. It comes with example numbers so you never start '
      'from a blank page: type over them, or use the blank copy.'), height=32, color=P['muted'])
steps = [(P['mint'], P['mintInk'], 'Step 1 · Setup',
          'Your currency, your accounts and what is in them, and your spending categories with a monthly budget.'),
         (P['sand'], P['sandInk'], 'Step 2 · Recurring (set it once)',
          'Type each thing that repeats: pay, rent, bills, subscriptions, debt payments, savings, transfers. '
          'How often, the first date, which account. The whole year fills in by itself.'),
         (P['lav'], P['lavInk'], 'Step 3 · Each day, the Money Log',
          'When you buy something, add one line: date, amount, category. Then open the Dashboard or this month\'s tab.')]
r = 7
for bg, ink, head, text in steps:
    band(st, r, head, bg, ink)
    note(st, r + 1, text, height=34)
    r += 3
band(st, 17, '🗺️  Your 29 tabs', P['soft'], P['softInk'])
TABS = [
    ('🌿 Every day', [('Dashboard', 'Left to spend this month, everyday money now and in the next 60 days, what is coming up, and 6 charts of your year.'),
                     ('Money Log', 'One line per spend or extra income. 10 seconds.'),
                     ('This Week', 'Your weekly budget per category, the week\'s bills, and day-by-day spending.'),
                     ('Calendar', 'Every bill and payday on its day, with your everyday money at the end of each day.')]),
    ('🧾 Set it up', [('Setup', 'Currency, accounts, income types, categories and monthly budgets.'),
                     ('Recurring', 'Set it once: everything that repeats, weekly to yearly, from and to any account.'),
                     ('Schedule', 'Every planned line of the year in date order, plus one-time changes (a bigger bill, a skipped month).')]),
    ('📅 Months', [('Jan … Dec', '12 monthly dashboards: colour KPI blocks, 4 charts, planned vs actual, budget by category with progress bars, every planned line. Leftover can roll into the next month.')]),
    ('📊 See the big picture', [('Accounts', 'Every account today, at the end of this month and of the year, and each month-end balance.'),
                               ('Quarter', 'Three months side by side, with budget vs spent per category.'),
                               ('Year', 'The whole year with 4 charts: in vs out, where the money went, everyday money day by day, the year by category.'),
                               ('Year by Category', 'What each category cost, month by month, as a heat map.'),
                               ('50-30-20', 'Needs, wants and savings vs your target split (50/30/20, 60/20/20, 70/20/10 or your own).')]),
    ('🎯 Goals', [('Savings Goals', 'Up to 12 goals with target dates: saved so far, a month needed, on track or not.'),
                 ('Debt Payoff', 'Snowball, avalanche or your own order, with your debt-free date and interest saved.'),
                 ('Subscriptions', 'Every subscription with its monthly and yearly cost. Mark the ones to cancel.'),
                 ('Net Worth', 'What you own minus what you owe, month by month, mostly automatic.')])]
r = 18
for group, items in TABS:
    cell(st, f'C{r}', group, f=font(10.5, bold=True, color=P['brand']), bg=P['bg'], border=False)
    r += 1
    for name, what in items:
        cell(st, f'C{r}', name, f=font(10.5, bold=True))
        st.merge_cells(f'D{r}:E{r}')
        cell(st, f'D{r}', what, f=font(10, color=P['muted']))
        st.row_dimensions[r].height = 30 if len(what) > 95 else 22
        r += 1
r += 1
band(st, r, '💡  Good to know', P['mint'], P['mintInk'])
tips = ['Type of line: Income, Expense, Savings (money put aside for a goal), Debt payment, or Transfer (between your own accounts).',
        'A bill was different one time? Add it under Changes on the Schedule tab. Type 0 to skip it that time.',
        'Started in the middle of the year? Put that date in "Starting balances are from" on Setup, with your balances on that day.',
        'Next year: change the budget year on Setup. Your Recurring lines carry over.',
        'Google Sheets: if an emoji looks like a box, that is just your font. Everything still works.',
        'This planner is a budgeting tool, not financial advice.']
for i, t_ in enumerate(tips):
    note(st, r + 1 + i, '•  ' + t_, height=30)

# ---- Tab order ------------------------------------------------------------------------------
order = (['Start Here', 'Dashboard', 'Setup', 'Recurring', 'Schedule', 'Money Log', 'Accounts', 'Calendar', 'This Week']
         + MTABS + ['Quarter', 'Year', 'Year by Category', '50-30-20', 'Savings Goals', 'Debt Payoff', 'Subscriptions',
                    'Net Worth', 'Lists', 'Engine', 'Days', 'DebtCalc', 'ChartData'])
assert sorted(order) == sorted(ws.title for ws in wb.worksheets), set(ws.title for ws in wb.worksheets) ^ set(order)
wb._sheets = [wb[n] for n in order]
cd.sheet_state = 'hidden'
wb.active = 0
for ws in wb.worksheets:
    ws.page_setup.orientation = 'portrait' if ws.title in ('Start Here', 'Setup') else 'landscape'
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = 1, 0
    ws.sheet_view.tabSelected = ws.title == 'Start Here'
    if args.shots:  # one page per tab, only the part worth showing
        ws.page_setup.fitToHeight = 1
        ws.page_margins.left = ws.page_margins.right = ws.page_margins.top = ws.page_margins.bottom = 0.2
        area = {'Recurring': 'A1:O34', 'Schedule': 'A1:P40', 'Money Log': 'A1:J28', **{t: 'A1:L39' for t in MTABS}}.get(ws.title)
        if area:
            ws.print_area = area
wb.save(OUT)
print('wrote', OUT)
