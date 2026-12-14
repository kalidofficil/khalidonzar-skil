"""
build_spreadsheet.py — makes Debt-Payoff-Planner.xlsx

    python3 build_spreadsheet.py            # writes Debt-Payoff-Planner.xlsx next to this file

The math copies the app's src/payoff-math.js rule for rule, so the app and
the spreadsheet give the same months and the same interest to the cent:
  1. Each month, interest is added first: ROUND(balance * APR / 12, 2)
  2. Every unpaid debt gets its minimum (never more than it owes).
  3. Snowball / avalanche: monthly budget = all minimums + extra. Money left
     after minimums goes to debts in payoff order, in the same month. A paid-off
     debt's minimum stays in the budget and rolls to the next debt.
  4. Minimums only: each debt gets just its own minimum.
  Snowball order  = smallest balance first (ties: higher APR, then list order)
  Avalanche order = highest APR first      (ties: smaller balance, then list order)
After the build, run recalc and the cross-check (see README.md).
"""
import os
import sys
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side, Protection
from openpyxl.formatting.rule import FormulaRule
from openpyxl.utils import get_column_letter as L
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.comments import Comment

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'Debt-Payoff-Planner.xlsx')

N_DEBTS = 10        # same limit as the app
N_MONTHS = 600      # 50 years
FIRST = 12          # first month row on the schedule tabs
TITLES, HEADS = FIRST - 2, FIRST - 1
LAST = FIRST + N_MONTHS - 1

# Example debts: the same list as the app's "Load example data" (src/example-data.js).
EXAMPLE = [
    ('Card A', 1200, 0.2499, 35),
    ('Card B', 3400, 0.2799, 85),
    ('Car loan', 7800, 0.069, 240),
    ('Student loan', 9500, 0.055, 110),
]
EXAMPLE_EXTRA = 150

# ---- Brand (from the app's styles.css) -------------------------------------
CREAM, BLUSH, ROSE, ROSE_SOFT = 'FBF4F2', 'F8DCDC', 'A3506B', 'EDB9C4'
PLUM, PLUM_MUTED, MINT, MINT_SOFT, WHITE = '2E1F2A', '5E4A57', '0A7C6A', 'D9F1EA', 'FFFFFF'
GREY = 'B9AEB5'
BODY, HEAD = 'Arial', 'Georgia'

def fill(c):
    return PatternFill('solid', start_color=c, end_color=c)

def font(size=11, bold=False, color=PLUM, name=BODY, italic=False):
    return Font(name=name, size=size, bold=bold, color=color, italic=italic)

thin = Side(style='thin', color=ROSE_SOFT)
BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
INPUT_FILL = fill(BLUSH)          # pink = you type here
MONEY = '$#,##0.00'
MONEY_DASH = '$#,##0.00;-$#,##0.00;"-"'
NUM_DASH = '#,##0.00;-#,##0.00;"-"'
PCT = '0.00%'
DATE = 'mmm yyyy'
WRAP = Alignment(wrap_text=True, vertical='top')
CENTER = Alignment(horizontal='center', vertical='center', wrap_text=True)

def paint_background(ws, cols, rows):
    for r in range(1, rows + 1):
        for c in range(1, cols + 1):
            ws.cell(r, c).fill = fill(CREAM)

def title(ws, text, sub=None):
    ws['B1'] = text
    ws['B1'].font = Font(name=HEAD, size=22, bold=True, color=PLUM)
    ws.row_dimensions[1].height = 36
    if sub:
        ws['B2'] = sub
        ws['B2'].font = font(11, color=PLUM_MUTED, italic=True)

wb = Workbook()

# =============================================================================
# Tab 1: Start Here
# =============================================================================
st = wb.active
st.title = 'Start Here'
st.sheet_properties.tabColor = ROSE
paint_background(st, 3, 60)
st.column_dimensions['A'].width = 3
st.column_dimensions['B'].width = 6
st.column_dimensions['C'].width = 95
title(st, 'ADHD Debt Payoff Planner', 'QuietWinsMoney · one small step at a time')

rows = [
    ('h', 'Three steps. That is all.'),
    ('1', 'Open the "My Debts" tab. Type each debt in a pink row: name, balance, interest rate, minimum payment.'),
    ('2', 'Still on "My Debts": type how much extra you can pay each month, and pick Snowball or Avalanche.'),
    ('3', 'Open "My Plan". It shows what to pay this month, the order to pay debts off, and your debt-free date.'),
    ('', ''),
    ('h', 'Colours'),
    ('pink', 'Pink cells are yours to type in. Nothing else needs typing.'),
    ('mint', 'Mint shows progress: paid-off debts and money saved.'),
    ('', 'Every other cell is a formula. The formula tabs are locked so nothing breaks by accident '
         '(Review > Unprotect Sheet unlocks them; there is no password).'),
    ('', ''),
    ('h', 'The example debts'),
    ('', 'The planner opens with 4 example debts and $150 extra a month, so you can see how it works. '
         'Type over them with your own debts. To remove a debt, clear its whole row.'),
    ('', ''),
    ('h', 'Where to find your numbers'),
    ('', 'Balance, interest rate (APR) and minimum payment are on your latest statement or in your lender\'s app. '
         'Type the rate as a percent, for example 24.99%.'),
    ('', 'Update the balances once a month, after you pay, so the plan stays true.'),
    ('', ''),
    ('h', 'Snowball or Avalanche?'),
    ('', 'Snowball pays the smallest balance first. You see a debt disappear sooner, which keeps you going.'),
    ('', 'Avalanche pays the highest interest rate first. It usually costs a little less interest.'),
    ('', 'Both are good. "My Plan" shows both side by side, plus what happens if you only pay minimums.'),
    ('', ''),
    ('h', 'How the math works'),
    ('', 'Each month: interest is added first (balance x APR / 12, rounded to the cent). Then every debt gets its minimum. '
         'Your extra money goes to the first debt in your payoff order. When a debt is paid off, its minimum '
         'rolls over to the next debt, in the same month.'),
    ('', 'Your monthly budget stays the same: all your minimums plus your extra. That is why it speeds up over time.'),
    ('', 'This is the same math as the QuietWinsMoney Debt Payoff app, so both show the same numbers. '
         'Your lender may round or date interest a little differently, so treat the dates as a close guide.'),
    ('', 'The plan runs for up to 50 years. If a minimum payment is smaller than that debt\'s monthly interest, '
         'the debt never shrinks and "My Plan" tells you.'),
    ('', ''),
    ('h', 'Works in'),
    ('', 'Microsoft Excel (Windows, Mac, phone) and Google Sheets (File > Import, or upload to Google Drive and open). '
         'Apple Numbers opens it too.'),
    ('', ''),
    ('', 'This planner is for planning only and is not financial advice.'),
]
r = 4
for kind, text in rows:
    c = st.cell(r, 3, text)
    c.alignment = WRAP
    if kind == 'h':
        c.font = Font(name=HEAD, size=14, bold=True, color=PLUM)
        st.row_dimensions[r].height = 24
    else:
        c.font = font(11)
        if len(text) > 95:
            st.row_dimensions[r].height = 15 * (len(text) // 95 + 1)
    if kind in ('1', '2', '3'):
        b = st.cell(r, 2, int(kind))
        b.font = font(12, True, WHITE)
        b.fill = fill(ROSE)
        b.alignment = CENTER
        st.row_dimensions[r].height = 22
    elif kind == 'pink':
        st.cell(r, 2).fill = INPUT_FILL
        st.cell(r, 2).border = BOX
    elif kind == 'mint':
        st.cell(r, 2).fill = fill(MINT_SOFT)
        st.cell(r, 2).border = BOX
    r += 1
st.sheet_view.showGridLines = False

# =============================================================================
# Tab 2: My Debts (all inputs)
# =============================================================================
md = wb.create_sheet('My Debts')
md.sheet_properties.tabColor = ROSE
paint_background(md, 10, 40)
for col, w in zip('ABCDEFGH', [3, 5, 34, 16, 14, 16, 12, 12]):
    md.column_dimensions[col].width = w
title(md, 'My Debts', 'Type in the pink cells. Up to 10 debts. Clear a row to remove a debt.')

hdr = ['#', 'Debt name', 'Balance now', 'Interest rate (APR)', 'Minimum payment', 'Snowball order', 'Avalanche order']
D_TOP, D_BOT = 5, 5 + N_DEBTS - 1   # debt rows 5..14
for i, h in enumerate(hdr):
    c = md.cell(4, 2 + i, h)
    c.font = font(10, True, WHITE)
    c.fill = fill(PLUM)
    c.alignment = CENTER
md.row_dimensions[4].height = 32

rng = lambda col: f'${col}${D_TOP}:${col}${D_BOT}'
for i in range(N_DEBTS):
    rr = D_TOP + i
    md.cell(rr, 2, i + 1).font = font(10, color=PLUM_MUTED)
    md.cell(rr, 2).alignment = CENTER
    for col, fmt in (('C', '@'), ('D', MONEY), ('E', PCT), ('F', MONEY)):
        c = md[f'{col}{rr}']
        c.fill = INPUT_FILL
        c.border = BOX
        c.font = font(11)
        c.number_format = fmt
        c.protection = Protection(locked=False)
    if i < len(EXAMPLE):
        n, bal, apr, mn = EXAMPLE[i]
        md[f'C{rr}'], md[f'D{rr}'], md[f'E{rr}'], md[f'F{rr}'] = n, bal, apr, mn
    used = f'({rng("D")}>0)'
    # Snowball: smallest balance first; ties -> higher APR, then list order.
    md[f'G{rr}'] = (f'=IF(D{rr}>0,1+SUMPRODUCT({used}*(({rng("D")}<D{rr})'
                    f'+({rng("D")}=D{rr})*({rng("E")}>E{rr})'
                    f'+({rng("D")}=D{rr})*({rng("E")}=E{rr})*({rng("B")}<B{rr}))),"")')
    # Avalanche: highest APR first; ties -> smaller balance, then list order.
    md[f'H{rr}'] = (f'=IF(D{rr}>0,1+SUMPRODUCT({used}*(({rng("E")}>E{rr})'
                    f'+({rng("E")}=E{rr})*({rng("D")}<D{rr})'
                    f'+({rng("E")}=E{rr})*({rng("D")}=D{rr})*({rng("B")}<B{rr}))),"")')
    for col in 'GH':
        md[f'{col}{rr}'].font = font(11, color=PLUM_MUTED)
        md[f'{col}{rr}'].alignment = CENTER
        md[f'{col}{rr}'].border = BOX

# Totals row
TR = D_BOT + 1
md[f'C{TR}'] = 'Total'
md[f'C{TR}'].font = font(11, True)
md[f'D{TR}'] = f'=SUM({rng("D")})'
md[f'F{TR}'] = f'=SUMPRODUCT(({rng("D")}>0)*{rng("F")})'
for col in 'DF':
    md[f'{col}{TR}'].number_format = MONEY
    md[f'{col}{TR}'].font = font(11, True)

# Settings
SET = TR + 2   # 17
settings = [
    ('Extra money each month', EXTRA := f'D{SET}', EXAMPLE_EXTRA, MONEY,
     'On top of your minimums. Even $20 helps. Type 0 if there is nothing extra this month.'),
    ('Method', METHOD := f'D{SET + 1}', 'Snowball', '@',
     'Snowball = smallest balance first. Avalanche = highest interest rate first.'),
    ('First payment month', START := f'D{SET + 2}', '=DATE(YEAR(TODAY()),MONTH(TODAY())+1,1)', DATE,
     'Starts as next month. Type a date like 1/2027 to change it.'),
]
for k, (label, ref, val, fmt, note) in enumerate(settings):
    rr = SET + k
    md[f'C{rr}'] = label
    md[f'C{rr}'].font = font(11, True)
    c = md[ref]
    c.value = val
    c.number_format = fmt
    c.fill = INPUT_FILL
    c.border = BOX
    c.font = font(11, True)
    c.protection = Protection(locked=False)
    md[f'E{rr}'] = note
    md[f'E{rr}'].font = font(9, color=PLUM_MUTED, italic=True)
md[f'C{SET + 4}'] = 'Monthly budget (all minimums + extra)'
md[f'C{SET + 4}'].font = font(11, True)
md[f'D{SET + 4}'] = f'=F{TR}+D{SET}'
md[f'D{SET + 4}'].number_format = MONEY
md[f'D{SET + 4}'].font = font(11, True, MINT)
md[f'E{SET + 4}'] = 'This stays the same every month until you are debt-free.'
md[f'E{SET + 4}'].font = font(9, color=PLUM_MUTED, italic=True)
BUDGET = f"'My Debts'!$D${SET + 4}"

# Input rules
dv_money = DataValidation(type='decimal', operator='greaterThanOrEqual', formula1='0', allow_blank=True,
                          showErrorMessage=True, errorTitle='Amount', error='Type an amount of 0 or more, like 1200.')
dv_apr = DataValidation(type='decimal', operator='between', formula1='0', formula2='1', allow_blank=True,
                        showErrorMessage=True, errorTitle='Interest rate',
                        error='Type the rate as a percent, like 24.99%. It must be between 0% and 100%.')
dv_method = DataValidation(type='list', formula1='"Snowball,Avalanche"', allow_blank=False,
                           showErrorMessage=True, errorTitle='Method', error='Pick Snowball or Avalanche.')
for dv in (dv_money, dv_apr, dv_method):
    md.add_data_validation(dv)
dv_money.add(f'D{D_TOP}:D{D_BOT}')
dv_money.add(f'F{D_TOP}:F{D_BOT}')
dv_money.add(EXTRA)
dv_apr.add(f'E{D_TOP}:E{D_BOT}')
dv_method.add(METHOD)

md['E4'].comment = Comment('Type it as a percent, for example 24.99%. It is on your statement as "APR".', 'QuietWinsMoney')
md['G4'].comment = Comment('Worked out for you. 1 = pay this debt off first.', 'QuietWinsMoney')
md.freeze_panes = 'A5'
md.sheet_view.showGridLines = False

def debts(col):
    return f"'My Debts'!${col}${D_TOP}:${col}${D_BOT}"

# =============================================================================
# Schedule tabs: Snowball, Avalanche, Minimums Only
# =============================================================================
# Columns: A month, B date, C debts left, D extra money to share,
# then 7 blocks of 10 columns (one column per debt, in payoff order).
BLOCKS = ['Start balance', 'Interest added', 'Minimum paid', 'Left after minimum',
          'Extra paid', 'Paid this month', 'End balance']
B0 = 5  # column E

def bcol(block, k):
    """Column letter for block index (0-6) and debt k (1-10)."""
    return L(B0 + block * N_DEBTS + (k - 1))

S, I, P, R, X, T, E = range(7)

def build_schedule(name, order_col, minimums_only):
    ws = wb.create_sheet(name)
    ws.sheet_properties.tabColor = PLUM_MUTED
    title(ws, f'{name}: month by month',
          'Worked out for you from "My Debts". Debts are in payoff order, left to right. Nothing to type here.')
    ws.column_dimensions['A'].width = 7
    ws.column_dimensions['B'].width = 10
    ws.column_dimensions['C'].width = 9
    ws.column_dimensions['D'].width = 12
    for c in range(B0, B0 + 7 * N_DEBTS):
        ws.column_dimensions[L(c)].width = 11

    # Rows 4-7: each payoff slot's debt (looked up from My Debts by its order number).
    labels = {4: 'Debt', 5: 'Starting balance', 6: 'Interest rate', 7: 'Minimum'}
    for rr, lab in labels.items():
        ws[f'D{rr}'] = lab
        ws[f'D{rr}'].font = font(9, True, PLUM_MUTED)
        ws[f'D{rr}'].alignment = Alignment(horizontal='right')
    for k in range(1, N_DEBTS + 1):
        c = bcol(S, k)
        m = f'MATCH({k},{debts(order_col)},0)'
        ws[f'{c}4'] = (f'=IFERROR(IF(INDEX({debts("C")},{m})="","Debt "&INDEX({debts("B")},{m}),'
                       f'INDEX({debts("C")},{m})),"")')
        ws[f'{c}5'] = f'=IFERROR(INDEX({debts("D")},{m}),0)'
        ws[f'{c}6'] = f'=IFERROR(INDEX({debts("E")},{m}),0)'
        ws[f'{c}7'] = f'=IFERROR(INDEX({debts("F")},{m}),0)'
        ws[f'{c}4'].font = font(9, True)
        ws[f'{c}5'].number_format = NUM_DASH
        ws[f'{c}6'].number_format = PCT
        ws[f'{c}7'].number_format = NUM_DASH
        for rr in (5, 6, 7):
            ws[f'{c}{rr}'].font = font(9, color=PLUM_MUTED)

    # Row 8: month each debt is paid off (9999 = not within 50 years).
    # Row 9: position in the payoff list, sorted by that month (ties: payoff order), like the app.
    ws['D8'], ws['D9'] = 'Paid off in month', 'Payoff position'
    for rr in (8, 9):
        ws[f'D{rr}'].font = font(9, True, PLUM_MUTED)
        ws[f'D{rr}'].alignment = Alignment(horizontal='right')
    used = f'(${bcol(S, 1)}$5:${bcol(S, N_DEBTS)}$5>0)'
    months_row = f'${bcol(S, 1)}$8:${bcol(S, N_DEBTS)}$8'
    for k in range(1, N_DEBTS + 1):
        c = bcol(S, k)
        ws[f'{c}8'] = (f'=IF({c}$5>0,IF({bcol(E, k)}{LAST}>0,9999,'
                       f'COUNTIF({c}{FIRST}:{c}{LAST},">0")),0)')
        ws[f'{c}8'].number_format = '[=0]"";[>=9999]"Never";0'
        ws[f'{c}9'] = (f'=IF({c}$5>0,1+SUMPRODUCT({used}*(({months_row}<{c}$8)'
                       f'+({months_row}={c}$8)*(COLUMN({months_row})<COLUMN({c}$8)))),"")')
        for rr in (8, 9):
            ws[f'{c}{rr}'].font = font(9, color=PLUM_MUTED)
            ws[f'{c}{rr}'].alignment = Alignment(horizontal='right')

    # Block titles, then column headers.
    for col, h in zip('ABCD', ['Month', 'Date', 'Debts left', 'Extra to share']):
        ws[f'{col}{HEADS}'] = h
    for b, bt in enumerate(BLOCKS):
        first, last = bcol(b, 1), bcol(b, N_DEBTS)
        ws.merge_cells(f'{first}{TITLES}:{last}{TITLES}')
        ws[f'{first}{TITLES}'] = bt
        ws[f'{first}{TITLES}'].font = font(10, True, WHITE)
        ws[f'{first}{TITLES}'].fill = fill(MINT if b == E else (ROSE if b == T else PLUM))
        ws[f'{first}{TITLES}'].alignment = CENTER
        for k in range(1, N_DEBTS + 1):
            ws[f'{bcol(b, k)}{HEADS}'] = f'={bcol(S, k)}$4'
    for c in range(1, B0 + 7 * N_DEBTS):
        cell = ws.cell(HEADS, c)
        cell.font = font(9, True)
        cell.fill = fill(BLUSH)
        cell.alignment = CENTER
    ws.row_dimensions[HEADS].height = 30

    start = "'My Debts'!$" + START[0] + '$' + START[1:]
    for rr in range(FIRST, LAST + 1):
        month = rr - FIRST + 1
        ws[f'A{rr}'] = month
        ws[f'B{rr}'] = f'=EDATE({start},A{rr}-1)'
        ws[f'B{rr}'].number_format = DATE
        ws[f'C{rr}'] = f'=COUNTIF({bcol(S, 1)}{rr}:{bcol(S, N_DEBTS)}{rr},">0")'
        if minimums_only:
            ws[f'D{rr}'] = 0
        else:
            ws[f'D{rr}'] = f'=MAX(0,ROUND({BUDGET}-SUM({bcol(P, 1)}{rr}:{bcol(P, N_DEBTS)}{rr}),2))'
        ws[f'D{rr}'].number_format = NUM_DASH
        for k in range(1, N_DEBTS + 1):
            s, i, p, rl, x, t, e = (f'{bcol(b, k)}{rr}' for b in range(7))
            col = bcol(S, k)
            ws[s] = f'={col}$5' if rr == FIRST else f'={bcol(E, k)}{rr - 1}'
            ws[i] = f'=IF({s}>0,ROUND(ROUND({s}*{col}$6/12,6),2),0)'
            ws[p] = f'=IF({s}>0,MIN({col}$7,ROUND({s}+{i},2)),0)'
            ws[rl] = f'=ROUND({s}+{i}-{p},2)'
            if minimums_only:
                ws[x] = 0
            elif k == 1:
                ws[x] = f'=MAX(0,ROUND(MIN({rl},$D{rr}),2))'
            else:
                ws[x] = (f'=MAX(0,ROUND(MIN({rl},$D{rr}-SUM({bcol(R, 1)}{rr}:{bcol(R, k - 1)}{rr})),2))')
            ws[t] = f'={p}+{x}'
            ws[e] = f'=ROUND({rl}-{x},2)'
        for c in range(3, B0 + 7 * N_DEBTS):
            if c >= B0 or c == 4:
                ws.cell(rr, c).number_format = NUM_DASH
            ws.cell(rr, c).font = font(9)
        ws[f'A{rr}'].font = font(9, color=PLUM_MUTED)
        ws[f'B{rr}'].font = font(9, color=PLUM_MUTED)

    data = f'A{FIRST}:{bcol(E, N_DEBTS)}{LAST}'
    # Months after debt-free fade out.
    ws.conditional_formatting.add(data, FormulaRule(formula=[f'$C{FIRST}=0'], font=Font(color=GREY)))
    # The month a debt is paid off turns mint.
    end_rng = f'{bcol(E, 1)}{FIRST}:{bcol(E, N_DEBTS)}{LAST}'
    ws.conditional_formatting.add(end_rng, FormulaRule(
        formula=[f'AND({bcol(E, 1)}{FIRST}=0,{bcol(S, 1)}{FIRST}>0)'],
        fill=fill(MINT_SOFT), font=Font(color=MINT, bold=True)))
    ws.freeze_panes = f'{L(B0)}{FIRST}'
    ws.sheet_view.zoomScale = 90
    ws.protection.sheet = True
    ws.protection.formatColumns = False
    return ws

SCHED = {
    'snowball': build_schedule('Snowball', 'G', False),
    'avalanche': build_schedule('Avalanche', 'H', False),
    'minimums': build_schedule('Minimums Only', 'G', True),
}
TAB = {'snowball': "Snowball", 'avalanche': "Avalanche", 'minimums': "'Minimums Only'"}

def sref(method, block, k, row):
    return f'{TAB[method]}!{bcol(block, k)}{row}'

def months(method):
    return f'COUNTIF({TAB[method]}!$C${FIRST}:$C${LAST},">0")'

def paid_off(method):
    return f'SUM({TAB[method]}!{bcol(E, 1)}{LAST}:{bcol(E, N_DEBTS)}{LAST})=0'

def interest(method):
    return f'SUM({TAB[method]}!{bcol(I, 1)}{FIRST}:{bcol(I, N_DEBTS)}{LAST})'

def total_paid(method):
    return f'SUM({TAB[method]}!{bcol(T, 1)}{FIRST}:{bcol(T, N_DEBTS)}{LAST})'

# =============================================================================
# Tab 3: My Plan (results)
# =============================================================================
mp = wb.create_sheet('My Plan', 2)
mp.sheet_properties.tabColor = MINT
paint_background(mp, 9, 60)
for col, w in zip('ABCDEFGH', [3, 6, 26, 16, 16, 16, 18, 3]):
    mp.column_dimensions[col].width = w
title(mp, 'My Plan', 'Everything here updates from "My Debts". Nothing to type.')
M = f"'My Debts'!${METHOD[0]}${METHOD[1:]}"
IS_AV = f'{M}="Avalanche"'
HAS = f"'My Debts'!$D${TR}>0"

def chosen(expr_s, expr_a):
    return f'IF({IS_AV},{expr_a},{expr_s})'

# --- Big card
mp.merge_cells('B4:G4')
mp['B4'] = f'=IF({HAS},"Your plan: "&{M},"Add your debts on the My Debts tab to see your plan.")'
mp['B4'].font = font(11, True, PLUM_MUTED)
mp.merge_cells('B5:G5')
mp['B5'] = (f'=IF(NOT({HAS}),"",IF(NOT({chosen(paid_off("snowball"), paid_off("avalanche"))}),'
            f'"Not paid off in 50 years: raise a minimum payment or your extra.",'
            f'"Debt-free in "&{chosen(months("snowball"), months("avalanche"))}&" months"))')
mp['B5'].font = Font(name=HEAD, size=26, bold=True, color=MINT)
mp.row_dimensions[5].height = 40
mp.merge_cells('B6:G6')
mp['B6'] = (f'=IF(AND({HAS},{chosen(paid_off("snowball"), paid_off("avalanche"))}),"That is "&TEXT(EDATE('
            f"'My Debts'!${START[0]}${START[1:]},{chosen(months('snowball'), months('avalanche'))}-1),\"mmmm yyyy\")"
            f'&". Interest along the way: "&TEXT({chosen(interest("snowball"), interest("avalanche"))},"$#,##0.00"),"")')
mp['B6'].font = font(12, color=PLUM)
for rr in (4, 5, 6):
    for c in range(2, 8):
        mp.cell(rr, c).fill = fill(MINT_SOFT)

# --- This month
r0 = 8
mp[f'B{r0}'] = 'This month: pay these'
mp[f'B{r0}'].font = Font(name=HEAD, size=15, bold=True, color=PLUM)
mp[f'B{r0 + 1}'] = 'The first month of your plan. Next month, update your balances on "My Debts" and look here again.'
mp[f'B{r0 + 1}'].font = font(9, color=PLUM_MUTED, italic=True)
for i, h in enumerate(['#', 'Debt', 'Minimum', 'Extra', 'Pay this month']):
    c = mp.cell(r0 + 2, 2 + i, h)
    c.font = font(10, True, WHITE)
    c.fill = fill(ROSE)
    c.alignment = CENTER
for k in range(1, N_DEBTS + 1):
    rr = r0 + 2 + k
    show = f'{chosen(sref("snowball", T, k, FIRST), sref("avalanche", T, k, FIRST))}>0'
    mp[f'B{rr}'] = f'=IF({show},{k},"")'
    mp[f'C{rr}'] = f'=IF({show},{chosen(f"Snowball!{bcol(S, k)}$4", f"Avalanche!{bcol(S, k)}$4")},"")'
    mp[f'D{rr}'] = f'=IF({show},{chosen(sref("snowball", P, k, FIRST), sref("avalanche", P, k, FIRST))},"")'
    mp[f'E{rr}'] = f'=IF({show},{chosen(sref("snowball", X, k, FIRST), sref("avalanche", X, k, FIRST))},"")'
    mp[f'F{rr}'] = f'=IF({show},{chosen(sref("snowball", T, k, FIRST), sref("avalanche", T, k, FIRST))},"")'
    mp[f'B{rr}'].alignment = CENTER
    for col in 'BCDEF':
        mp[f'{col}{rr}'].border = BOX
        mp[f'{col}{rr}'].font = font(11)
    for col in 'DEF':
        mp[f'{col}{rr}'].number_format = MONEY_DASH
    mp[f'F{rr}'].font = font(11, True, ROSE)
rr = r0 + 3 + N_DEBTS
mp[f'C{rr}'] = 'Total'
mp[f'C{rr}'].font = font(11, True)
for col in 'DEF':
    mp[f'{col}{rr}'] = f'=SUM({col}{r0 + 3}:{col}{r0 + 2 + N_DEBTS})'
    mp[f'{col}{rr}'].number_format = MONEY
    mp[f'{col}{rr}'].font = font(11, True)

# --- Payoff order
r1 = rr + 2
mp[f'B{r1}'] = 'Payoff order'
mp[f'B{r1}'].font = Font(name=HEAD, size=15, bold=True, color=PLUM)
mp[f'B{r1 + 1}'] = 'Each debt is gone by the end of this month. Cross them off as you go.'
mp[f'B{r1 + 1}'].font = font(9, color=PLUM_MUTED, italic=True)
for i, h in enumerate(['#', 'Debt', 'Paid off in month', 'Paid off by']):
    c = mp.cell(r1 + 2, 2 + i, h)
    c.font = font(10, True, WHITE)
    c.fill = fill(MINT)
    c.alignment = CENTER
def srow(method, row):
    return f'{TAB[method]}!${bcol(S, 1)}${row}:${bcol(S, N_DEBTS)}${row}'

mp.column_dimensions['J'].hidden = True   # helper: which payoff slot sits at each position
for n in range(1, N_DEBTS + 1):
    rr = r1 + 2 + n
    mp[f'J{rr}'] = (f'=IFERROR({chosen(f"MATCH({n},{srow("snowball", 9)},0)", f"MATCH({n},{srow("avalanche", 9)},0)")},"")')
    mp[f'B{rr}'] = f'=IF(J{rr}="","",{n})'
    mp[f'C{rr}'] = f'=IF(J{rr}="","",INDEX({chosen(srow("snowball", 4), srow("avalanche", 4))},J{rr}))'
    month = f'INDEX({chosen(srow("snowball", 8), srow("avalanche", 8))},J{rr})'
    mp[f'D{rr}'] = f'=IF(J{rr}="","",IF({month}>=9999,"Not in 50 years",{month}))'
    mp[f'E{rr}'] = (f"=IF(ISNUMBER(D{rr}),EDATE('My Debts'!${START[0]}${START[1:]},D{rr}-1),\"\")")
    mp[f'E{rr}'].number_format = 'mmmm yyyy'
    for col in 'BCDE':
        mp[f'{col}{rr}'].border = BOX
        mp[f'{col}{rr}'].font = font(11)
        mp[f'{col}{rr}'].alignment = Alignment(horizontal='center') if col != 'C' else Alignment()

# --- Compare
r2 = r1 + 4 + N_DEBTS
mp[f'B{r2}'] = 'Compare the three ways'
mp[f'B{r2}'].font = Font(name=HEAD, size=15, bold=True, color=PLUM)
mp[f'B{r2 + 1}'] = 'Same debts, same monthly budget. "Minimums only" means no extra and no roll-over.'
mp[f'B{r2 + 1}'].font = font(9, color=PLUM_MUTED, italic=True)
for i, h in enumerate(['Way', 'Months', 'Debt-free by', 'Total interest', 'Interest saved vs minimums']):
    c = mp.cell(r2 + 2, 3 + i, h)
    c.font = font(10, True, WHITE)
    c.fill = fill(PLUM)
    c.alignment = CENTER
mp.row_dimensions[r2 + 2].height = 30
CMP = {}
for j, (method, label) in enumerate([('snowball', 'Snowball'), ('avalanche', 'Avalanche'), ('minimums', 'Minimums only')]):
    rr = r2 + 3 + j
    CMP[method] = rr
    mp[f'C{rr}'] = label
    mp[f'D{rr}'] = f'=IF(NOT({HAS}),"",IF({paid_off(method)},{months(method)},"50+ years"))'
    mp[f'E{rr}'] = f"=IF(ISNUMBER(D{rr}),EDATE('My Debts'!${START[0]}${START[1:]},D{rr}-1),\"\")"
    mp[f'F{rr}'] = f'=IF(ISNUMBER(D{rr}),{interest(method)},"")'
    mp[f'G{rr}'] = f'=IF(AND(ISNUMBER(D{rr}),ISNUMBER($D${r2 + 5})),$F${r2 + 5}-F{rr},"")' if method != 'minimums' else ''
    mp[f'E{rr}'].number_format = 'mmm yyyy'
    mp[f'F{rr}'].number_format = MONEY
    mp[f'G{rr}'].number_format = MONEY_DASH
    for col in 'CDEFG':
        mp[f'{col}{rr}'].border = BOX
        mp[f'{col}{rr}'].font = font(11)
    mp[f'G{rr}'].font = font(11, True, MINT)
    mp[f'D{rr}'].alignment = Alignment(horizontal='center')
    mp[f'E{rr}'].alignment = Alignment(horizontal='center')
# Highlight the chosen way.
mp.conditional_formatting.add(f'C{r2 + 3}:G{r2 + 4}', FormulaRule(
    formula=[f'$C{r2 + 3}={M}'], fill=fill(BLUSH)))
# Total paid (for the cross-check and the curious)
r3 = r2 + 7
mp[f'C{r3}'] = 'Total paid (debts + interest)'
mp[f'C{r3}'].font = font(9, color=PLUM_MUTED)
for j, method in enumerate(['snowball', 'avalanche', 'minimums']):
    mp.cell(r3, 4 + j, f'=IF(ISNUMBER(D{r2 + 3 + j}),{total_paid(method)},"")').number_format = MONEY
    mp.cell(r3, 4 + j).font = font(9, color=PLUM_MUTED)
mp.cell(r3 + 1, 4, 'Snowball').font = font(8, color=PLUM_MUTED)
mp.cell(r3 + 1, 5, 'Avalanche').font = font(8, color=PLUM_MUTED)
mp.cell(r3 + 1, 6, 'Minimums only').font = font(8, color=PLUM_MUTED)

# --- Chart: total debt left, month by month (your plan vs minimums only)
from openpyxl.chart import LineChart, Reference
CH_MONTHS = 120                     # 10 years on the chart
CH_TOP = 5                          # helper rows start here (hidden columns L:N)
mp['L4'], mp['M4'], mp['N4'] = 'Month', 'Your plan', 'Minimums only'
def left_total(method, row):
    return f'SUM({TAB[method]}!{bcol(E, 1)}{row}:{bcol(E, N_DEBTS)}{row})'
for m in range(0, CH_MONTHS + 1):
    rr = CH_TOP + m
    mp[f'L{rr}'] = m
    if m == 0:
        mp[f'M{rr}'] = f"='My Debts'!$D${TR}"
        mp[f'N{rr}'] = f"='My Debts'!$D${TR}"
    else:
        row = FIRST + m - 1
        mp[f'M{rr}'] = '=' + chosen(left_total('snowball', row), left_total('avalanche', row))
        mp[f'N{rr}'] = '=' + left_total('minimums', row)
    mp[f'M{rr}'].number_format = MONEY
    mp[f'N{rr}'].number_format = MONEY
for col in 'LMN':
    mp.column_dimensions[col].hidden = True
r4 = r3 + 3
mp[f'B{r4}'] = 'Watch your debt shrink'
mp[f'B{r4}'].font = Font(name=HEAD, size=15, bold=True, color=PLUM)
mp[f'B{r4 + 1}'] = 'Total debt left each month: your plan (mint) vs paying minimums only (grey). First 10 years.'
mp[f'B{r4 + 1}'].font = font(9, color=PLUM_MUTED, italic=True)
ch = LineChart()
ch.title = None
ch.height, ch.width = 8.5, 17.5
ch.y_axis.title = 'Debt left'
ch.x_axis.title = 'Months from now'
ch.y_axis.numFmt = '$#,##0'
ch.y_axis.majorGridlines = None
ch.x_axis.tickLblSkip = 12
ch.x_axis.tickMarkSkip = 12
ch.add_data(Reference(mp, min_col=13, max_col=14, min_row=4, max_row=CH_TOP + CH_MONTHS), titles_from_data=True)
ch.set_categories(Reference(mp, min_col=12, min_row=CH_TOP, max_row=CH_TOP + CH_MONTHS))
for s, colr, w in zip(ch.series, (MINT, GREY), (38100, 22225)):
    s.graphicalProperties.line.solidFill = colr
    s.graphicalProperties.line.width = w
    s.smooth = False
ch.legend.position = 'b'
ch.roundedCorners = False
ch.visible_cells_only = False
ch.legend.overlay = False
ch.x_axis.title.overlay = False
ch.y_axis.title.overlay = False
ch.x_axis.delete = False
ch.y_axis.delete = False
mp.add_chart(ch, f'C{r4 + 3}')
for rr in range(61, r4 + 23):
    for c in range(1, 10):
        mp.cell(rr, c).fill = fill(CREAM)

mp.sheet_view.showGridLines = False
mp.protection.sheet = True
mp.protection.formatColumns = False
mp.page_setup.fitToWidth = 1
mp.page_setup.fitToHeight = 1
mp.sheet_properties.pageSetUpPr.fitToPage = True
st.protection.sheet = True
md.protection.sheet = True
md.protection.formatColumns = False

# Locations the cross-check reads (kept in one place).
LAYOUT = {
    'debt_rows': (D_TOP, D_BOT), 'extra': EXTRA, 'method': METHOD,
    'compare_rows': CMP, 'total_paid_row': r3, 'payoff_first_row': r1 + 3,
}
wb.active = 0
wb.save(OUT)
print(OUT)
print(LAYOUT)
