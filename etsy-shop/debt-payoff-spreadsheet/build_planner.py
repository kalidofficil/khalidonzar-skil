#!/usr/bin/env python3
"""
build_planner.py: Debt-Free Payoff Planner 2.0 (QuietWinsMoney).

    python3 build_planner.py            # both themes
    python3 build_planner.py blush      # one theme

Writes Debt-Free-Payoff-Planner-Blush.xlsx and Debt-Free-Payoff-Planner-Night.xlsx.
Works in Google Sheets and Excel: no dynamic arrays, no Google-only functions.

Tabs:
  Start Here      how to use it + which method fits you
  My Debts        the only place to type (pink cells): up to 15 debts + settings
  Dashboard       KPI cards, donut charts, debt-left chart, milestones, one card per debt,
                  "this month" list with Paid ✓
  Compare         the 4 methods + minimums only, side by side, with charts and a guide
  Payment Tracker month by month for your chosen plan, with Paid ✓ and payoff stickers
  Snowball / Avalanche / Credit Score / Custom / Minimums Only   the full math (locked)
  Calc            hidden helper cells

Math is the same as v1 and the app (interest first, rounded to the cent; minimums; extra plus
rolled-over minimums to the payoff order in the same month). cross_check_v2.py proves it.
"""
import os
import sys
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side, Protection
from openpyxl.formatting.rule import FormulaRule
from openpyxl.utils import get_column_letter as L
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.comments import Comment
from openpyxl.chart import LineChart, DoughnutChart, BarChart, Reference
from openpyxl.chart.series import DataPoint
from openpyxl.chart.text import RichText
from openpyxl.chart.shapes import GraphicalProperties
from openpyxl.drawing.text import Paragraph, ParagraphProperties, CharacterProperties
from openpyxl.drawing.line import LineProperties

HERE = os.path.dirname(os.path.abspath(__file__))

N = 15               # debts
N_MONTHS = 360       # 30 years
FIRST = 12
LAST = FIRST + N_MONTHS - 1
CHART_MONTHS = 120   # 10 years on the charts

# Example debts: name, type, starting balance, balance now, APR, minimum, credit limit
EXAMPLE = [
    ('Visa card', 'Credit card', 4800, 3950, 0.2499, 120, 6000),
    ('Store card', 'Credit card', 1200, 640, 0.2699, 35, 1500),
    ('Car loan', 'Car loan', 18500, 12400, 0.069, 365, None),
    ('Student loan', 'Student loan', 24000, 19800, 0.055, 230, None),
    ('Medical bill', 'Medical', 900, 0, 0, 50, None),
    ('Personal loan', 'Personal loan', 6000, 4300, 0.115, 160, None),
    ('Mastercard', 'Credit card', 3100, 2780, 0.219, 85, 5000),
    ('Phone plan', 'Other', 1000, 450, 0, 40, None),
]
EXAMPLE_EXTRA = 250
TYPES = 'Credit card,Car loan,Student loan,Personal loan,Medical,Mortgage,Other'
METHODS = ['Snowball', 'Avalanche', 'Credit Score', 'Custom']

THEMES = {
    'blush': dict(
        name='Blush', BG='FFF4EE', CARD='FFFFFF', INK='3A1230', MUTED='8A5A75', LINE='F2C9D8',
        BAND='5A1F43', BAND_TXT='FFF4EE', ON_ACCENT='FFFFFF', BAND_SUB='F2B8CD', ACCENT='B24B79', GOLD='B8862E',
        GOLD_SOFT='F7E7C6', INPUT='FBE0EA', OK='2F8F6F', OK_SOFT='DDF1E8', FAINT='D9C3CE',
        CYCLE=['5A1F43', 'B24B79', 'C9748F', 'B8894A', '7E4A6E'],
        CH=['B24B79', 'F2B8CD', '5A1F43', 'E2B979', 'C9A9B9'], CH_TXT='5E4A57', CH_BG='FFFFFF'),
    'night': dict(
        name='Night', BG='240A1C', CARD='33112A', INK='FBE9EF', MUTED='D9A9BF', LINE='5E2A4E',
        BAND='120510', BAND_TXT='FBE9EF', ON_ACCENT='2A0C22', BAND_SUB='F2B8CD', ACCENT='F2B8CD', GOLD='E2B979',
        GOLD_SOFT='4A3420', INPUT='4A1A3C', OK='7FD1B0', OK_SOFT='1E3B32', FAINT='6E4A60',
        CYCLE=['B24B79', '8E3A68', 'C9748F', 'B8894A', '6E3A60'],
        CH=['F2B8CD', 'B24B79', 'E2B979', 'FBE9EF', '8E6A80'], CH_TXT='F2D6E2', CH_BG='33112A'),
}

HEAD, BODY = 'Georgia', 'Arial'
MONEY = '#,##0.00'
MONEY_DASH = '#,##0.00;-#,##0.00;"-"'
PCT = '0.0%'
DATE = 'mmm yyyy'
CENTER = Alignment(horizontal='center', vertical='center', wrap_text=True)
LEFT = Alignment(horizontal='left', vertical='center', wrap_text=True)
RIGHT = Alignment(horizontal='right', vertical='center')
WRAP = Alignment(wrap_text=True, vertical='top')
NOWRAP = Alignment(horizontal='left', vertical='center', wrap_text=False)


def build(theme_key):
    T = THEMES[theme_key]
    out = os.path.join(HERE, f'Debt-Free-Payoff-Planner-{T["name"]}.xlsx')

    def fill(c):
        return PatternFill('solid', start_color=c, end_color=c)

    def font(size=10, bold=False, color=None, name=BODY, italic=False):
        return Font(name=name, size=size, bold=bold, color=color or T['INK'], italic=italic)

    side = Side(style='thin', color=T['LINE'])
    BOX = Border(left=side, right=side, top=side, bottom=side)

    def paint(ws, cols, rows):
        for r in range(1, rows + 1):
            for c in range(1, cols + 1):
                ws.cell(r, c).fill = fill(T['BG'])

    def box(ws, r1, c1, r2, c2, bg=None, line=True):
        """Card: fill + outer border around a block of cells."""
        for r in range(r1, r2 + 1):
            for c in range(c1, c2 + 1):
                cell = ws.cell(r, c)
                cell.fill = fill(bg or T['CARD'])
                if line:
                    cell.border = Border(
                        left=side if c == c1 else None, right=side if c == c2 else None,
                        top=side if r == r1 else None, bottom=side if r == r2 else None)

    def put(ws, ref, value, f=None, align=CENTER, fmt=None, merge=None):
        if merge:
            ws.merge_cells(merge)
        c = ws[ref]
        c.value = value
        if f:
            c.font = f
        if align:
            c.alignment = align
        if fmt:
            c.number_format = fmt
        return c

    def band(ws, title, sub, cols):
        for r in (1, 2):
            for c in range(1, cols + 1):
                ws.cell(r, c).fill = fill(T['BAND'])
        ws.row_dimensions[1].height = 42
        ws.row_dimensions[2].height = 22
        put(ws, 'B1', title, Font(name=HEAD, size=22, bold=True, color=T['BAND_TXT']), NOWRAP)
        put(ws, 'B2', sub, Font(name=BODY, size=10, italic=True, color=T['BAND_SUB']), NOWRAP)

    def section(ws, ref, text, size=14):
        put(ws, ref, text, Font(name=HEAD, size=size, bold=True, color=T['INK']), NOWRAP)

    def chart_text(ch, axes=True):
        cp = CharacterProperties(solidFill=T['CH_TXT'], sz=900)
        rt = lambda: RichText(p=[Paragraph(pPr=ParagraphProperties(defRPr=cp), endParaRPr=cp)])
        if ch.legend is not None:
            ch.legend.txPr = rt()
        if axes:
            ch.x_axis.txPr = rt()
            ch.y_axis.txPr = rt()
        ch.graphical_properties = GraphicalProperties(solidFill=T['CH_BG'], ln=LineProperties(noFill=True))
        ch.roundedCorners = False
        ch.visible_cells_only = False

    wb = Workbook()

    # =========================================================================
    # My Debts (inputs) — built first because everything reads it
    # =========================================================================
    st = wb.active
    st.title = 'Start Here'
    md = wb.create_sheet('My Debts')
    md.sheet_properties.tabColor = T['ACCENT']
    paint(md, 17, 40)
    band(md, 'My Debts', 'Type in the pink cells only. Up to 15 debts. Clear a row to remove a debt.', 17)
    widths = [2, 5, 22, 15, 14, 14, 13, 13, 13, 11, 11, 10, 10, 10, 10, 2, 2]
    for i, w in enumerate(widths, 1):
        md.column_dimensions[L(i)].width = w
    hdr = ['#', 'Debt name', 'Type', 'Starting balance', 'Balance now', 'Interest rate (APR)',
           'Minimum payment', 'Credit limit (cards)', 'My order (Custom)', 'Card use',
           'Snowball', 'Avalanche', 'Credit Score', 'Custom']
    D_TOP, D_BOT = 5, 5 + N - 1
    TR = D_BOT + 1
    for i, h in enumerate(hdr):
        c = md.cell(4, 2 + i, h)
        c.font = font(9, True, T['ON_ACCENT'] if i < 10 else T['INK'])
        c.fill = fill(T['ACCENT'] if i < 10 else T['GOLD_SOFT'])
        c.alignment = CENTER
        c.border = BOX
    md.row_dimensions[4].height = 34
    put(md, 'L3', 'Payoff order (worked out for you)', font(9, True, T['GOLD']), CENTER, merge='L3:O3')

    rng = lambda col: f'${col}${D_TOP}:${col}${D_BOT}'
    used = f'({rng("F")}>0)'
    for i in range(N):
        r = D_TOP + i
        put(md, f'B{r}', i + 1, font(9, color=T['MUTED']))
        for col, fmt in (('C', '@'), ('D', '@'), ('E', MONEY), ('F', MONEY), ('G', '0.00%'),
                         ('H', MONEY), ('I', MONEY), ('J', '0')):
            c = md[f'{col}{r}']
            c.fill = fill(T['INPUT'])
            c.border = BOX
            c.font = font(10)
            c.number_format = fmt
            c.alignment = LEFT if col in 'CD' else RIGHT
            c.protection = Protection(locked=False)
        if i < len(EXAMPLE):
            n, ty, sb, now, apr, mn, lim = EXAMPLE[i]
            md[f'C{r}'], md[f'D{r}'], md[f'E{r}'], md[f'F{r}'] = n, ty, sb, now
            md[f'G{r}'], md[f'H{r}'] = apr, mn
            if lim:
                md[f'I{r}'] = lim
        # Card use (utilization)
        md[f'K{r}'] = f'=IF(AND(I{r}>0,F{r}>0),F{r}/I{r},"")'
        md[f'K{r}'].number_format = '0%'
        # hidden keys: Q = credit-score key, R = custom key
        md[f'Q{r}'] = f'=IF(I{r}>0,F{r}/I{r},-1)'
        md[f'R{r}'] = f'=IF(J{r}>0,J{r},1000+B{r})'
        # Snowball: smallest balance first; ties -> higher APR, then list order.
        md[f'L{r}'] = (f'=IF(F{r}>0,1+SUMPRODUCT({used}*(({rng("F")}<F{r})'
                       f'+({rng("F")}=F{r})*({rng("G")}>G{r})'
                       f'+({rng("F")}=F{r})*({rng("G")}=G{r})*({rng("B")}<B{r}))),"")')
        # Avalanche: highest APR first; ties -> smaller balance, then list order.
        md[f'M{r}'] = (f'=IF(F{r}>0,1+SUMPRODUCT({used}*(({rng("G")}>G{r})'
                       f'+({rng("G")}=G{r})*({rng("F")}<F{r})'
                       f'+({rng("G")}=G{r})*({rng("F")}=F{r})*({rng("B")}<B{r}))),"")')
        # Credit Score: highest card use first (cards with a limit), then the rest by highest APR.
        md[f'N{r}'] = (f'=IF(F{r}>0,1+SUMPRODUCT({used}*(({rng("Q")}>Q{r})'
                       f'+({rng("Q")}=Q{r})*({rng("G")}>G{r})'
                       f'+({rng("Q")}=Q{r})*({rng("G")}=G{r})*({rng("B")}<B{r}))),"")')
        # Custom: your numbers first (1, 2, 3...), blanks after in list order.
        md[f'O{r}'] = (f'=IF(F{r}>0,1+SUMPRODUCT({used}*(({rng("R")}<R{r})'
                       f'+({rng("R")}=R{r})*({rng("B")}<B{r}))),"")')
        for col in 'KLMNO':
            md[f'{col}{r}'].font = font(10, col == 'K', T['MUTED'] if col != 'K' else T['INK'])
            md[f'{col}{r}'].alignment = CENTER
            md[f'{col}{r}'].border = BOX
            md[f'{col}{r}'].fill = fill(T['CARD'])
    md.column_dimensions['Q'].hidden = True
    md.column_dimensions['R'].hidden = True
    for col in 'QR':
        md[f'{col}4'].font = font(8, color=T['MUTED'])
    md['Q4'], md['R4'] = 'key', 'key'

    put(md, f'C{TR}', 'Total', font(10, True), LEFT)
    for col, fml in (('E', f'=SUMPRODUCT((({rng("E")}>0)+({rng("F")}>0)>0)*({rng("E")}>{rng("F")})*{rng("E")}'
                            f'+((({rng("E")}>0)+({rng("F")}>0)>0)*({rng("E")}<={rng("F")})*{rng("F")}))'),
                     ('F', f'=SUM({rng("F")})'),
                     ('H', f'=SUMPRODUCT(({rng("F")}>0)*{rng("H")})')):
        put(md, f'{col}{TR}', fml, font(10, True), RIGHT, MONEY)
    md[f'E{TR}'].comment = Comment('Starting balances added up. A blank starting balance counts as the balance now.', 'QuietWins')

    S0 = TR + 2
    settings = [
        ('Extra money each month', 'E', EXAMPLE_EXTRA, MONEY,
         'On top of your minimums. Even 20 helps. Type 0 if there is nothing extra.'),
        ('Payoff method', 'E', 'Snowball', '@',
         'Snowball, Avalanche, Credit Score or Custom. See "Start Here" to pick.'),
        ('First payment month', 'E', '=DATE(YEAR(TODAY()),MONTH(TODAY())+1,1)', DATE,
         'Starts as next month. Type a date like 1/2027 to change it.'),
        ('Currency symbol', 'E', '$', '@', 'Shown on the Dashboard. Use any: $, £, €, AED, MAD...'),
    ]
    put(md, f'C{S0 - 1}', 'Settings', Font(name=HEAD, size=13, bold=True, color=T['INK']), NOWRAP)
    for k, (label, col, val, fmt, note) in enumerate(settings):
        r = S0 + k
        put(md, f'C{r}', label, font(10, True), LEFT, merge=f'C{r}:D{r}')
        c = put(md, f'E{r}', val, font(10, True), CENTER, fmt)
        c.fill = fill(T['INPUT'])
        c.border = BOX
        c.protection = Protection(locked=False)
        put(md, f'F{r}', note, font(9, color=T['MUTED'], italic=True), LEFT, merge=f'F{r}:O{r}')
    EXTRA, METHOD, START, CUR = (f"'My Debts'!$E${S0 + k}" for k in range(4))
    r = S0 + 5
    put(md, f'C{r}', 'Monthly budget (minimums + extra)', font(10, True), LEFT, merge=f'C{r}:D{r}')
    put(md, f'E{r}', f'=H{TR}+E{S0}', font(11, True, T['OK']), CENTER, MONEY)
    put(md, f'F{r}', 'This stays the same every month until you are debt-free. Paid-off minimums roll over.',
        font(9, color=T['MUTED'], italic=True), LEFT, merge=f'F{r}:O{r}')
    BUDGET = f"'My Debts'!$E${r}"

    dv_money = DataValidation(type='decimal', operator='greaterThanOrEqual', formula1='0', allow_blank=True,
                              showErrorMessage=True, errorTitle='Amount', error='Type an amount of 0 or more, like 1200.')
    dv_apr = DataValidation(type='decimal', operator='between', formula1='0', formula2='1', allow_blank=True,
                            showErrorMessage=True, errorTitle='Interest rate',
                            error='Type the rate as a percent, like 24.99%.')
    dv_order = DataValidation(type='whole', operator='between', formula1='1', formula2=str(N), allow_blank=True,
                              showErrorMessage=True, errorTitle='My order', error=f'Type 1 to {N}. 1 = pay first.')
    dv_type = DataValidation(type='list', formula1=f'"{TYPES}"', allow_blank=True)
    dv_method = DataValidation(type='list', formula1='"' + ','.join(METHODS) + '"', allow_blank=False,
                               showErrorMessage=True, errorTitle='Method', error='Pick a method from the list.')
    for dv in (dv_money, dv_apr, dv_order, dv_type, dv_method):
        md.add_data_validation(dv)
    for col in 'EFHI':
        dv_money.add(f'{col}{D_TOP}:{col}{D_BOT}')
    dv_money.add(f'E{S0}')
    dv_apr.add(f'G{D_TOP}:G{D_BOT}')
    dv_order.add(f'J{D_TOP}:J{D_BOT}')
    dv_type.add(f'D{D_TOP}:D{D_BOT}')
    dv_method.add(f'E{S0 + 1}')
    md['E4'].comment = Comment('What you owed when you started your debt-free journey. Leave blank to use the balance now.', 'QuietWins')
    md['G4'].comment = Comment('Type it as a percent, for example 24.99%. It is on your statement as "APR".', 'QuietWins')
    md['I4'].comment = Comment('Only for credit cards. Used by the Credit Score method and "Card use".', 'QuietWins')
    md['J4'].comment = Comment('Only for the Custom method: 1 = pay this debt first. Blank debts go after, in list order.', 'QuietWins')
    md.freeze_panes = 'C5'
    md.sheet_view.showGridLines = False
    md.protection.sheet = True
    md.protection.formatColumns = False

    def debts(col):
        return f"'My Debts'!${col}${D_TOP}:${col}${D_BOT}"

    # =========================================================================
    # Schedule tabs
    # =========================================================================
    # A month, B date, C debts left, D extra to share, E paid, F interest, G debt left; blocks from H.
    BLOCKS = ['Start balance', 'Interest added', 'Minimum paid', 'Extra paid', 'End balance']
    B0 = 8
    SB, IB, PB, XB, EB = range(5)

    def bcol(block, k):
        return L(B0 + block * N + (k - 1))

    TABS = {}

    def schedule(name, order_col, minimums_only):
        ws = wb.create_sheet(name)
        TABS[name] = "'" + name + "'" if ' ' in name else name
        ws.sheet_properties.tabColor = T['FAINT']
        for c in range(1, B0 + 5 * N):
            ws.cell(1, c).fill = fill(T['BAND'])
            ws.cell(2, c).fill = fill(T['BAND'])
        put(ws, 'B1', f'{name}: month by month', Font(name=HEAD, size=18, bold=True, color=T['BAND_TXT']), NOWRAP)
        put(ws, 'B2', 'The full math, worked out from "My Debts". Debts are in payoff order, left to right. Nothing to type.',
            Font(name=BODY, size=9, italic=True, color=T['BAND_SUB']), NOWRAP)
        ws.row_dimensions[1].height = 30
        for col, w in zip('ABCDEFG', [7, 10, 8, 11, 11, 11, 12]):
            ws.column_dimensions[col].width = w
        for c in range(B0, B0 + 5 * N):
            ws.column_dimensions[L(c)].width = 11
        for c in range(1, B0 + 5 * N):
            for r in range(3, 10):
                ws.cell(r, c).fill = fill(T['BG'])
        labels = {4: 'Debt', 5: 'Starting balance', 6: 'Interest rate', 7: 'Minimum', 8: 'Paid off in month', 9: 'Payoff position'}
        for rr, lab in labels.items():
            put(ws, f'G{rr}', lab, font(8, True, T['MUTED']), RIGHT)
        used_row = f'(${bcol(SB, 1)}$5:${bcol(SB, N)}$5>0)'
        months_row = f'${bcol(SB, 1)}$8:${bcol(SB, N)}$8'
        for k in range(1, N + 1):
            c = bcol(SB, k)
            m = f'MATCH({k},{debts(order_col)},0)'
            ws[f'{c}4'] = (f'=IFERROR(IF(INDEX({debts("C")},{m})="","Debt "&INDEX({debts("B")},{m}),'
                           f'INDEX({debts("C")},{m})),"")')
            ws[f'{c}5'] = f'=IFERROR(INDEX({debts("F")},{m}),0)'
            ws[f'{c}6'] = f'=IFERROR(INDEX({debts("G")},{m}),0)'
            ws[f'{c}7'] = f'=IFERROR(INDEX({debts("H")},{m}),0)'
            ws[f'{c}8'] = f'=IF({c}$5>0,IF({bcol(EB, k)}{LAST}>0,9999,COUNTIF({c}{FIRST}:{c}{LAST},">0")),0)'
            ws[f'{c}9'] = (f'=IF({c}$5>0,1+SUMPRODUCT({used_row}*(({months_row}<{c}$8)'
                           f'+({months_row}={c}$8)*(COLUMN({months_row})<COLUMN({c}$8)))),"")')
            for rr, fmt in ((4, None), (5, MONEY_DASH), (6, '0.00%'), (7, MONEY_DASH), (8, '[=0]"";[>=9999]"Never";0'), (9, '0')):
                ws[f'{c}{rr}'].font = font(8, rr == 4, T['INK'] if rr == 4 else T['MUTED'])
                ws[f'{c}{rr}'].alignment = RIGHT
                if fmt:
                    ws[f'{c}{rr}'].number_format = fmt
        for col, h in zip('ABCDEFG', ['Month', 'Date', 'Debts left', 'Extra to share', 'Paid', 'Interest', 'Debt left']):
            ws[f'{col}11'] = h
        for b, bt in enumerate(BLOCKS):
            first, last = bcol(b, 1), bcol(b, N)
            ws.merge_cells(f'{first}10:{last}10')
            put(ws, f'{first}10', bt, font(9, True, 'FFFFFF'))
            ws[f'{first}10'].fill = fill(T['CYCLE'][b])
            for k in range(1, N + 1):
                ws[f'{bcol(b, k)}11'] = f'={bcol(SB, k)}$4'
        for c in range(1, B0 + 5 * N):
            cell = ws.cell(11, c)
            cell.font = font(8, True)
            cell.fill = fill(T['INPUT'])
            cell.alignment = CENTER
        ws.row_dimensions[11].height = 28
        for r in range(FIRST, LAST + 1):
            ws[f'A{r}'] = r - FIRST + 1
            ws[f'B{r}'] = f'=EDATE({START},A{r}-1)'
            ws[f'B{r}'].number_format = DATE
            ws[f'C{r}'] = f'=COUNTIF({bcol(SB, 1)}{r}:{bcol(SB, N)}{r},">0")'
            ws[f'D{r}'] = 0 if minimums_only else f'=MAX(0,ROUND({BUDGET}-SUM({bcol(PB, 1)}{r}:{bcol(PB, N)}{r}),2))'
            ws[f'E{r}'] = f'=SUM({bcol(PB, 1)}{r}:{bcol(XB, N)}{r})'
            ws[f'F{r}'] = f'=SUM({bcol(IB, 1)}{r}:{bcol(IB, N)}{r})'
            ws[f'G{r}'] = f'=SUM({bcol(EB, 1)}{r}:{bcol(EB, N)}{r})'
            for k in range(1, N + 1):
                s, i, p, x, e = (f'{bcol(b, k)}{r}' for b in range(5))
                col = bcol(SB, k)
                ws[s] = f'={col}$5' if r == FIRST else f'={bcol(EB, k)}{r - 1}'
                ws[i] = f'=IF({s}>0,ROUND(ROUND({s}*{col}$6/12,6),2),0)'
                ws[p] = f'=IF({s}>0,MIN({col}$7,ROUND({s}+{i},2)),0)'
                if minimums_only:
                    ws[x] = 0
                elif k == 1:
                    ws[x] = f'=MAX(0,ROUND(MIN(ROUND({s}+{i}-{p},2),$D{r}),2))'
                else:
                    ws[x] = (f'=MAX(0,ROUND(MIN(ROUND({s}+{i}-{p},2),'
                             f'$D{r}-SUM({bcol(XB, 1)}{r}:{bcol(XB, k - 1)}{r})),2))')
                ws[e] = f'=ROUND({s}+{i}-{p}-{x},2)'
            for c in range(4, B0 + 5 * N):
                ws.cell(r, c).number_format = MONEY_DASH
            for c in range(1, B0 + 5 * N):
                ws.cell(r, c).font = font(8, c == 7, T['MUTED'] if c < 3 else T['INK'])
                ws.cell(r, c).fill = fill(T['BG'])
        data = f'A{FIRST}:{bcol(EB, N)}{LAST}'
        ws.conditional_formatting.add(data, FormulaRule(formula=[f'$C{FIRST}=0'], font=Font(color=T['FAINT'])))
        end_rng = f'{bcol(EB, 1)}{FIRST}:{bcol(EB, N)}{LAST}'
        ws.conditional_formatting.add(end_rng, FormulaRule(
            formula=[f'AND({bcol(EB, 1)}{FIRST}=0,{bcol(SB, 1)}{FIRST}>0)'],
            fill=fill(T['OK_SOFT']), font=Font(color=T['OK'], bold=True)))
        ws.freeze_panes = f'H{FIRST}'
        ws.sheet_view.showGridLines = False
        ws.sheet_view.zoomScale = 90
        ws.protection.sheet = True
        ws.protection.formatColumns = False

    schedule('Snowball', 'L', False)
    schedule('Avalanche', 'M', False)
    schedule('Credit Score', 'N', False)
    schedule('Custom', 'O', False)
    schedule('Minimums Only', 'L', True)
    M4 = METHODS
    ALL5 = M4 + ['Minimums Only']

    def months(t):
        return f'COUNTIF({TABS[t]}!$C${FIRST}:$C${LAST},">0")'

    def paid_off(t):
        return f'{TABS[t]}!$G${LAST}=0'

    def interest(t):
        return f'SUM({TABS[t]}!$F${FIRST}:$F${LAST})'

    def total_paid(t):
        return f'SUM({TABS[t]}!$E${FIRST}:$E${LAST})'

    # =========================================================================
    # Calc (hidden helpers)
    # =========================================================================
    ca = wb.create_sheet('Calc')
    ca['A1'] = 'Helper cells for the Dashboard. Nothing to change here.'
    ca['A2'], ca['B2'] = 'Method #', f'=IF({METHOD}="Avalanche",2,IF({METHOD}="Credit Score",3,IF({METHOD}="Custom",4,1)))'
    IDX = 'Calc!$B$2'

    def pick(fn):
        return f'CHOOSE({IDX},' + ','.join(fn(t) for t in M4) + ')'

    # Per debt (rows 5..19, same rows as My Debts)
    heads = ['Slot', 'Payoff month', 'Payoff date', 'Min now', 'Extra now', 'Pay now', 'Start bal', 'Progress', 'Status', 'Has debt']
    for i, h in enumerate(heads):
        ca.cell(4, 2 + i, h)
    for i in range(N):
        r = D_TOP + i
        m = f"'My Debts'!"
        ca[f'B{r}'] = f'=IF({m}F{r}>0,CHOOSE({IDX},{m}L{r},{m}M{r},{m}N{r},{m}O{r}),"")'
        ca[f'C{r}'] = f'=IF(B{r}="","",{pick(lambda t: f"INDEX({TABS[t]}!${bcol(SB, 1)}$8:${bcol(SB, N)}$8,B{r})")})'
        ca[f'D{r}'] = f'=IF(B{r}="","",IF(C{r}>=9999,"",EDATE({START},C{r}-1)))'
        ca[f'E{r}'] = f'=IF(B{r}="",0,{pick(lambda t: f"INDEX({TABS[t]}!${bcol(PB, 1)}${FIRST}:${bcol(PB, N)}${FIRST},B{r})")})'
        ca[f'F{r}'] = f'=IF(B{r}="",0,{pick(lambda t: f"INDEX({TABS[t]}!${bcol(XB, 1)}${FIRST}:${bcol(XB, N)}${FIRST},B{r})")})'
        ca[f'G{r}'] = f'=E{r}+F{r}'
        ca[f'H{r}'] = f'=IF({m}E{r}>{m}F{r},{m}E{r},{m}F{r})'
        ca[f'I{r}'] = f'=IF(H{r}>0,1-{m}F{r}/H{r},"")'
        ca[f'J{r}'] = f'=IF(H{r}=0,"",IF({m}F{r}=0,"paid",IF(B{r}=1,"next","")))'
        ca[f'K{r}'] = f'=IF(H{r}>0,1,0)'
        ca[f'D{r}'].number_format = DATE
    # Totals and plan summary
    ca['A22'], ca['B22'] = 'Start total', f'=SUM(H{D_TOP}:H{D_BOT})'
    ca['A23'], ca['B23'] = 'Now total', f"='My Debts'!F{TR}"
    ca['A24'], ca['B24'] = 'Paid so far', '=MAX(0,B22-B23)'
    ca['A25'], ca['B25'] = 'Progress', '=IF(B22>0,B24/B22,0)'
    ca['A26'], ca['B26'] = 'Debts total', f'=SUM(K{D_TOP}:K{D_BOT})'
    ca['A27'], ca['B27'] = 'Debts paid', f'=COUNTIF(J{D_TOP}:J{D_BOT},"paid")'
    ca['A28'], ca['B28'] = 'Has debts', '=B23>0'
    ca['A29'], ca['B29'] = 'Plan paid off', '=' + pick(paid_off)
    ca['A30'], ca['B30'] = 'Plan months', '=' + pick(months)
    ca['A31'], ca['B31'] = 'Plan interest', '=' + pick(interest)
    ca['A32'], ca['B32'] = 'Plan debt-free date', f'=IF(AND(B28,B29),EDATE({START},B30-1),"")'
    ca['A33'], ca['B33'] = 'Minimums interest', '=IF(' + paid_off('Minimums Only') + ',' + interest('Minimums Only') + ',"")'
    ca['A34'], ca['B34'] = 'Interest saved', '=IF(AND(B29,ISNUMBER(B33)),B33-B31,"")'
    ca['A35'], ca['B35'] = 'Minimums months', '=IF(' + paid_off('Minimums Only') + ',' + months('Minimums Only') + ',"")'
    ca['A36'], ca['B36'] = 'Plan principal', '=B23'
    ca['A37'], ca['B37'] = 'Next debt', f'=IFERROR(INDEX(\'My Debts\'!C{D_TOP}:C{D_BOT},MATCH(1,B{D_TOP}:B{D_BOT},0)),"")'
    # Donut data
    ca['D22'], ca['E22'] = 'Paid', '=B24'
    ca['D23'], ca['E23'] = 'Left', '=B23'
    ca['D25'], ca['E25'] = 'Debt', '=B23'
    ca['D26'], ca['E26'] = 'Interest', '=IF(B29,B31,0)'
    # Per method summary rows 40..44: name, months, paid off, interest, total paid, date
    for j, t in enumerate(ALL5):
        r = 40 + j
        ca[f'A{r}'] = t
        ca[f'B{r}'] = '=' + months(t)
        ca[f'C{r}'] = '=' + paid_off(t)
        ca[f'D{r}'] = '=' + interest(t)
        ca[f'E{r}'] = '=' + total_paid(t)
        ca[f'F{r}'] = f'=IF(AND(B28,C{r}),EDATE({START},B{r}-1),"")'
        ca[f'G{r}'] = f'=IF(C{r},D{r},"")'   # for the interest bar chart
        ca[f'F{r}'].number_format = DATE
    # Month table for charts: rows 50.. (month 0..CHART_MONTHS)
    ca['A49'], ca['B49'], ca['C49'] = 'Month', 'Your plan', 'Minimums only'
    for j, t in enumerate(M4):
        ca.cell(49, 4 + j, t)
    for mo in range(CHART_MONTHS + 1):
        r = 50 + mo
        ca[f'A{r}'] = 'Now' if mo == 0 else (f'Yr {mo // 12}' if mo % 12 == 0 else ' ')
        if mo == 0:
            for c in range(2, 8):
                ca.cell(r, c, '=$B$23')
        else:
            row = FIRST + mo - 1
            ca[f'B{r}'] = '=' + pick(lambda t: f'{TABS[t]}!$G${row}')
            ca[f'C{r}'] = f"={TABS['Minimums Only']}!$G${row}"
            for j, t in enumerate(M4):
                ca.cell(r, 4 + j, f'={TABS[t]}!$G${row}')
    ca.sheet_state = 'hidden'
    C = 'Calc!'

    # =========================================================================
    # Dashboard
    # =========================================================================
    db = wb.create_sheet('Dashboard', 2)
    db.sheet_properties.tabColor = T['BAND']
    COLS = 17  # A..Q, cards in B..P
    paint(db, COLS + 1, 80)
    db.column_dimensions['A'].width = 2.5
    for c in range(2, 17):
        db.column_dimensions[L(c)].width = 9.6
    db.column_dimensions['Q'].width = 2.5
    band(db, 'Debt-Free Dashboard', 'Your whole plan at a glance. It updates by itself from "My Debts".', COLS + 1)
    put(db, 'L1', f'="✦  "&UPPER({METHOD})&" PLAN  ✦"', Font(name=BODY, size=11, bold=True, color=T['GOLD'] if theme_key == 'night' else 'E2B979'),
        RIGHT, merge='L1:P1')
    put(db, 'L2', f'="Starts "&TEXT({START},"mmmm yyyy")', Font(name=BODY, size=9, italic=True, color=T['BAND_SUB']), RIGHT, merge='L2:P2')

    def kpi(col0, label, value, note, color):
        c1, c2 = L(col0), L(col0 + 2)
        box(db, 4, col0, 7, col0 + 2)
        put(db, f'{c1}4', label, Font(name=BODY, size=8, bold=True, color=color), CENTER, merge=f'{c1}4:{c2}4')
        put(db, f'{c1}5', value, Font(name=HEAD, size=20, bold=True, color=T['INK']), CENTER, merge=f'{c1}5:{c2}6')
        put(db, f'{c1}7', note, Font(name=BODY, size=8, italic=True, color=T['MUTED']), CENTER, merge=f'{c1}7:{c2}7')

    cur = CUR
    kpi(2, 'DEBT-FREE DATE',
        f'=IF(NOT({C}B28),"Add debts",IF({C}B29,TEXT({C}B32,"mmm yyyy"),"30+ yrs"))',
        f'=IF(AND({C}B28,{C}B29),"in "&{C}B30&" months ("&TEXT({C}B30/12,"0.0")&" years)","")', T['ACCENT'])
    kpi(5, 'DEBT LEFT', f'={cur}&TEXT({C}B23,"#,##0")',
        f'="of "&{cur}&TEXT({C}B22,"#,##0")&" at the start"', T['ACCENT'])
    kpi(8, 'PAID OFF SO FAR', f'=TEXT({C}B25,"0%")',
        f'={cur}&TEXT({C}B24,"#,##0")&" gone already"', T['OK'])
    kpi(11, 'INTEREST AHEAD', f'=IF({C}B29,{cur}&TEXT({C}B31,"#,##0"),"-")',
        f'=IF(ISNUMBER({C}B34),"saves "&{cur}&TEXT({C}B34,"#,##0")&" vs minimums","")', T['ACCENT'])
    kpi(14, 'DEBTS PAID OFF', f'={C}B27&" of "&{C}B26',
        f'=IF({C}B37="","",{C}B37&" is next")', T['GOLD'])
    for r in (5, 6):
        db.row_dimensions[r].height = 20

    # Milestones (stickers that light up)
    section(db, 'B9', 'Milestones', 13)
    stones = [('25%', '✦ 25% done'), ('50%', '✦ Halfway!'), ('75%', '✦ 75% done'), ('100%', '🎉 Debt-free!'),
              ('first', '⭐ First debt gone')]
    conds = [f'{C}$B$25>=0.25', f'{C}$B$25>=0.5', f'{C}$B$25>=0.75', f'{C}$B$25>=1', f'{C}$B$27>=1']
    for j, ((key, text), cond) in enumerate(zip(stones, conds)):
        col0 = 2 + j * 3
        c1, c2 = L(col0), L(col0 + 2)
        rng_ = f'{c1}10:{c2}11'
        db.merge_cells(rng_)
        put(db, f'{c1}10', text, Font(name=BODY, size=11, bold=True, color=T['FAINT']), CENTER)
        box(db, 10, col0, 11, col0 + 2, T['BG'])
        db.conditional_formatting.add(rng_, FormulaRule(
            formula=[cond], fill=fill(T['GOLD_SOFT']), font=Font(bold=True, color=T['GOLD'] if theme_key == 'night' else '7A5418')))

    # Charts
    db.row_dimensions[13].height = 24
    section(db, 'B13', 'Paid vs left', 13)
    section(db, 'G13', 'Your plan: debt vs interest', 13)
    section(db, 'L13', 'Debt left, month by month', 13)

    def donut(rows, colors, anchor):
        ch = DoughnutChart(holeSize=62)
        ch.add_data(Reference(ca, min_col=5, min_row=rows[0], max_row=rows[1]), titles_from_data=False)
        ch.set_categories(Reference(ca, min_col=4, min_row=rows[0], max_row=rows[1]))
        s = ch.series[0]
        for idx, colr in enumerate(colors):
            pt = DataPoint(idx=idx)
            pt.graphicalProperties.solidFill = colr
            pt.graphicalProperties.line.solidFill = T['CH_BG']
            s.dPt.append(pt)
        from openpyxl.chart.label import DataLabelList
        s.dLbls = DataLabelList()
        s.dLbls.showPercent = True
        for flag in ('showVal', 'showCatName', 'showSerName', 'showLegendKey', 'showLeaderLines'):
            setattr(s.dLbls, flag, False)
        cpw = CharacterProperties(solidFill='FFFFFF', sz=1000, b=True)
        s.dLbls.txPr = RichText(p=[Paragraph(pPr=ParagraphProperties(defRPr=cpw), endParaRPr=cpw)])
        ch.legend.position = 'b'
        ch.legend.overlay = False
        chart_text(ch, axes=False)
        ch.width, ch.height = 8.6, 8.6
        db.add_chart(ch, anchor)

    for rr in range(14, 28):
        db.row_dimensions[rr].height = 18
    donut((22, 23), [T['CH'][0], T['CH'][1]], 'B14')
    donut((25, 26), [T['CH'][2], T['CH'][3]], 'G14')
    lc = LineChart()
    lc.add_data(Reference(ca, min_col=2, max_col=3, min_row=49, max_row=50 + CHART_MONTHS), titles_from_data=True)
    lc.set_categories(Reference(ca, min_col=1, min_row=50, max_row=50 + CHART_MONTHS))
    for s, colr, w in zip(lc.series, (T['CH'][0], T['CH'][4]), (38100, 19050)):
        s.graphicalProperties.line.solidFill = colr
        s.graphicalProperties.line.width = w
        s.smooth = False
    lc.y_axis.numFmt = '#,##0'
    lc.y_axis.majorGridlines = None
    lc.x_axis.tickLblSkip = 12
    lc.x_axis.tickMarkSkip = 12
    lc.x_axis.noMultiLvlLbl = True
    lc.x_axis.delete = False
    lc.y_axis.delete = False
    lc.legend.position = 'b'
    lc.legend.overlay = False
    chart_text(lc)
    lc.width, lc.height = 11.4, 8.6
    db.add_chart(lc, 'L14')

    # Debt cards
    CARD0 = 31
    section(db, f'B{CARD0 - 1}', 'Your debts', 13)
    put(db, f'F{CARD0 - 1}', 'One card per debt, in your list order. "#1" is the debt your extra money goes to now.',
        font(9, color=T['MUTED'], italic=True), LEFT, merge=f'F{CARD0 - 1}:P{CARD0 - 1}')
    m = "'My Debts'!"
    for i in range(N):
        r_my = D_TOP + i
        col0 = 2 + (i % 5) * 3
        r0 = CARD0 + (i // 5) * 8
        c1, c2 = L(col0), L(col0 + 2)
        has = f'{C}$H${r_my}>0'
        box(db, r0, col0, r0 + 6, col0 + 2)
        head = f'{c1}{r0}:{c2}{r0}'
        put(db, f'{c1}{r0}', f'=IF({has},{m}C{r_my},"+ add a debt")', Font(name=BODY, size=10, bold=True, color='FFFFFF'), CENTER, merge=head)
        for c in range(col0, col0 + 3):
            db.cell(r0, c).fill = fill(T['CYCLE'][i % 5])
        db.conditional_formatting.add(head, FormulaRule(formula=[f'NOT({has})'], fill=fill(T['CARD']), font=Font(color=T['FAINT'], italic=True)))
        db.row_dimensions[r0].height = 22
        put(db, f'{c1}{r0 + 1}',
            f'=IF({has},TEXT({m}G{r_my},"0.0%")&" APR"&IF({C}$B${r_my}="","","  ·  #"&{C}$B${r_my}),"")',
            font(8, color=T['MUTED']), CENTER, merge=f'{c1}{r0 + 1}:{c2}{r0 + 1}')
        put(db, f'{c1}{r0 + 2}', f'=IF({has},IF({m}F{r_my}=0,"PAID OFF","PAID OFF BY"),"")',
            Font(name=BODY, size=7, bold=True, color=T['ACCENT']), CENTER, merge=f'{c1}{r0 + 2}:{c2}{r0 + 2}')
        put(db, f'{c1}{r0 + 3}',
            f'=IF({has},IF({m}F{r_my}=0,"🎉 Done!",IF({C}$D${r_my}="","30+ years",TEXT({C}$D${r_my},"mmm yyyy"))),"")',
            Font(name=HEAD, size=13, bold=True, color=T['INK']), CENTER, merge=f'{c1}{r0 + 3}:{c2}{r0 + 3}')
        put(db, f'{c1}{r0 + 4}',
            f'=IF({has},REPT("■",ROUND({C}$I${r_my}*10,0))&REPT("□",10-ROUND({C}$I${r_my}*10,0))&"  "&TEXT({C}$I${r_my},"0%"),"")',
            Font(name=BODY, size=9, bold=True, color=T['OK']), CENTER, merge=f'{c1}{r0 + 4}:{c2}{r0 + 4}')
        put(db, f'{c1}{r0 + 5}',
            f'=IF({has},{cur}&TEXT({m}F{r_my},"#,##0")&" left of "&{cur}&TEXT({C}$H${r_my},"#,##0"),"")',
            font(8, color=T['MUTED']), CENTER, merge=f'{c1}{r0 + 5}:{c2}{r0 + 5}')
        put(db, f'{c1}{r0 + 6}',
            f'=IF({C}$J${r_my}="paid","🎉 PAID OFF",IF({C}$J${r_my}="next","⭐ FOCUS DEBT",IF(AND({has},{m}I{r_my}>0),"💳 card use "&TEXT({m}K{r_my},"0%"),"")))',
            Font(name=BODY, size=8, bold=True, color=T['GOLD']), CENTER, merge=f'{c1}{r0 + 6}:{c2}{r0 + 6}')
    # This month list
    TM = CARD0 + 3 * 8 + 1
    section(db, f'B{TM}', 'This month: pay these', 13)
    put(db, f'F{TM}', 'Your first month, in payoff order. Tick "Paid" as you go. Next month, update "Balance now" on My Debts.',
        font(9, color=T['MUTED'], italic=True), LEFT, merge=f'F{TM}:P{TM}')
    hdrs = [('B', 'E', 'Debt'), ('F', 'G', 'Minimum'), ('H', 'I', 'Extra'), ('J', 'K', 'Pay this month'),
            ('L', 'M', 'Paid? ✓'), ('N', 'P', 'Note')]
    r = TM + 1
    for a, b, h in hdrs:
        put(db, f'{a}{r}', h, font(9, True, T['ON_ACCENT']), CENTER, merge=f'{a}{r}:{b}{r}')
        for c in range(ord(a) - 64, ord(b) - 63):
            db.cell(r, c).fill = fill(T['ACCENT'])
    dv_tick = DataValidation(type='list', formula1='"✓"', allow_blank=True)
    db.add_data_validation(dv_tick)
    for i in range(N):
        rr = TM + 2 + i
        k = i + 1   # payoff position
        has = f'COUNTIF({C}$B${D_TOP}:$B${D_BOT},{k})>0'
        at = lambda col: f'INDEX({C}${col}${D_TOP}:${col}${D_BOT},MATCH({k},{C}$B${D_TOP}:$B${D_BOT},0))'
        name = f'INDEX({m}$C${D_TOP}:$C${D_BOT},MATCH({k},{C}$B${D_TOP}:$B${D_BOT},0))'
        vals = [('B', 'E', f'=IF({has},"#{k}  "&{name},"")', None, LEFT),
                ('F', 'G', f'=IF({has},{at("E")},"")', MONEY, RIGHT),
                ('H', 'I', f'=IF({has},{at("F")},"")', MONEY_DASH, RIGHT),
                ('J', 'K', f'=IF({has},{at("G")},"")', MONEY, RIGHT),
                ('L', 'M', None, None, CENTER),
                ('N', 'P', f'=IF(NOT({has}),"",IF({at("C")}=1,"🎉 last payment!",IF({at("F")}>0,"⭐ extra goes here","")))', None, LEFT)]
        for a, b, v, fmt, al in vals:
            put(db, f'{a}{rr}', v, font(10, a == 'J', T['ACCENT'] if a == 'J' else T['INK']), al, fmt, merge=f'{a}{rr}:{b}{rr}')
            for c in range(ord(a) - 64, ord(b) - 63):
                db.cell(rr, c).fill = fill(T['CARD'])
                db.cell(rr, c).border = Border(bottom=side)
        db[f'L{rr}'].protection = Protection(locked=False)
        db[f'L{rr}'].fill = fill(T['INPUT'])
        db[f'M{rr}'].fill = fill(T['INPUT'])
        db[f'L{rr}'].font = Font(name=BODY, size=12, bold=True, color=T['OK'])
        dv_tick.add(f'L{rr}')
        db.conditional_formatting.add(f'B{rr}:P{rr}', FormulaRule(formula=[f'$L{rr}="✓"'], fill=fill(T['OK_SOFT'])))
        db.conditional_formatting.add(f'B{rr}:P{rr}', FormulaRule(formula=[f'NOT({has})'], fill=fill(T['BG']), font=Font(color=T['BG'])))
    rt = TM + 2 + N
    put(db, f'B{rt}', 'Total this month', font(10, True), LEFT, merge=f'B{rt}:E{rt}')
    put(db, f'J{rt}', f'=SUM(J{TM + 2}:J{rt - 1})', font(11, True, T['ACCENT']), RIGHT, MONEY, merge=f'J{rt}:K{rt}')
    put(db, f'L{rt}', f'=COUNTIF(L{TM + 2}:L{rt - 1},"✓")&" of "&COUNT(J{TM + 2}:J{rt - 1})&" paid"',
        font(10, True, T['OK']), CENTER, merge=f'L{rt}:M{rt}')
    put(db, f'B{rt + 2}', 'QuietWinsMoney · one small step at a time ✦', Font(name=HEAD, size=10, italic=True, color=T['MUTED']),
        CENTER, merge=f'B{rt + 2}:P{rt + 2}')
    db.sheet_view.showGridLines = False
    db.protection.sheet = True
    db.protection.formatColumns = False

    # =========================================================================
    # Compare
    # =========================================================================
    cp = wb.create_sheet('Compare', 3)
    cp.sheet_properties.tabColor = T['GOLD']
    paint(cp, 18, 70)
    cp.column_dimensions['A'].width = 2.5
    for c in range(2, 17):
        cp.column_dimensions[L(c)].width = 9.6
    band(cp, 'Compare the methods', 'Same debts, same monthly budget. Pick the way that fits you on "My Debts".', 18)
    info = [
        ('Snowball', '❄', 'Smallest balance first', 'Quick wins keep you going'),
        ('Avalanche', '⛰', 'Highest interest first', 'Usually the least interest'),
        ('Credit Score', '💳', 'Fullest card first', 'Lowers card use fast'),
        ('Custom', '✎', 'Your own order', 'You decide what matters'),
        ('Minimums Only', '⏳', 'No extra, no roll-over', 'What happens if you wait'),
    ]
    for j, (t, icon, how, best) in enumerate(info):
        col0 = 2 + j * 3
        c1, c2 = L(col0), L(col0 + 2)
        r = 40 + j
        box(cp, 4, col0, 12, col0 + 2)
        put(cp, f'{c1}4', f'{icon}  {t}', Font(name=BODY, size=11, bold=True, color='FFFFFF'), CENTER, merge=f'{c1}4:{c2}4')
        for c in range(col0, col0 + 3):
            cp.cell(4, c).fill = fill(T['CYCLE'][j] if j < 4 else T['FAINT'])
        cp.row_dimensions[4].height = 26
        put(cp, f'{c1}5', how, font(8, color=T['MUTED'], italic=True), CENTER, merge=f'{c1}5:{c2}5')
        put(cp, f'{c1}6', 'DEBT-FREE BY', Font(name=BODY, size=7, bold=True, color=T['ACCENT']), CENTER, merge=f'{c1}6:{c2}6')
        put(cp, f'{c1}7', f'=IF(NOT({C}$B$28),"-",IF({C}C{r},TEXT({C}F{r},"mmm yyyy"),"30+ years"))',
            Font(name=HEAD, size=15, bold=True, color=T['INK']), CENTER, merge=f'{c1}7:{c2}7')
        put(cp, f'{c1}8', f'=IF(AND({C}$B$28,{C}C{r}),{C}B{r}&" months","")', font(9, color=T['MUTED']), CENTER, merge=f'{c1}8:{c2}8')
        put(cp, f'{c1}9', 'TOTAL INTEREST', Font(name=BODY, size=7, bold=True, color=T['ACCENT']), CENTER, merge=f'{c1}9:{c2}9')
        put(cp, f'{c1}10', f'=IF(AND({C}$B$28,{C}C{r}),{cur}&TEXT({C}D{r},"#,##0"),"-")',
            Font(name=HEAD, size=13, bold=True, color=T['INK']), CENTER, merge=f'{c1}10:{c2}10')
        put(cp, f'{c1}11', (f'=IF(AND({C}$B$28,{C}C{r},{C}$C$44),"saves "&{cur}&TEXT({C}$D$44-{C}D{r},"#,##0"),"")'
                            if j < 4 else '="the slow way"'),
            Font(name=BODY, size=9, bold=True, color=T['OK']), CENTER, merge=f'{c1}11:{c2}11')
        put(cp, f'{c1}12', best, font(8, color=T['MUTED'], italic=True), CENTER, merge=f'{c1}12:{c2}12')
        if j < 4:
            cp.conditional_formatting.add(f'{c1}5:{c2}12', FormulaRule(formula=[f'{METHOD}="{t}"'], fill=fill(T['GOLD_SOFT'])))
    put(cp, 'B13', '✦ Your chosen method is highlighted in gold.', font(9, True, T['GOLD']), LEFT, merge='B13:H13')
    cp.row_dimensions[15].height = 24
    section(cp, 'B15', 'Debt left over 10 years', 13)
    section(cp, 'K15', 'Total interest by method', 13)
    lc2 = LineChart()
    lc2.add_data(Reference(ca, min_col=3, max_col=7, min_row=49, max_row=50 + CHART_MONTHS), titles_from_data=True)
    lc2.set_categories(Reference(ca, min_col=1, min_row=50, max_row=50 + CHART_MONTHS))
    order = [4, 0, 1, 2, 3]  # series: Minimums, Snowball, Avalanche, Credit, Custom
    for s, j in zip(lc2.series, order):
        s.graphicalProperties.line.solidFill = T['FAINT'] if j == 4 else T['CYCLE'][j] if theme_key == 'blush' else T['CH'][j % 5]
        s.graphicalProperties.line.width = 19050 if j == 4 else 28575
        s.smooth = False
    lc2.y_axis.numFmt = '#,##0'
    lc2.y_axis.majorGridlines = None
    lc2.x_axis.tickLblSkip = 12
    lc2.x_axis.tickMarkSkip = 12
    lc2.x_axis.delete = False
    lc2.y_axis.delete = False
    lc2.legend.position = 'b'
    lc2.legend.overlay = False
    chart_text(lc2)
    lc2.width, lc2.height = 16, 8.2
    for rr in range(16, 33):
        cp.row_dimensions[rr].height = 18
    cp.add_chart(lc2, 'B16')
    bc = BarChart()
    bc.type = 'bar'
    bc.add_data(Reference(ca, min_col=7, min_row=40, max_row=44), titles_from_data=False)
    bc.set_categories(Reference(ca, min_col=1, min_row=40, max_row=44))
    bc.series[0].graphicalProperties.solidFill = T['CH'][0]
    bc.series[0].graphicalProperties.line.noFill = True
    bc.legend = None
    bc.y_axis.numFmt = '#,##0'
    bc.y_axis.majorGridlines = None
    bc.x_axis.delete = False
    bc.y_axis.delete = False
    bc.gapWidth = 60
    chart_text(bc)
    bc.width, bc.height = 10, 8.2
    cp.add_chart(bc, 'K16')
    # Guide
    G0 = 34
    section(cp, f'B{G0}', 'Which method is right for you?', 13)
    guide = [
        ('Snowball', 'You want to see a debt disappear soon. Small wins keep you motivated.',
         'Pays off the smallest balance first.', 'Can cost a little more interest.'),
        ('Avalanche', 'You want to pay the least interest overall and can stay patient.',
         'Saves the most money in most cases.', 'The first win can take longer.'),
        ('Credit Score', 'You plan to borrow soon (car, home) and want a better score.',
         'Brings your fullest card down first. Card use matters for your score.', 'Not always the cheapest.'),
        ('Custom', 'One debt matters most to you: a family loan, a card you want to close.',
         'You choose the order on "My Debts" (column "My order").', 'You do the thinking.'),
    ]
    for i, h in enumerate(['Method', 'Pick it if...', 'Good', 'Keep in mind']):
        a, b = [('B', 'C'), ('D', 'I'), ('J', 'M'), ('N', 'P')][i]
        put(cp, f'{a}{G0 + 1}', h, font(9, True, T['ON_ACCENT']), CENTER, merge=f'{a}{G0 + 1}:{b}{G0 + 1}')
        for c in range(ord(a) - 64, ord(b) - 63):
            cp.cell(G0 + 1, c).fill = fill(T['ACCENT'])
    for k, (t, pick_if, good, mind) in enumerate(guide):
        r = G0 + 2 + k
        for (a, b), v, f in zip([('B', 'C'), ('D', 'I'), ('J', 'M'), ('N', 'P')], [t, pick_if, good, mind],
                                [font(10, True), font(9), font(9, color=T['OK']), font(9, color=T['MUTED'])]):
            put(cp, f'{a}{r}', v, f, LEFT, merge=f'{a}{r}:{b}{r}')
            for c in range(ord(a) - 64, ord(b) - 63):
                cp.cell(r, c).fill = fill(T['CARD'])
                cp.cell(r, c).border = Border(bottom=side)
        cp.row_dimensions[r].height = 34
    cp.sheet_view.showGridLines = False
    cp.protection.sheet = True
    cp.protection.formatColumns = False

    # =========================================================================
    # Payment Tracker
    # =========================================================================
    pt = wb.create_sheet('Payment Tracker', 4)
    pt.sheet_properties.tabColor = T['OK']
    paint(pt, 12, LAST + 3)
    band(pt, 'Payment Tracker', 'Your chosen plan, month by month. Tick each month when you have paid.', 12)
    for col, w in zip('ABCDEFGHIJK', [2.5, 8, 11, 14, 12, 14, 22, 10, 30, 2.5, 2]):
        pt.column_dimensions[col].width = w
    heads = ['Month', 'Date', 'Pay this month', 'Interest', 'Debt left after', 'Progress', 'Paid? ✓', 'Sticker']
    for i, h in enumerate(heads):
        c = pt.cell(4, 2 + i, h)
        c.font = font(9, True, T['ON_ACCENT'])
        c.fill = fill(T['ACCENT'])
        c.alignment = CENTER
    pt.row_dimensions[4].height = 26
    dv_tick2 = DataValidation(type='list', formula1='"✓"', allow_blank=True)
    pt.add_data_validation(dv_tick2)
    for mo in range(1, N_MONTHS + 1):
        r = 4 + mo
        row = FIRST + mo - 1
        pt[f'B{r}'] = mo
        pt[f'C{r}'] = f'=EDATE({START},B{r}-1)'
        pt[f'D{r}'] = '=' + pick(lambda t: f'{TABS[t]}!$E${row}')
        pt[f'E{r}'] = '=' + pick(lambda t: f'{TABS[t]}!$F${row}')
        pt[f'F{r}'] = '=' + pick(lambda t: f'{TABS[t]}!$G${row}')
        prog = f'MAX(0,MIN(1,1-F{r}/{C}$B$22))'
        pt[f'G{r}'] = (f'=IF({C}$B$22>0,REPT("■",ROUND({prog}*12,0))&REPT("□",12-ROUND({prog}*12,0))'
                       f'&"  "&TEXT({prog},"0%"),"")')
        cnt = f'COUNTIF({C}$C${D_TOP}:$C${D_BOT},B{r})'
        first_name = f'INDEX(\'My Debts\'!$C${D_TOP}:$C${D_BOT},MATCH(B{r},{C}$C${D_TOP}:$C${D_BOT},0))'
        pt[f'I{r}'] = (f'=IF(AND(F{r}=0,D{r}>0),"🎉 DEBT-FREE! You did it.",IF({cnt}>0,"🎉 "&{first_name}&" paid off"'
                       f'&IF({cnt}>1," +"&({cnt}-1)&" more",""),""))')
        pt[f'C{r}'].number_format = DATE
        for col in 'DEF':
            pt[f'{col}{r}'].number_format = MONEY_DASH
        for col in 'BCDEFGHI':
            pt[f'{col}{r}'].font = font(9, col in 'DI', T['GOLD'] if col == 'I' else (T['OK'] if col == 'G' else T['INK']))
            pt[f'{col}{r}'].alignment = CENTER if col in 'BCGH' else (LEFT if col == 'I' else RIGHT)
            pt[f'{col}{r}'].fill = fill(T['CARD'])
            pt[f'{col}{r}'].border = Border(bottom=side)
        pt[f'H{r}'].fill = fill(T['INPUT'])
        pt[f'H{r}'].font = Font(name=BODY, size=12, bold=True, color=T['OK'])
        pt[f'H{r}'].protection = Protection(locked=False)
        dv_tick2.add(f'H{r}')
    body = f'B5:I{4 + N_MONTHS}'
    pt.conditional_formatting.add(body, FormulaRule(formula=['$H5="✓"'], fill=fill(T['OK_SOFT'])))
    pt.conditional_formatting.add(body, FormulaRule(formula=['AND($D5=0,$B5>1)'], fill=fill(T['BG']), font=Font(color=T['BG'])))
    pt.freeze_panes = 'B5'
    pt.sheet_view.showGridLines = False
    pt.protection.sheet = True
    pt.protection.formatColumns = False

    # =========================================================================
    # Start Here
    # =========================================================================
    st.sheet_properties.tabColor = T['GOLD']
    paint(st, 18, 60)
    st.column_dimensions['A'].width = 2.5
    for c in range(2, 17):
        st.column_dimensions[L(c)].width = 9.6
    band(st, 'Debt-Free Payoff Planner', 'QuietWinsMoney  ·  calm, ADHD-friendly money tools  ·  one small step at a time', 18)
    section(st, 'B4', 'Three steps. That is all.', 14)
    steps = [('1', 'Open "My Debts". Type each debt in a pink row: name, balance now, interest rate, minimum payment.'),
             ('2', 'Still on "My Debts": type your extra money each month and pick a method (see the guide below).'),
             ('3', 'Open the "Dashboard". Your debt-free date, this month\'s payments and every chart are ready.')]
    for k, (n, text) in enumerate(steps):
        r = 5 + k * 2
        put(st, f'B{r}', n, Font(name=HEAD, size=16, bold=True, color='FFFFFF'), CENTER, merge=f'B{r}:B{r + 1}')
        st[f'B{r}'].fill = fill(T['CYCLE'][k])
        st[f'B{r + 1}'].fill = fill(T['CYCLE'][k])
        put(st, f'C{r}', text, font(11), LEFT, merge=f'C{r}:P{r + 1}')
        box(st, r, 3, r + 1, 16)
        st[f'C{r}'].alignment = Alignment(horizontal='left', vertical='center', wrap_text=True, indent=1)
    section(st, 'B12', 'What is inside', 14)
    tabs = [('📋 My Debts', 'The only tab you type in. Up to 15 debts and 4 settings.'),
            ('✨ Dashboard', 'Debt-free date, totals, 2 donut charts, debt-left chart, milestones, a card per debt and this month\'s list.'),
            ('⚖ Compare', 'All 4 methods and "minimums only" side by side, with charts and a guide.'),
            ('✓ Payment Tracker', 'Your plan month by month. Tick each month. Stickers show when a debt is paid off.'),
            ('🔒 Method tabs', 'Snowball, Avalanche, Credit Score, Custom, Minimums Only: the full math for 30 years. Locked so nothing breaks.')]
    for k, (t, d) in enumerate(tabs):
        r = 13 + k
        put(st, f'B{r}', t, font(10, True, T['ACCENT']), LEFT, merge=f'B{r}:D{r}')
        put(st, f'E{r}', d, font(10), LEFT, merge=f'E{r}:P{r}')
        st.row_dimensions[r].height = 20
    section(st, 'B19', 'Pick your method', 14)
    for j, (t, icon, how, best) in enumerate(info[:4]):
        col0 = 2 + j * 4 - (1 if j else 0) * 0
        col0 = [2, 6, 10, 14][j]
        c1, c2 = L(col0), L(col0 + 2)
        box(st, 20, col0, 24, col0 + 2)
        put(st, f'{c1}20', f'{icon}  {t}', Font(name=BODY, size=11, bold=True, color='FFFFFF'), CENTER, merge=f'{c1}20:{c2}20')
        for c in range(col0, col0 + 3):
            st.cell(20, c).fill = fill(T['CYCLE'][j])
        st.row_dimensions[20].height = 26
        put(st, f'{c1}21', how, font(10, True), CENTER, merge=f'{c1}21:{c2}22')
        put(st, f'{c1}23', best, font(9, color=T['MUTED'], italic=True), CENTER, merge=f'{c1}23:{c2}24')
    section(st, 'B26', 'Colours', 14)
    keys = [(T['INPUT'], 'Pink cells are yours to type in. Nothing else needs typing.'),
            (T['OK_SOFT'], 'Green shows progress: paid-off debts, ticked payments, money saved.'),
            (T['GOLD_SOFT'], 'Gold marks milestones and your chosen method.')]
    for k, (colr, text) in enumerate(keys):
        r = 27 + k
        st[f'B{r}'].fill = fill(colr)
        st[f'B{r}'].border = BOX
        put(st, f'C{r}', text, font(10), LEFT, merge=f'C{r}:P{r}')
    section(st, 'B31', 'Good to know', 14)
    notes = [
        'The planner opens with example debts so you can see how it works. Type over them, or clear a row to remove a debt.',
        'Balance, interest rate (APR) and minimum payment are on your statement or in your lender\'s app. Type the rate as a percent, like 24.99%.',
        'Update "Balance now" once a month, after you pay. Keep "Starting balance" the same: that is how your progress is measured.',
        'Each month interest is added first, then every debt gets its minimum. Your extra goes to the first debt in your order. '
        'When a debt is paid off, its minimum rolls over to the next one in the same month.',
        'Your lender may round or date interest a little differently, so treat the dates as a close guide.',
        'Works in Google Sheets (free: upload to Google Drive, then open with Google Sheets), Microsoft Excel and Apple Numbers.',
        'Formula tabs are locked with no password, so nothing breaks by accident.',
        'This planner is for planning only and is not financial advice.',
    ]
    for k, text in enumerate(notes):
        r = 32 + k
        put(st, f'B{r}', '✦', font(10, True, T['GOLD']), CENTER)
        put(st, f'C{r}', text, font(10), LEFT, merge=f'C{r}:P{r}')
        st.row_dimensions[r].height = 30 if len(text) > 110 else 18
    put(st, 'B41', 'Questions? Message us on Etsy. We are happy to help.  ·  The QuietWins Studio',
        Font(name=HEAD, size=10, italic=True, color=T['MUTED']), CENTER, merge='B41:P41')
    st.sheet_view.showGridLines = False
    st.protection.sheet = True

    # Tab order: Start Here, My Debts, Dashboard, Compare, Payment Tracker, schedules, Calc
    wb.active = 2
    for ws in wb.worksheets:
        ws.sheet_view.tabSelected = ws.title == 'Dashboard'
    wb.save(out)
    print(out)
    return dict(debt_rows=(D_TOP, D_BOT), extra=f'E{S0}', method=f'E{S0 + 1}', settings_row=S0)


LAYOUT = None
if __name__ == '__main__':
    keys = sys.argv[1:] or list(THEMES)
    for k in keys:
        LAYOUT = build(k)
    print(LAYOUT)
