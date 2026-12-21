"""
build_tracker.py: makes the Cozy Library Book Tracker (QuietWinsMoney, product 4)

    python3 build_tracker.py                     # buyer copy, Blush theme, example books
    python3 build_tracker.py --theme night       # buyer copy, Night theme
    python3 build_tracker.py --empty             # blank buyer copy (lists only, no books)
    python3 build_tracker.py --today 2027-10-20 --shots --out x.xlsx   # mockups

You type each book ONCE on the Library tab. Everything else (dashboard, shelves, cover gallery,
book page, series, TBR jar, wishlist, calendar, year in books, challenge) reads from there.
Covers: paste a cover image link, or type the ISBN and the cover comes from Open Library.

Sorting and filtering use integer keys on the hidden Engine tab + SMALL + MATCH (no FILTER,
SORT or UNIQUE), so one file works in Google Sheets, Excel and LibreOffice. Conditional
formatting only looks at cells on its own tab (Google Sheets needs that).
"""
import argparse
import datetime as dt
from PIL import Image as PILImage
import os
import random

from openpyxl import Workbook
from openpyxl.chart import BarChart, DoughnutChart, Reference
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
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter as L, column_index_from_string as CI
from openpyxl.utils.cell import coordinate_to_tuple
from openpyxl.utils.units import cm_to_EMU
from openpyxl.worksheet.datavalidation import DataValidation

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--theme', choices=['blush', 'night', 'moonlit'], default='blush')
ap.add_argument('--today', help='pretend today is YYYY-MM-DD (mockups and tests only)')
ap.add_argument('--empty', action='store_true', help='blank buyer copy: lists only, no books')
ap.add_argument('--shots', action='store_true', help='cover cells show a marker, one printed page per tab')
ap.add_argument('--out')
ap.add_argument('--books-json', help='also write the example books (title, author, genre) to this JSON file')
args = ap.parse_args()
MOON = args.theme == 'moonlit'      # premium dark edition: own name, candle-gold palette, Monthly Goals tab
NAME = 'Moonlit-Library-Book-Tracker' if MOON else 'Cozy-Library-Book-Tracker'
OUT = args.out or os.path.join(HERE, NAME + ('-Night' if args.theme == 'night' else '') + ('-Blank' if args.empty else '') + '.xlsx')
YEAR = 2027
TODAY = dt.date.fromisoformat(args.today) if args.today else None

# ---- Palette (QuietWinsMoney: blush, rose, plum; no dark green) --------------------------------
if args.theme == 'blush':
    P = dict(bg='FBF4F2', card='FFFFFF', ink='2E1F2A', muted='7A6470', line='EEDFDB', brand='A3506B', brandInk='7E3550',
             title='7E3550', input='FFFFFF', auto='F8EEEC', head='6F4FA0', headInk='FFFFFF',
             rose='F8DCDC', roseInk='8E3B55', mint='DDF1EA', mintInk='076A5A', sand='FBF0D6', sandInk='8A5300',
             lav='ECE4F8', lavInk='5B3F96', sky='E2EEF5', skyInk='245F7E', peach='FCE6DC', peachInk='9A4A2A',
             plum='7A5BB0', wall='F1E8F7', wood='C9A08A', woodDark='A57D69', woodLight='DDBCA6', cover='E2D2F4',
             coverInk='5B3F96', lbl='FFFFFF', bar='A3506B', grey='C9B9BE', today='F9C9D4')
    CHART = ['C76B8A', '9C7FD6', 'E8A0B4', '7FB3CC', 'C9B6E8', 'E3B76B', 'F2A58A', 'B58DB6']
elif MOON:   # deep navy, dusty blue, soft lavender, warm cream, blush pink: v3, brighter jewel tones
    P = dict(bg='131A33', card='1C2448', ink='FBF6EE', muted='B9BEDA', line='26305C', brand='FF9EC4', brandInk='FFC9DD',
             title='FF9EC4', input='1C2448', auto='172040', head='C3A8FF', headInk='131A33',
             rose='5C2654', roseInk='FFB8D4', mint='17505A', mintInk='8FF0D4', sand='5A4424', sandInk='FFE09A',
             lav='3F3290', lavInk='D9CCFF', sky='1B4683', skyInk='A8D4FF', peach='633036', peachInk='FFC2AE',
             plum='A8D4FF', wall='18204A', wood='3A3F78', woodDark='282C5C', woodLight='5058A0', cover='3B3466',
             coverInk='FFE09A', lbl='131A33', bar='FF9EC4', grey='4A5078', today='6A3570')
    CHART = ['FF9EC4', '8EC5FF', 'C3A8FF', 'FFD98A', '7FE0C3', 'FFAA8F', 'A0E3FF', 'E8B3FF']
else:
    P = dict(bg='1E1928', card='2A2337', ink='F5EEF6', muted='C0B1C9', line='3D3350', brand='F2A7BC', brandInk='F7C6D3',
             title='F2A7BC', input='2A2337', auto='241E30', head='B9A6EE', headInk='1E1928',
             rose='4A2A3E', roseInk='F7B3C6', mint='24424E', mintInk='A6E3EC', sand='4A3B22', sandInk='F5CF8A',
             lav='3A3058', lavInk='D3C4FA', sky='22394A', skyInk='A6D3EC', peach='4A3029', peachInk='F7BFA6',
             plum='B9A6EE', wall='2B2340', wood='5E4656', woodDark='45323F', woodLight='76596B', cover='43345A',
             coverInk='D3C4FA', lbl='1E1928', bar='F2A7BC', grey='5A4C5E', today='6B3A4E')
    CHART = ['F2A7BC', 'B9A6EE', 'C76B8A', '8FC5E0', 'D7A9D6', 'F2CB7E', 'F4B59C', '9C86CF']
SPINES = ['E8A0B4', 'C9B6E8', 'A9CBE0', 'A8D8C6', 'F3D08E', 'F4B9A0', 'B79BDC', 'F6C6D0']
SPINE_DARK = ['C76B8A', '9C7FD6', '7FA8C4', '7DB8A2', 'D9AE5E', 'D98F72', '8E6CC0', 'D99AAE']   # headband / stripes
SPINE_INK = '3A2834'
if MOON:   # jewel tones by candlelight
    SPINES = ['FF9EC4', '8EC5FF', 'C3A8FF', 'FFE08F', '86E8C8', 'FFB49E', '9DAEFF', 'F5B0EA']
    SPINE_DARK = ['E86A9C', '5A9EEB', '9C79F0', 'E8BE4F', '4FC9A2', 'EE8466', '6C7FE8', 'D97ACB']
    SPINE_INK = '1D2440'
HEAD, BODY = 'Georgia', 'Arial'

R0, R1 = 7, 1006            # Library data rows
NB = R1 - R0 + 1


def fill(c):
    return PatternFill('solid', start_color=c, end_color=c)


def font(size=10, bold=False, color=None, name=BODY, italic=False):
    return Font(name=name, size=size, bold=bold, italic=italic, color=color or P['ink'])


side = Side(style='thin', color=P['line'])
BOX = Border(left=side, right=side, top=side, bottom=side)
DATE = 'mmm d, yyyy'
LEFT = Alignment(horizontal='left', vertical='center', wrap_text=True)
LEFT1 = Alignment(horizontal='left', vertical='center', wrap_text=False, shrink_to_fit=True)
CENTER = Alignment(horizontal='center', vertical='center', wrap_text=True)
TOPL = Alignment(horizontal='left', vertical='top', wrap_text=True)
BOTC = Alignment(horizontal='center', vertical='bottom', wrap_text=True)

wb = Workbook()


def q(name):
    return f"'{name}'" if any(ch in name for ch in " &-'") else name


TABN = [0]


def sheet(name, tab, widths, rows=60, cols=None, zoom=100):
    ws = wb.worksheets[0] if wb.worksheets[0].title == 'Sheet' else wb.create_sheet(name)
    ws.title = name
    TABN[0] += 1
    ws.sheet_properties.tabColor = tab if tab != P['brand'] else (P['brand'] if TABN[0] % 2 else P['plum'])
    ws.sheet_view.showGridLines = False
    ws.sheet_view.zoomScale = zoom
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[L(i)].width = w
    for r in range(1, rows + 1):
        for c in range(1, (cols or len(widths) + 1) + 1):
            ws.cell(r, c).fill = fill(P['bg'])
            ws.cell(r, c).font = font()
    return ws


def put(ws, ref, value=None, f=None, bg=None, al=None, fmt=None, border=False, merge=None):
    if merge:
        ws.merge_cells(f'{ref}:{merge}')
    c = ws[ref]
    if value is not None:
        c.value = value
    c.font = f or font()
    if bg:
        c.fill = fill(bg)
        if merge:
            for row in ws[f'{ref}:{merge}']:
                for x in row:
                    x.fill = fill(bg)
    c.alignment = al or LEFT
    if fmt:
        c.number_format = fmt
    if border:
        c.border = BOX
    return c


def paint(ws, rng, bg):
    for row in ws[rng]:
        for x in row:
            x.fill = fill(bg)


def title(ws, text, sub, col='B', size=26):
    ws[f'{col}1'] = text
    ws[f'{col}1'].font = Font(name=HEAD, size=size, italic=True, bold=True, color=P['title'])
    ws[f'{col}1'].alignment = Alignment(vertical='bottom')
    ws.row_dimensions[1].height = 44
    ws[f'{col}2'] = sub
    ws[f'{col}2'].font = font(10.5, color=P['muted'], italic=True)
    ws.row_dimensions[2].height = 20


BANDS = {}


def band(ws, row, text, c1, c2, bg=None, ink=None, size=13, height=28):
    """Section heading strip. Without a colour, strips take turns: rose, then lavender."""
    if bg is None:
        n = BANDS[ws.title] = BANDS.get(ws.title, -1) + 1
        if MOON:
            bg, ink = [(P['rose'], P['roseInk']), (P['sky'], P['skyInk']), (P['lav'], P['lavInk']), (P['sand'], P['sandInk'])][n % 4]
        else:
            bg, ink = (P['rose'], P['brandInk']) if n % 2 == 0 else (P['lav'], P['lavInk'])
    if MOON and isinstance(text, str):
        g = ['❀ ', '☾ ', '✦ ', '♡ '][BANDS.get(ws.title, 0) % 4]
        text = f'="{g}"&' + text[1:] if text.startswith('=') else g + text
    put(ws, f'{c1}{row}', text, Font(name=HEAD, size=size, bold=True, italic=True, color=ink or P['brandInk']),
        bg, Alignment(vertical='center', indent=1), merge=f'{c2}{row}')
    ws.row_dimensions[row].height = height


def dv_list(ws, formula, ref, prompt=None, strict=True):
    dv = DataValidation(type='list', formula1=formula, allow_blank=True)
    if prompt:
        dv.promptTitle, dv.prompt, dv.showInputMessage = 'Pick one', prompt, True
    dv.showErrorMessage = strict
    ws.add_data_validation(dv)
    dv.add(ref)


def dv_date(ws, ref):
    dv = DataValidation(type='date', operator='greaterThan', formula1='36526', allow_blank=True)
    dv.error, dv.errorTitle, dv.showErrorMessage = 'Type a date, for example 3/14/2027.', 'Date', True
    ws.add_data_validation(dv)
    dv.add(ref)


def cf(ws, rng, formula, bg=None, ink=None, bold=None):
    kw = {}
    if bg:
        kw['fill'] = fill(bg)
    if ink or bold:
        kw['font'] = Font(color=ink, bold=bold)
    ws.conditional_formatting.add(rng, FormulaRule(formula=[formula], stopIfTrue=False, **kw))


def hide_row(ws, r):
    ws.row_dimensions[r].hidden = True
    ws.row_dimensions[r].height = 2


# ---- Charts (same calm look as product 3) ------------------------------------------------------
def _cp(size, color, bold=False, face=BODY):
    return CharacterProperties(sz=int(size * 100), b=bold, solidFill=ColorChoice(srgbClr=color), latin=DFont(typeface=face))


def txpr(size=9, color=None, bold=False, face=BODY):
    cp = _cp(size, color or P['muted'], bold, face)
    return RichText(p=[Paragraph(pPr=ParagraphProperties(defRPr=cp), endParaRPr=cp)])


def style_chart(ch, text):
    cp = _cp(12, P['title'], True, HEAD)
    ch.title = Title(tx=Text(rich=RichText(p=[Paragraph(pPr=ParagraphProperties(defRPr=cp), r=[RegularTextRun(rPr=cp, t=text)])])), overlay=False)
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


def place(ws, ch, ref, w_cm, h_cm):
    row, col = coordinate_to_tuple(ref)
    ch.width, ch.height = w_cm, h_cm
    a = OneCellAnchor()
    a._from = AnchorMarker(col=col - 1, colOff=cm_to_EMU(0.15), row=row - 1, rowOff=cm_to_EMU(0.1))
    a.ext = XDRPositiveSize2D(cm_to_EMU(w_cm), cm_to_EMU(h_cm))
    ch.anchor = a
    ws.add_chart(ch)


def bars(ref_cats, ref_vals, text, color, sheet_, gap=60):
    ch = BarChart()
    ch.type = 'col'
    ch.add_data(ref_vals, titles_from_data=False)
    ch.set_categories(ref_cats)
    ch.legend = None
    ch.gapWidth = gap
    s = ch.series[0]
    s.graphicalProperties.solidFill = color
    s.graphicalProperties.line.solidFill = color
    ch.dataLabels = DataLabelList()
    ch.dataLabels.showVal = True
    for a in ('showPercent', 'showCatName', 'showSerName', 'showLegendKey'):
        setattr(ch.dataLabels, a, False)
    ch.dataLabels.txPr = txpr(8.5, P['ink'], True)
    ch.dataLabels.numFmt = '#,##0'
    style_chart(ch, text)
    ch.y_axis.numFmt = '0'
    return ch


def donut(ref_cats, ref_vals, text, colors):
    ch = DoughnutChart()
    ch.add_data(ref_vals, titles_from_data=False)
    ch.set_categories(ref_cats)
    ch.holeSize = 55
    s = ch.series[0]
    for i, c in enumerate(colors):
        pt = DataPoint(idx=i)
        pt.graphicalProperties.solidFill = c
        pt.graphicalProperties.line.solidFill = P['card']
        s.dPt.append(pt)
    ch.dataLabels = DataLabelList()
    ch.dataLabels.showVal = True
    for a in ('showPercent', 'showCatName', 'showSerName', 'showLegendKey', 'showLeaderLines'):
        setattr(ch.dataLabels, a, False)
    ch.dataLabels.txPr = txpr(9, P['lbl'], True)
    style_chart(ch, text)
    ch.legend.position = 'r'
    return ch


# ---- Library columns ---------------------------------------------------------------------------
COLS = [  # key, header, width, kind (in = you type, auto = formula)
    ('num', '#', 4.5, 'auto'), ('cover', 'Cover', 9, 'auto'), ('title', 'Title', 30, 'in'), ('author', 'Author', 20, 'in'),
    ('series', 'Series', 18, 'in'), ('sno', 'Book #', 6.5, 'in'), ('sof', 'of', 5, 'in'), ('genre', 'Genre', 16, 'in'),
    ('trope', 'Trope / mood', 18, 'in'), ('format', 'Format', 11, 'in'), ('pages', 'Pages', 7.5, 'in'),
    ('hours', 'Audio hours', 8, 'in'), ('own', 'Own it?', 15, 'in'), ('start', 'Started', 12.5, 'in'),
    ('finish', 'Finished', 12.5, 'in'), ('dnf', 'DNF?', 6, 'in'), ('status', 'Status', 10, 'auto'),
    ('rating', 'Rating', 7.5, 'in'), ('stars', 'Stars', 11, 'auto'), ('spice', 'Spice', 6.5, 'in'),
    ('peppers', 'Spice', 11, 'auto'), ('fav', '♥', 5, 'in'), ('pread', 'Pages read', 8, 'in'),
    ('prog', 'Progress', 15, 'auto'), ('days', 'Days', 6.5, 'auto'), ('price', 'Price', 9, 'in'),
    ('release', 'Release date', 12.5, 'in'), ('ret', 'Return by', 12.5, 'in'), ('link', 'Buy link', 18, 'in'),
    ('isbn', 'ISBN', 16, 'in'), ('clink', 'Cover image link', 18, 'in'), ('quote', 'Favorite quote', 36, 'in'),
    ('review', 'My review / notes', 44, 'in'), ('url', 'url', 10, 'auto')]
LC = {k: L(i + 2) for i, (k, *_r) in enumerate(COLS)}   # key -> column letter (starts at B)


def rng(k):
    return f"Library!${LC[k]}${R0}:${LC[k]}${R1}"


def ix(k, p):
    return f'INDEX({rng(k)},{p})'


def cover(p, big=False):
    """Cover cell for position p (1..1000 in the Library, or "" for none)."""
    if args.shots:
        return f'=IF({p}="","","⟦"&{p}&"⟧")'
    url = ix('url', p)
    if big:
        url = f'SUBSTITUTE({url},"-M.jpg","-L.jpg")'
    t = ix('title', p)
    return f'=IF({p}="","",IF({ix("url", p)}="",{t},IFERROR(_xlfn.IMAGE({url}),{t})))'


def cover_style(ws, ref, merge=None, size=9):
    """Cover cell: page colour when empty, a pastel title card when there is a book (the image covers it)."""
    put(ws, ref, None, Font(name=HEAD, size=size, italic=True, bold=True, color=P['coverInk']), None, CENTER, merge=merge)
    gap = Side(style='thick', color=P['bg'])
    for row in ws[f'{ref}:{merge}' if merge else f'{ref}:{ref}']:
        for x in row:
            x.border = Border(left=gap, right=gap, top=gap, bottom=gap)
    cf(ws, f'{ref}:{merge}' if merge else ref, f'LEN({ref.replace("$", "")})>0', P['cover'])


def stars(x):
    return f'IF(IFERROR({x}*1,0)=0,"",REPT("★",INT({x}))&IF({x}-INT({x})>=0.5,"½","")&REPT("☆",5-ROUNDUP({x},0)))'


def peppers(x):
    return f'IF(IFERROR({x}*1,0)=0,"",REPT("🌶",{x}))'


# Engine columns (hidden tab, rows R0..R1 line up with the Library)
EN = {}
for i, k in enumerate(['has', 'fyear', 'status', 'dash', 'gal', 'sh0', 'sh1', 'sh2', 'sh3', 'sh4', 'readidx', 'jar', 'wish',
                       'lastfin', 'ser', 'serkey', 'wrap', 'wrapcov', 'days', 'tbridx', 'fast', 'long', 'short', 'wfav',
                       'dfav', 'dauth', 'wauth', 'wspice', 'rate', 'dpages', 'dhours', 'wpages', 'whours', 'dmonth',
                       'wmonth', 'color', 'height', 'quoteidx'] + (['mb', 'mbr'] if MOON else [])):
    EN[k] = L(i + 1)


def er(k):
    return f"Engine!${EN[k]}${R0}:${EN[k]}${R1}"


def pos_small(k, n):
    return f'=IFERROR(MATCH(SMALL({er(k)},{n}),{er(k)},0),"")'


def pos_index(k, n):
    return f'=IFERROR(MATCH({n},{er(k)},0),"")'


# ---- Lists (hidden) and named cells ------------------------------------------------------------
MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
STATUSES = ['Read', 'Reading', 'TBR', 'Wishlist', 'DNF']
SORTS = ['Newest added', 'Recently finished', 'Top rated', 'Spiciest', 'Title A–Z', 'Author A–Z']
SHOWS = ['Read this year', 'All read', 'Favorites ♥', '5-star reads', 'Reading now', 'TBR', 'Wishlist', 'DNF', 'Everything']
GENRES = ['Romance', 'Romantasy', 'Fantasy', 'Mystery', 'Thriller', 'Horror', 'Gothic', 'Classic', 'Literary Fiction',
          'Historical Fiction', 'Adventure', 'Sci-Fi', 'Contemporary', 'Young Adult', "Children's", 'Cozy', 'Non-fiction',
          'Memoir', 'Poetry', 'Graphic Novel']
TROPES = ['Enemies to lovers', 'Friends to lovers', 'Slow burn', 'Second chance', 'Forced proximity', 'Fake dating',
          'Grumpy x sunshine', 'Found family', 'Forbidden love', 'Love triangle', 'Only one bed', 'Marriage of convenience',
          'Chosen one', 'Morally grey', 'Secret identity', 'Revenge', 'Heist', 'Locked room', 'Small town', 'Cozy village',
          'Haunted house', 'Time travel', 'Dark academia', 'Coming of age', 'Unreliable narrator', 'Quest', 'Royalty',
          'Dragons', 'Fae', 'Vampires', 'Witches', 'Sisters', 'Detective duo', 'Book club pick']
FORMATS = ['Physical', 'Ebook', 'Kindle', 'Audiobook']
OWNS = ['Own it', 'Library', 'Borrowed', 'Kindle Unlimited', 'Audio app', 'Want to buy']

ls = sheet('Lists', P['grey'], [16] * 16, rows=45)
heads = ['Status', 'Status filter', 'Year', 'Rating', 'Spice', 'Sort', 'Shelf shows', 'Month', 'Yes', 'Min stars', 'Hearts',
         'Genre filter', 'Format filter', 'Jar genre', 'Shelf genre', 'Today']
for i, h in enumerate(heads):
    ls.cell(1, i + 1, h).font = font(bold=True)
lists = {
    'A': STATUSES, 'B': ['All'] + STATUSES, 'C': ['All'] + [str(y) for y in range(2024, 2033)],
    'D': [5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1, 0.5], 'E': [0, 1, 2, 3, 4, 5], 'F': SORTS, 'G': SHOWS, 'H': MONTHS,
    'I': ['Yes'], 'J': [0, 1, 2, 3, 3.5, 4, 4.5, 5], 'K': ['Everything', 'Only ♥']}
for col, vals in lists.items():
    for i, v in enumerate(vals):
        ls[f'{col}{i + 2}'] = v
for col, first, src in (('L', 'All', 'B'), ('N', 'Any', 'B'), ('O', 'All', 'B')):
    ls[f'{col}2'] = first
    for i in range(20):
        ls[f'{col}{i + 3}'] = f'=IF(Setup!${src}${13 + i}="","",Setup!${src}${13 + i})'
ls['M2'] = 'All'
for i in range(6):
    ls[f'M{i + 3}'] = f'=IF(Setup!$F${13 + i}="","",Setup!$F${13 + i})'
ls['P2'] = TODAY.isoformat() if TODAY else '=TODAY()'
if TODAY:
    ls['P2'] = dt.datetime(TODAY.year, TODAY.month, TODAY.day)
ls['P2'].number_format = DATE
TODAY_ = 'Lists!$P$2'
LST = {k: f'Lists!${c}$2:${c}${n + 1}' for k, c, n in (('status', 'A', 5), ('statusf', 'B', 6), ('year', 'C', 10), ('rating', 'D', 10),
                                                      ('spice', 'E', 6), ('sort', 'F', 6), ('show', 'G', 9), ('month', 'H', 12),
                                                      ('yes', 'I', 1), ('minstar', 'J', 8), ('heart', 'K', 2), ('genref', 'L', 21),
                                                      ('formatf', 'M', 7), ('jarg', 'N', 21), ('shelfg', 'O', 21))}
ls.sheet_state = 'hidden'

SY = 'Setup!$C$4'      # tracker year
GOAL = 'Setup!$C$5'
DAILY = 'Setup!$C$6'
CUR = 'Setup!$C$7'
LIBNAME = 'Setup!$C$8'
DY = 'Dashboard!$P$2'  # dashboard year
WY = "'Year in Books'!$P$2"

# =================================================================================================
# Start Here
# =================================================================================================
st = sheet('Start Here', P['brand'], [3, 9.5, 128, 3], rows=48)
put(st, 'B1', '=' + LIBNAME, Font(name=HEAD, size=30, italic=True, bold=True, color=P['title']), al=Alignment(vertical='bottom'), merge='C1')
st.row_dimensions[1].height = 50
put(st, 'B2', 'Your book tracker, reading journal and digital bookshelf in one file.  Type each book once: everything else fills in by itself.',
    font(11, color=P['muted'], italic=True), merge='C2')
st.row_dimensions[2].height = 22
steps = [
    ('1', 'Make it yours', 'Open Setup. Name your library, pick the year, set your reading goal and your daily pages. Edit the genre and trope lists if you like.'),
    ('2', 'Add your books', 'Open Library. One row per book: title and author, then whatever you want (genre, format, dates, rating, spice, quote, review). Grey columns fill in by themselves.'),
    ('3', 'Covers', 'Type the ISBN (on the back of the book, or on its store page) and the cover appears. Or paste a link to any cover image in "Cover image link". The first time, Google Sheets shows a button "Allow access" at the top of the cover cells: click it once.'),
    ('4', 'Enjoy the view', 'Dashboard, Shelves, Gallery, Book Page, Series, TBR & Wishlist, ' + ('Monthly Goals, ' if MOON else '') + 'Calendar and Year in Books all update as you type. Change the dropdowns at the top of each tab to filter and sort.'),
]
r = 4
for n, head, text in steps:
    put(st, f'B{r}', n, Font(name=HEAD, size=20, bold=True, italic=True, color=P['brand']), P['card'], CENTER, border=True)
    put(st, f'C{r}', head, Font(name=HEAD, size=13, bold=True, color=P['title']), P['card'], Alignment(vertical='bottom', indent=1, wrap_text=True))
    st.row_dimensions[r].height = 24
    put(st, f'B{r + 1}', None, bg=P['card'])
    put(st, f'C{r + 1}', text, font(10.5), P['card'], Alignment(vertical='top', wrap_text=True, indent=1))
    st.row_dimensions[r + 1].height = 46
    st.row_dimensions[r + 2].height = 8
    r += 3
band(st, r, 'How the status works (automatic)', 'B', 'C')
r += 1
for s, why, colr in (('Read', 'there is a Finished date', 'mint'), ('Reading', 'there is a Started date but no Finished date', 'sky'),
                     ('TBR', 'no dates yet (to be read)', 'sand'), ('Wishlist', 'Own it? = "Want to buy"', 'lav'),
                     ('DNF', 'DNF? = "Yes" (did not finish)', 'rose')):
    put(st, f'B{r}', s, font(9.5, True, P[colr + 'Ink']), P[colr], CENTER)
    put(st, f'C{r}', '  when ' + why, font(10.5), P['card'], LEFT)
    st.row_dimensions[r].height = 20
    r += 1
r += 1
band(st, r, 'Good to know', 'B', 'C')
r += 1
tips = [
    'White cells are for you. Grey cells are formulas: leave them alone and they keep working.',
    'Rating takes half stars (4.5 = ★★★★½). Spice goes from 0 to 5 peppers.',
    'Series: type the series name and the book number (and "of", how many books the series has). The Series tab does the rest.',
    'Reading Habit: type the pages you read each day. Streaks, totals and the color map update by themselves.',
    'Covers from the ISBN come from Open Library, a free book catalog. A few books have no cover there: then paste a cover image link instead, or keep the pretty title card.',
    'Excel: the file works in Microsoft 365. Covers need Excel for Microsoft 365 (the IMAGE function); older Excel shows the title card instead.',
    'Phone or tablet: use the Google Sheets app. The Library tab is the easiest place to add books on the go.',
    'Everything is yours to change: colors, fonts, list names. Only the grey formula cells need to stay as they are.',
]
for t in tips:
    put(st, f'B{r}', '♥', font(11, True, P['brand']), al=CENTER)
    put(st, f'C{r}', t, font(10.5), al=LEFT)
    st.row_dimensions[r].height = 30
    r += 1
r += 1
put(st, f'B{r}', 'Made with love for readers by QuietWinsMoney.  Designed, planned and tested by me, built with the help of AI tools.',
    font(9.5, color=P['muted'], italic=True), merge=f'C{r}')

# =================================================================================================
# Setup
# =================================================================================================
se = sheet('Setup', P['brand'], [3, 26, 20, 4, 3, 18, 4, 3, 18, 4, 3, 26, 3], rows=60)
title(se, 'Setup', 'Make it yours. Everything here is optional: the tracker works with the defaults.')
settings = [(4, 'Tracker year', YEAR, '0', 'Used by Shelves, Reading Habit, Challenge and Calendar'),
            (5, 'Reading goal (books)', 52, '0', 'How many books you want to read this year'),
            (6, 'Daily pages goal', 25, '0', 'For the Reading Habit color map'),
            (7, 'Currency symbol', '$', '@', 'For prices on the wishlist'),
            (8, 'Library name', ('My Moonlit Library' if MOON else 'My Cozy Library'), '@', 'Shown at the top of Start Here and the Dashboard')]
for row, lab, val, fmt, hint in settings:
    put(se, f'B{row}', lab, font(10.5, True), P['card'], LEFT, border=True)
    put(se, f'C{row}', val, font(11, True, P['brandInk']), P['card'], CENTER, fmt=fmt, border=True)
    put(se, f'F{row}', hint, font(9.5, color=P['muted'], italic=True), merge=f'L{row}')
    se.row_dimensions[row].height = 22
dv_list(se, '"2024,2025,2026,2027,2028,2029,2030,2031,2032"', 'C4')
for c, head, vals, n in (('B', 'Genres', GENRES, 20), ('F', 'Formats', FORMATS, 6), ('I', 'Own it?', OWNS, 6), ('L', 'Tropes & moods', TROPES, 40)):
    put(se, f'{c}11', head, Font(name=HEAD, size=12, bold=True, italic=True, color=P['brandInk']), P['rose'], CENTER)
    put(se, f'{c}12', 'edit or add' if c != 'I' else 'keep "Want to buy"', font(8.5, color=P['muted'], italic=True), al=CENTER)
    for i in range(n):
        put(se, f'{c}{13 + i}', vals[i] if i < len(vals) else None, font(10), P['card'], LEFT, border=True)
se.row_dimensions[11].height = 24
for i in range(20):  # genre -> spine colour legend
    se[f'C{13 + i}'].fill = fill(SPINES[i % 8])
put(se, 'C11', 'Shelf color', font(8.5, color=P['muted'], italic=True), al=CENTER)
GEN = 'Setup!$B$13:$B$32'
TRO = 'Setup!$L$13:$L$52'
FMT = 'Setup!$F$13:$F$18'
OWN = 'Setup!$I$13:$I$18'

# =================================================================================================
# Library (the one table you type in)
# =================================================================================================
lib = sheet('Library', P['brand'], [2] + [w for _, _, w, _ in COLS], rows=R1, zoom=100)
lib.column_dimensions[LC['url']].hidden = True
title(lib, 'Library', 'One row per book. Type in the white cells; grey cells fill in by themselves. Add the ISBN for the cover.')
groups = [('title', 'sof', 'The book', 'rose'), ('genre', 'hours', 'What kind', 'lav'), ('own', 'prog', 'Reading', 'sky'),
          ('days', 'clink', 'Extras', 'sand'), ('quote', 'review', 'My thoughts', 'peach')]
for a, b, text, colr in groups:
    put(lib, f'{LC[a]}5', text, Font(name=HEAD, size=11, bold=True, italic=True, color=P[colr + 'Ink']), P[colr], CENTER, merge=f'{LC[b]}5')
lib.row_dimensions[5].height = 22
for k, h, w, kind in COLS:
    c = lib[f'{LC[k]}6']
    c.value = h
    c.font = font(9.5, True, P['headInk'])
    c.fill = fill(P['head'])
    c.alignment = CENTER
    c.border = BOX
lib.row_dimensions[6].height = 30
lib.freeze_panes = 'E7'
put(lib, 'B3', 'Covers: type the ISBN, or paste a cover image link. First time only: click "Allow access" when Google Sheets asks.',
    font(9.5, color=P['muted'], italic=True), merge='P3')

f_ = {k: LC[k] for k in LC}
for r in range(R0, R1 + 1):
    lib.row_dimensions[r].height = 64
    g = {k: f'{c}{r}' for k, c in f_.items()}
    forms = {
        'num': f'=IF({g["title"]}="","",ROW()-{R0 - 1})',
        'cover': cover(f'IF({g["title"]}="","",ROW()-{R0 - 1})'),
        'status': f'=IF({g["title"]}="","",IF({g["dnf"]}="Yes","DNF",IF(ISNUMBER({g["finish"]}),"Read",IF(ISNUMBER({g["start"]}),"Reading",IF({g["own"]}="Want to buy","Wishlist","TBR")))))',
        'stars': '=' + stars(g['rating']),
        'peppers': '=' + peppers(g['spice']),
        'prog': (f'=IF({g["status"]}="Read","Done ✓",IF(AND({g["status"]}="Reading",N({g["pages"]})>0),'
                 f'REPT("▰",ROUND(MIN(1,N({g["pread"]})/{g["pages"]})*8,0))&REPT("▱",8-ROUND(MIN(1,N({g["pread"]})/{g["pages"]})*8,0))'
                 f'&" "&TEXT(MIN(1,N({g["pread"]})/{g["pages"]}),"0%"),""))'),
        'days': f'=IF(AND(ISNUMBER({g["start"]}),ISNUMBER({g["finish"]})),{g["finish"]}-{g["start"]}+1,"")',
        'url': (f'=IF({g["title"]}="","",IF({g["clink"]}<>"",{g["clink"]},IF({g["isbn"]}<>"","https://covers.openlibrary.org/b/isbn/"'
                f'&SUBSTITUTE(SUBSTITUTE({g["isbn"]}&"","-","")," ","")&"-M.jpg","")))'),
    }
    for k, h, w, kind in COLS:
        c = lib[g[k]]
        c.border = BOX
        if kind == 'auto':
            c.value = forms[k]
            c.fill = fill(P['auto'])
            c.font = font(9.5, color=P['ink'])
            c.alignment = CENTER
        else:
            c.fill = fill(P['input'])
            c.font = font(10)
            c.alignment = LEFT if k in ('title', 'author', 'series', 'quote', 'review', 'link', 'clink', 'genre', 'trope', 'own') else CENTER
    lib[g['title']].font = Font(name=HEAD, size=11, bold=True, color=P['ink'])
    lib[g['quote']].font = font(9.5, italic=True)
    lib[g['review']].font = font(9.5)
    lib[g['quote']].alignment = lib[g['review']].alignment = Alignment(vertical='center', wrap_text=True)
    lib[g['cover']].fill = fill(P['input'])
    lib[g['cover']].font = Font(name=HEAD, size=7.5, italic=True, bold=True, color=P['coverInk'])
    lib[g['stars']].font = font(11, color=P['bar'])
    for k in ('start', 'finish', 'release', 'ret'):
        lib[g[k]].number_format = DATE
    lib[g['price']].number_format = '#,##0.00'
    lib[g['hours']].number_format = '0.0'
    lib[g['isbn']].number_format = '@'
rr = lambda k: f'{LC[k]}{R0}:{LC[k]}{R1}'
dv_list(lib, GEN, rr('genre'), 'Pick a genre (edit the list on Setup)', strict=False)
dv_list(lib, TRO, rr('trope'), 'Pick a trope or mood (edit the list on Setup)', strict=False)
dv_list(lib, FMT, rr('format'))
dv_list(lib, OWN, rr('own'))
dv_list(lib, LST['yes'], rr('dnf'), 'Yes = did not finish')
dv_list(lib, LST['yes'], rr('fav'), 'Yes = one of my favorites')
dv_list(lib, LST['rating'], rr('rating'), 'Stars, half stars allowed')
dv_list(lib, LST['spice'], rr('spice'), '0 to 5 peppers')
for k in ('start', 'finish', 'release', 'ret'):
    dv_date(lib, rr(k))
sc = LC['status']
for s, colr in (('Read', 'mint'), ('Reading', 'sky'), ('TBR', 'sand'), ('Wishlist', 'lav'), ('DNF', 'rose')):
    cf(lib, rr('status'), f'${sc}{R0}="{s}"', P[colr], P[colr + 'Ink'], True)
cf(lib, rr('cover'), f'LEN(${LC["cover"]}{R0})>0', P['cover'])
cf(lib, rr('fav'), f'${LC["fav"]}{R0}="Yes"', P['rose'], P['roseInk'], True)

# =================================================================================================
# Engine (hidden): one row per Library row
# =================================================================================================
en = sheet('Engine', P['grey'], [10] * (len(EN) + 8), rows=10)
for k, c in EN.items():
    en[f'{c}6'] = k
GAL = "Gallery!"
SH = 'Shelves!'
JAR = q('TBR & Wishlist') + '!'
DISPLAY_TOP = 6                       # face-out cover shelf (shelf 0)
SHELF_ROWS = [17, 33, 49, 65]         # spine shelves 1-4: label row of each block on the Shelves tab
SHELF_TOPS = [DISPLAY_TOP] + SHELF_ROWS


def shelf_key(i, r):
    top = SHELF_TOPS[i]
    show, gen = f'{SH}$S${top}', f'{SH}$AF${top}'
    lb = lambda k: f'Library!{LC[k]}{r}'
    cond = (f'CHOOSE(IFERROR(MATCH({show},{LST["show"]},0),9),AND(C{r}="Read",B{r}&""={SY}&""),C{r}="Read",{lb("fav")}="Yes",'
            f'{EN["rate"]}{r}>=5,C{r}="Reading",C{r}="TBR",C{r}="Wishlist",C{r}="DNF",TRUE)')
    return f'=IF(AND(A{r}=1,{cond},OR({gen}="All",{gen}="",{lb("genre")}={gen})),IF(ISNUMBER({lb("finish")}),{lb("finish")},99999)*10000+ROW(),"")'


for r in range(R0, R1 + 1):
    lb = lambda k: f'Library!{LC[k]}{r}'
    E = lambda k: f'{EN[k]}{r}'
    sort_key = (f'CHOOSE(IFERROR(MATCH({GAL}$N$5,{LST["sort"]},0),1),100000-ROW(),IF(ISNUMBER({lb("finish")}),(100000-{lb("finish")})*10000+ROW(),900000000+ROW()),'
                f'(10-2*{E("rate")})*10000+ROW(),(5-IFERROR({lb("spice")}*1,0))*10000+ROW(),'
                f'COUNTIF({rng("title")},"<"&{lb("title")})*10000+ROW(),COUNTIF({rng("author")},"<"&{lb("author")})*10000+ROW())')
    gal = (f'=IF(AND(A{r}=1,OR({GAL}$B$5="All",C{r}={GAL}$B$5),OR({GAL}$D$5="All",{lb("genre")}={GAL}$D$5),'
           f'OR({GAL}$F$5="All",{lb("format")}={GAL}$F$5),OR({GAL}$H$5&""="All",B{r}&""={GAL}$H$5&""),'
           f'{E("rate")}>=IFERROR({GAL}$J$5*1,0),OR({GAL}$L$5<>"Only ♥",{lb("fav")}="Yes")),{sort_key},"")')
    row = {
        'has': f'=IF({lb("title")}="",0,1)',
        'fyear': f'=IF(ISNUMBER({lb("finish")}),YEAR({lb("finish")}),"")',
        'status': f'={lb("status")}&""',
        'dash': f'=IF(AND(C{r}="Read",OR({DY}&""="All",B{r}&""={DY}&"")),1,0)',
        'gal': gal,
        'sh0': shelf_key(0, r), 'sh1': shelf_key(1, r), 'sh2': shelf_key(2, r), 'sh3': shelf_key(3, r), 'sh4': shelf_key(4, r),
        'readidx': f'=IF(C{r}="Reading",COUNTIF(C${R0}:C{r},"Reading"),"")',
        'jar': (f'=IF(AND(C{r}="TBR",OR({JAR}$C$5="Any",{JAR}$C$5="",{lb("genre")}={JAR}$C$5),'
                f'OR(N({JAR}$C$6)=0,N({lb("pages")})<=N({JAR}$C$6))),MAX({EN["jar"]}${R0 - 1}:{EN["jar"]}{r - 1})+1,"")'),
        'wish': f'=IF(C{r}="Wishlist",IF(ISNUMBER({lb("release")}),{lb("release")},99999)*10000+ROW(),"")',
        'lastfin': f'=IF(D{r}=1,(100000-{lb("finish")})*10000+ROW(),"")',
        'ser': f'=IF(AND({lb("series")}<>"",COUNTIF(Library!${LC["series"]}${R0}:{LC["series"]}{r},{lb("series")})=1),MAX({EN["ser"]}${R0 - 1}:{EN["ser"]}{r - 1})+1,"")',
        'serkey': f'=IF({lb("series")}="","",{lb("series")}&"|"&{lb("sno")})',
        'wrap': f'=IF(AND(C{r}="Read",OR({WY}&""="All",B{r}&""={WY}&"")),1,0)',
        'wrapcov': f'=IF({E("wrap")}=1,{lb("finish")}*10000+ROW(),"")',
        'days': f'=IF(ISNUMBER({lb("days")}),{lb("days")},"")',
        'tbridx': f'=IF(C{r}="TBR",COUNTIF(C${R0}:C{r},"TBR"),"")',
        'fast': f'=IF(AND({E("wrap")}=1,ISNUMBER({E("days")})),{E("days")}*10000+ROW(),"")',
        'long': f'=IF(AND({E("wrap")}=1,N({lb("pages")})>0),(100000-{lb("pages")})*10000+ROW(),"")',
        'short': f'=IF(AND({E("wrap")}=1,N({lb("pages")})>0),{lb("pages")}*10000+ROW(),"")',
        'wfav': f'=IF({E("wrap")}=1,(10-2*{E("rate")})*1000000000+(100000-{lb("finish")})*10000+ROW(),"")',
        'dfav': f'=IF(D{r}=1,(10-2*{E("rate")})*1000000000+(100000-{lb("finish")})*10000+ROW(),"")',
        'dauth': f'=IF(D{r}=1,COUNTIFS({rng("author")},{lb("author")},{er("dash")},1),0)',
        'wauth': f'=IF({E("wrap")}=1,COUNTIFS({rng("author")},{lb("author")},{er("wrap")},1),0)',
        'wspice': f'=IF(AND({E("wrap")}=1,IFERROR({lb("spice")}*1,0)>0),(5-{lb("spice")})*10000+ROW(),"")',
        'rate': f'=IFERROR({lb("rating")}*1,0)',
        'dpages': f'=IF(D{r}=1,N({lb("pages")}),0)',
        'dhours': f'=IF(D{r}=1,N({lb("hours")}),0)',
        'wpages': f'=IF({E("wrap")}=1,N({lb("pages")}),0)',
        'whours': f'=IF({E("wrap")}=1,N({lb("hours")}),0)',
        'dmonth': f'=IF(D{r}=1,MONTH({lb("finish")}),"")',
        'wmonth': f'=IF({E("wrap")}=1,MONTH({lb("finish")}),"")',
        'color': f'=IF({lb("genre")}="",7,MOD(IFERROR(MATCH({lb("genre")},{GEN},0)-1,7),8))',
        'height': f'=7+MOD(ROW()*7,3)',
        'quoteidx': f'=IF({lb("quote")}="","",COUNTIF(Library!${LC["quote"]}${R0}:{LC["quote"]}{r},"?*"))',
    }
    if MOON:   # Mood Board: books finished in the chosen month and year
        row['mb'] = (f"=IF(AND(C{r}=\"Read\",B{r}&\"\"='Mood Board'!$F$4&\"\",ISNUMBER({lb('finish')})),"
                     f"IF(MONTH({lb('finish')})=IFERROR(MATCH('Mood Board'!$C$4,{LST['month']},0),0),{lb('finish')}*10000+ROW(),\"\"),\"\")")
        row['mbr'] = f'=IF({E("mb")}="","",(10-2*{E("rate")})*1000000000+{E("mb")})'
    for k, v in row.items():
        en[E(k)] = v
# Reading Habit day by day (366 rows), to the right of the book columns
HC = len(EN) + 2   # first habit column
HD, HP, HS = L(HC), L(HC + 1), L(HC + 2)
en[f'{HD}6'], en[f'{HP}6'], en[f'{HS}6'] = 'date', 'pages', 'streak'
HY = "'Reading Habit'!$AM$2"
for i in range(366):
    r = R0 + i
    en[f'{HD}{r}'] = f'=DATE({HY},1,1)+{i}'
    en[f'{HP}{r}'] = f"=IF(YEAR({HD}{r})={HY},N(INDEX('Reading Habit'!$D$9:$AH$20,MONTH({HD}{r}),DAY({HD}{r}))),0)"
    en[f'{HS}{r}'] = f'=IF({HP}{r}>0,N({HS}{r - 1})+1,0)'
en.sheet_state = 'hidden'

# =================================================================================================
# ChartData (hidden)
# =================================================================================================
cd = sheet('ChartData', P['grey'], [16] * 20, rows=10)
cd['A1'], cd['B1'], cd['C1'], cd['D1'], cd['E1'] = 'Month', 'Books', 'Pages', 'Books (wrap)', 'Pages (wrap)'
for m in range(12):
    r = 2 + m
    cd[f'A{r}'] = MONTHS[m][:3]
    cd[f'B{r}'] = f'=COUNTIF({er("dmonth")},{m + 1})'
    cd[f'C{r}'] = f'=SUMIF({er("dmonth")},{m + 1},{er("dpages")})'
    cd[f'D{r}'] = f'=COUNTIF({er("wmonth")},{m + 1})'
    cd[f'E{r}'] = f'=SUMIF({er("wmonth")},{m + 1},{er("wpages")})'
# genre counts, dashboard (G,H) and wrap (I,J), keys for the top 6
cd['F19'], cd['G19'], cd['H19'], cd['I19'], cd['J19'] = 'Genre', 'Dash', 'DashKey', 'Wrap', 'WrapKey'
for i in range(20):
    r = 20 + i
    cd[f'F{r}'] = f'=Setup!B{13 + i}&""'
    cd[f'G{r}'] = f'=IF(F{r}="",0,COUNTIFS({rng("genre")},F{r},{er("dash")},1))'
    cd[f'H{r}'] = f'=G{r}*100+{40 - i}'
    cd[f'I{r}'] = f'=IF(F{r}="",0,COUNTIFS({rng("genre")},F{r},{er("wrap")},1))'
    cd[f'J{r}'] = f'=I{r}*100+{40 - i}'
cd['L19'], cd['M19'], cd['N19'], cd['O19'] = 'Top genre', 'Books', 'Top genre (wrap)', 'Books'
for k in range(6):
    r = 20 + k
    cd[f'L{r}'] = f'=IF(LARGE($H$20:$H$39,{k + 1})<100,"",INDEX($F$20:$F$39,MATCH(LARGE($H$20:$H$39,{k + 1}),$H$20:$H$39,0)))'
    cd[f'M{r}'] = f'=INT(LARGE($H$20:$H$39,{k + 1})/100)'
    cd[f'N{r}'] = f'=IF(LARGE($J$20:$J$39,{k + 1})<100,"",INDEX($F$20:$F$39,MATCH(LARGE($J$20:$J$39,{k + 1}),$J$20:$J$39,0)))'
    cd[f'O{r}'] = f'=INT(LARGE($J$20:$J$39,{k + 1})/100)'
cd['L26'], cd['M26'] = '=IF(M27>0,"Other","")', '=SUM(G20:G39)-SUM(M20:M25)'
cd['N26'], cd['O26'] = '=IF(O27>0,"Other","")', '=SUM(I20:I39)-SUM(O20:O25)'
cd['M27'], cd['O27'] = '=M26', '=O26'
# formats
for i in range(6):
    r = 45 + i
    cd[f'A{r}'] = f'=Setup!F{13 + i}&""'
    cd[f'B{r}'] = f'=IF(A{r}="",0,COUNTIFS({rng("format")},A{r},{er("dash")},1))'
    cd[f'C{r}'] = f'=IF(A{r}="",0,COUNTIFS({rng("format")},A{r},{er("wrap")},1))'
# ratings
for i, s in enumerate([5, 4, 3, 2, 1]):
    r = 55 + i
    cd[f'A{r}'] = f'{s} ★'
    cd[f'B{r}'] = f'=COUNTIFS({er("dash")},1,{er("rate")},">={s}",{er("rate")},"<{s + 1}")'
    cd[f'C{r}'] = f'=COUNTIFS({er("wrap")},1,{er("rate")},">={s}",{er("rate")},"<{s + 1}")'
# tropes
for i in range(40):
    r = 62 + i
    cd[f'A{r}'] = f'=Setup!L{13 + i}&""'
    cd[f'B{r}'] = f'=IF(A{r}="",0,COUNTIFS({rng("trope")},A{r},{er("dash")},1))*100+{50 - i}'
    cd[f'C{r}'] = f'=IF(A{r}="",0,COUNTIFS({rng("trope")},A{r},{er("wrap")},1))*100+{50 - i}'
cd.sheet_state = 'hidden'


def top_of(keys, names):
    return f'IF(MAX({keys})<100,"–",INDEX({names},MATCH(MAX({keys}),{keys},0)))'


# =================================================================================================
# Dashboard
# =================================================================================================
G16 = [2.5] + [10.6] * 16 + [2.5]
db = sheet('Dashboard', P['brand'], G16, rows=72)
put(db, 'B1', f'={LIBNAME}', Font(name=HEAD, size=28, italic=True, bold=True, color=P['title']), al=Alignment(vertical='bottom'), merge='L1')
db.row_dimensions[1].height = 46
put(db, 'B2', f'="Your reading at a glance · "&IF({DY}&""="All","all years",{DY}&"")', font(10.5, color=P['muted'], italic=True), merge='L2')
put(db, 'N2', 'Year', font(10, True, P['muted']), al=Alignment(horizontal='right', vertical='center'), merge='O2')
put(db, 'P2', YEAR, font(12, True, P['brandInk']), P['card'], CENTER, merge='Q2', border=True)
db['Q2'].border = BOX
dv_list(db, LST['year'], 'P2', 'Pick a year, or All')
db.row_dimensions[2].height = 24
nread = f'COUNTIF({er("dash")},1)'
cards = [
    ('Books read', f'={nread}', '0', f'=IF({DY}&""="All","all years","in "&{DY})', 'rose'),
    ('Pages read', f'=SUM({er("dpages")})', '#,##0', f'=IF({nread}=0,"","≈ "&ROUND(SUM({er("dpages")})/{nread},0)&" a book")', 'peach'),
    ('Hours listened', f'=SUM({er("dhours")})', '0.0', '="audiobook hours"', 'lav'),
    ('Average rating', f'=IFERROR(AVERAGEIFS({er("rate")},{er("dash")},1,{er("rate")},">0"),0)', '0.0', '=' + stars(f'ROUND(IFERROR(AVERAGEIFS({er("rate")},{er("dash")},1,{er("rate")},">0"),0)*2,0)/2'), 'sand'),
    ('Reading goal', f'=IFERROR({nread}/{GOAL},0)', '0%', f'="{{n}} of "&{GOAL}&" books"', 'mint'),
    ('Reading now', f'=COUNTIF({er("status")},"Reading")', '0', '="books open"', 'sky'),
    ('To be read', f'=COUNTIF({er("status")},"TBR")', '0', '="on your TBR"', 'sand'),
    ('Wishlist', f'=COUNTIF({er("status")},"Wishlist")', '0', '="books to buy"', 'lav'),
]
ICONS = ['📚 ', '📄 ', '🎧 ', '⭐ ', '🎯 ', '📖 ', '🗂 ', '🛍 ']
for i, (lab, val, fmt, sub, colr) in enumerate(cards):
    a, b = L(2 + 2 * i), L(3 + 2 * i)
    if MOON:
        lab = ICONS[i] + lab
    put(db, f'{a}4', lab, font(9.5, True, P[colr + 'Ink']), P[colr], CENTER, merge=f'{b}4')
    put(db, f'{a}5', val, Font(name=HEAD, size=24, bold=True, color=P[colr + 'Ink']), P[colr], CENTER, fmt, merge=f'{b}5')
    sub = sub.replace('{n}', '"&' + nread + '&"')
    put(db, f'{a}6', sub, font(9, color=P[colr + 'Ink']), P[colr], CENTER, merge=f'{b}6')
db['J6'].font = font(9, color=P['mintInk'])
db['H6'].font = font(11, color=P['sandInk'])
db.row_dimensions[4].height, db.row_dimensions[5].height, db.row_dimensions[6].height = 22, 40, 20
pct = f'MIN(1,IFERROR({nread}/{GOAL},0))'
put(db, 'B7', f'="Goal  "&REPT("▰",ROUND({pct}*60,0))&REPT("▱",60-ROUND({pct}*60,0))&"  "&TEXT({pct},"0%")',
    font(11, True, P['bar']), al=CENTER, merge='Q7')
db.row_dimensions[7].height = 26

band(db, 9, 'Currently reading', 'B', 'Q')
for j in range(4):
    c0 = 2 + 4 * j
    cc, i1, i2 = L(c0), L(c0 + 1), L(c0 + 3)
    db[f'{cc}11'] = pos_index('readidx', j + 1)
    p = f'{cc}$11'
    cover_style(db, f'{cc}10', size=8)
    db[f'{cc}10'] = cover(p)
    put(db, f'{i1}10', (f'=IF({p}="","",{ix("title", p)}&CHAR(10)&"by "&{ix("author", p)}&CHAR(10)&CHAR(10)&{ix("prog", p)}'
                         f'&IF(N({ix("pages", p)})>0,CHAR(10)&"page "&N({ix("pread", p)})&" of "&{ix("pages", p)},""))'),
        font(9.5, color=P['ink']), P['card'], Alignment(vertical='center', wrap_text=True, indent=1), merge=f'{i2}10')
    db[f'{i1}10'].font = font(9.5, True, P['ink'])
db.row_dimensions[10].height = 96
hide_row(db, 11)

band(db, 13, '="Your reading in "&IF(' + DY + '&""="All","all years",' + DY + ')', 'B', 'Q')
for r in range(14, 46):
    db.row_dimensions[r].height = 15
ch = bars(Reference(cd, min_col=1, min_row=2, max_row=13), Reference(cd, min_col=2, min_row=2, max_row=13), 'Books finished by month', CHART[0], cd)
place(db, ch, 'B14', 16.4, 7.6)
ch = donut(Reference(cd, min_col=12, min_row=20, max_row=26), Reference(cd, min_col=13, min_row=20, max_row=26), 'Top genres', CHART[:7])
place(db, ch, 'J14', 16.4, 7.6)
ch = bars(Reference(cd, min_col=1, min_row=2, max_row=13), Reference(cd, min_col=3, min_row=2, max_row=13), 'Pages read by month', CHART[2], cd)
ch.y_axis.numFmt = '#,##0'
place(db, ch, 'B31', 16.4, 7.6)
ch = donut(Reference(cd, min_col=1, min_row=45, max_row=48), Reference(cd, min_col=2, min_row=45, max_row=48), 'How you read', [CHART[1], CHART[3], CHART[4], CHART[5]])
place(db, ch, 'J31', 8.1, 7.6)
ch = bars(Reference(cd, min_col=1, min_row=55, max_row=59), Reference(cd, min_col=2, min_row=55, max_row=59), 'Your ratings', CHART[5], cd, gap=40)
place(db, ch, 'N31', 8.1, 7.6)


def cover_strip(ws, row, key, n, label_fn, small=False):
    """n covers, each 2 columns wide, with title and a label row under them. Pos in a hidden row."""
    for j in range(n):
        a, b = L(2 + 2 * j), L(3 + 2 * j)
        ws[f'{a}{row + 3}'] = key(j + 1)
        p = f'{a}${row + 3}'
        cover_style(ws, f'{a}{row}', merge=f'{b}{row}', size=10)
        ws[f'{a}{row}'] = cover(p)
        put(ws, f'{a}{row + 1}', f'=IF({p}="","",{ix("title", p)})', font(9, True), al=CENTER, merge=f'{b}{row + 1}')
        put(ws, f'{a}{row + 2}', label_fn(p), font(9.5, color=P['bar']), al=CENTER, merge=f'{b}{row + 2}')
    ws.row_dimensions[row].height = 175
    ws.row_dimensions[row + 1].height = 28
    ws.row_dimensions[row + 2].height = 18
    hide_row(ws, row + 3)


band(db, 47, 'Last finished', 'B', 'Q')
cover_strip(db, 48, lambda n: pos_small('lastfin', n), 8, lambda p: f'=IF({p}="","",{ix("stars", p)}&" "&{ix("peppers", p)})')
band(db, 53, 'Up next on your TBR', 'B', 'Q')
cover_strip(db, 54, lambda n: pos_index('tbridx', n), 8, lambda p: f'=IF({p}="","",IF(N({ix("pages", p)})>0,{ix("pages", p)}&" pages",{ix("genre", p)}))')
band(db, 59, 'Highlights', 'B', 'I')
band(db, 59, 'Quote of the day', 'K', 'Q')
fav = pos_small('dfav', 1)[1:]
hl = [('Top genre', '=' + top_of('ChartData!$H$20:$H$39', 'ChartData!$F$20:$F$39')),
      ('Top trope', '=' + top_of('ChartData!$B$62:$B$101', 'ChartData!$A$62:$A$101')),
      ('Top author', f'=IF(MAX({er("dauth")})=0,"–",INDEX({rng("author")},MATCH(MAX({er("dauth")}),{er("dauth")},0)))'),
      ('Favorite book', f'=IFERROR({ix("title", fav)}&"  "&{ix("stars", fav)},"–")'),
      ('Average time per book', f'=IFERROR(ROUND(AVERAGEIFS({er("days")},{er("dash")},1),0)&" days","–")'),
      ('5-star reads', f'=COUNTIFS({er("dash")},1,{er("rate")},5)')]
for i, (lab, val) in enumerate(hl):
    r = 60 + i
    put(db, f'B{r}', lab, font(9.5, True, P['muted']), P['card'], Alignment(vertical='center', indent=1), merge=f'D{r}')
    put(db, f'E{r}', val, Font(name=HEAD, size=11, bold=True, color=P['ink']), P['card'], LEFT, merge=f'I{r}')
    db.row_dimensions[r].height = 24
qn = f'COUNTIF({rng("quote")},"?*")'
db['S60'] = f'=IF({qn}=0,"",IFERROR(MATCH(MOD({TODAY_},{qn})+1,{er("quoteidx")},0),""))'
db.column_dimensions['S'].hidden = True
put(db, 'K60', f'=IF($S$60="","Add a favorite quote to any book and it shows up here.","“"&{ix("quote", "$S$60")}&"”")',
    Font(name=HEAD, size=13, italic=True, color=P['brandInk']), P['card'], CENTER, merge='Q63')
put(db, 'K64', f'=IF($S$60="","","— "&{ix("title", "$S$60")}&", "&{ix("author", "$S$60")})', font(9.5, color=P['muted'], italic=True),
    P['card'], CENTER, merge='Q65')

# =================================================================================================
# Shelves
# =================================================================================================
# A real bookcase: wooden frame, a face-out display shelf of covers on top, then four spine shelves.
# Columns: A hidden (levels) | B margin | C wood | D decor | E..X 20 slots | Y decor | Z..AS 20 slots | AT decor | AU wood | AV
SW = [2, 1.5, 2.4, 10] + [2.9] * 20 + [10] + [2.9] * 20 + [10, 2.4, 2]
shv = sheet('Shelves', P['brand'], SW, rows=84)
shv.column_dimensions['A'].hidden = True
title(shv, 'Bookshelves', 'Your books on the shelf. Pick what each shelf shows: they fill and sort themselves. Spine colors follow the genre.')
SLOTS = [L(5 + i) for i in range(20)] + [L(26 + i) for i in range(20)]
DECOR_COLS = ['D', 'Y', 'AT']
DECOR_SET = [('vase', 'frame', 'plant'), ('trailing', 'candle', 'cat'), ('stack', 'jar', 'teddy'), ('mug', 'globe', 'plant'),
             ('lamp', 'vase', 'stack')]
DECOR_DIR = os.path.join(HERE, 'decor')
if MOON:   # Moonlit edition: our cute watercolor stickers (Nano Banana, cut out by stickers/cut_stickers.py)
    DECOR_DIR = os.path.join(HERE, '..', 'book-tracker-dark-premium', 'stickers', 'png')
    DECOR_SET = [('tulips', 'candle', 'plant'), ('cat-books', 'lamp', 'bunny'), ('tea', 'bouquet', 'star-lamp'),
                 ('mug', 'snail', 'armchair'), ('open-book', 'cookie', 'moon')]
DECOR_IMG = []        # (sheet, col, first row, last row, image name): placed at the very end, once sizes are final
CASE_TOP, CASE_BOT = 4, 81
for r in range(CASE_TOP, CASE_BOT + 1):
    for c in range(CI('D'), CI('AT') + 1):
        shv.cell(r, c).fill = fill(P['wall'])
    for col in ('C', 'AU'):
        shv[f'{col}{r}'].fill = fill(P['wood'])
for c in range(CI('C'), CI('AU') + 1):
    shv.cell(CASE_TOP, c).fill = fill(P['woodLight'])
    shv.cell(CASE_TOP + 1, c).fill = fill(P['wood'])
    shv.cell(CASE_BOT, c).fill = fill(P['woodDark'])
shv.row_dimensions[3].height = 8
shv.row_dimensions[CASE_TOP].height = 6
shv.row_dimensions[CASE_TOP + 1].height = 12
shv.row_dimensions[CASE_BOT].height = 16

DEFAULT = [('Read this year', 'All', 'On display'), ('All read', 'All', 'My read shelf'), ('Favorites ♥', 'All', 'Favorites'),
           ('TBR', 'All', 'To be read'), ('All read', 'Romance', 'Romance shelf')]


def shelf_head(top, s, cap):
    show, gen, name = DEFAULT[s]
    wall = P['wall']
    put(shv, f'E{top}', name, Font(name=HEAD, size=14, bold=True, italic=True, color=P['brandInk'] if s % 2 == 0 else P['lavInk']),
        wall, Alignment(vertical='center'), merge=f'O{top}')
    put(shv, f'P{top}', 'Shows', font(9, True, P['muted']), wall, Alignment(horizontal='right', vertical='center'), merge=f'R{top}')
    put(shv, f'S{top}', show, font(10, True, P['brandInk']), P['card'], CENTER, merge=f'AB{top}', border=True)
    put(shv, f'AC{top}', 'Genre', font(9, True, P['muted']), wall, Alignment(horizontal='right', vertical='center'), merge=f'AE{top}')
    put(shv, f'AF{top}', gen, font(10, True, P['lavInk']), P['card'], CENTER, merge=f'AL{top}', border=True)
    dv_list(shv, LST['show'], f'S{top}')
    dv_list(shv, LST['shelfg'], f'AF{top}')
    key = f'sh{s}'
    put(shv, f'AM{top}', f'=COUNT({er(key)})&" books"&IF(COUNT({er(key)})>{cap}," (first {cap})","")', font(9, color=P['muted'], italic=True),
        wall, Alignment(horizontal='right', vertical='center'), merge=f'AS{top}')
    shv.row_dimensions[top].height = 30


def plank(r):
    for c in range(CI('C'), CI('AU') + 1):
        shv.cell(r, c).fill = fill(P['woodLight'])
        shv.cell(r + 1, c).fill = fill(P['wood'])
        shv.cell(r + 2, c).fill = fill(P['woodDark'])
    shv.row_dimensions[r].height = 4
    shv.row_dimensions[r + 1].height = 8
    shv.row_dimensions[r + 2].height = 4


def decor(s, r1, r2):
    for d, col in enumerate(DECOR_COLS):
        shv.merge_cells(f'{col}{r1}:{col}{r2}')
        DECOR_IMG.append((shv, col, r1, r2, DECOR_SET[s][d]))


# Shelf 0: face-out covers, 6 on each side (3 slots wide each, a slot of air at both ends)
t = DISPLAY_TOP
shelf_head(t, 0, 12)
hide_row(shv, t + 1)
groups = [SLOTS[1 + 3 * g: 4 + 3 * g] for g in range(6)] + [SLOTS[21 + 3 * g: 24 + 3 * g] for g in range(6)]
gap = Side(style='thick', color=P['wall'])
for g, cols in enumerate(groups):
    a, z = cols[0], cols[-1]
    shv[f'{a}{t + 1}'] = pos_small('sh0', g + 1)
    ref, mref = f'{a}{t + 2}', f'{z}{t + 7}'
    put(shv, ref, cover(f'{a}{t + 1}'), Font(name=HEAD, size=8, italic=True, bold=True, color=P['coverInk']), P['wall'],
        Alignment(horizontal='center', vertical='center', wrap_text=True), merge=mref)
    for row in shv[f'{ref}:{mref}']:
        for x in row:
            x.border = Border(left=gap, right=gap, top=gap)
    cf(shv, f'{ref}:{mref}', f'LEN({ref})>0', P['cover'])
for r in range(t + 2, t + 8):
    shv.row_dimensions[r].height = 15
decor(0, t + 2, t + 7)
plank(t + 8)

# Shelves 1-4: spines. Levels (column A) 9..1 from the top; colour and height come from the Engine.
for s, top in enumerate(SHELF_ROWS, start=1):
    shelf_head(top, s, 40)
    hp, hc, hh = top + 1, top + 2, top + 3
    for r in (hp, hc, hh):
        hide_row(shv, r)
    b0 = top + 4                         # level 9 row
    key = f'sh{s}'
    for k, col in enumerate(SLOTS):
        shv[f'{col}{hp}'] = pos_small(key, k + 1)
        shv[f'{col}{hc}'] = f'=IF({col}{hp}="","",INDEX({er("color")},{col}{hp}))'
        shv[f'{col}{hh}'] = f'=IF({col}{hp}="","",INDEX({er("height")},{col}{hp}))'
        shv.merge_cells(f'{col}{b0 + 3}:{col}{b0 + 8}')
        c = shv[f'{col}{b0 + 3}']
        t_ = ix('title', f'{col}{hp}')
        c.value = f'=IF({col}{hp}="","",IF(LEN({t_})>20,LEFT({t_},19)&"…",{t_}))'
        c.font = Font(name=HEAD, size=8, bold=True, color=SPINE_INK)
        c.alignment = Alignment(horizontal='center', vertical='center', text_rotation=90, wrap_text=False)
    for r in range(b0, b0 + 9):
        shv[f'A{r}'] = 9 - (r - b0)
        shv.row_dimensions[r].height = 11 if r < b0 + 3 else 18
        for col in SLOTS:
            shv[f'{col}{r}'].border = Border(left=Side(style='thin', color=P['wall']), right=Side(style='thin', color=P['wall']))
    area = f'E{b0}:AS{b0 + 8}'
    for ci, colr in enumerate(SPINE_DARK):          # headband on top of each book (first rule that matches wins)
        cf(shv, area, f'AND(E${hp}<>"",E${hc}={ci},$A{b0}=E${hh})', colr)
    for ci, colr in enumerate(SPINES):
        cf(shv, area, f'AND(E${hp}<>"",E${hc}={ci},$A{b0}<=E${hh})', colr)
    decor(s, b0, b0 + 8)
    plank(b0 + 9)
shv.freeze_panes = None

# =================================================================================================
# Gallery
# =================================================================================================
GW = [2.5]
for i in range(8):
    GW += [15, 1.6]
gal = sheet('Gallery', P['brand'], GW + [2], rows=48)
title(gal, 'Cover Gallery', 'Every book, cover first. Filter and sort with the pink boxes.')
filters = [('B', 'Status', 'All', LST['statusf']), ('D', 'Genre', 'All', LST['genref']), ('F', 'Format', 'All', LST['formatf']),
           ('H', 'Year finished', 'All', LST['year']), ('J', 'Min stars', 0, LST['minstar']), ('L', 'Hearts', 'Everything', LST['heart']),
           ('N', 'Sort by', 'Recently finished', LST['sort'])]
for col, lab, val, lst in filters:
    put(gal, f'{col}4', lab, font(9, True, P['muted']), al=CENTER)
    put(gal, f'{col}5', val, font(10, True, P['brandInk']), P['rose'], CENTER, border=True,
        merge=f'{L(CI(col) + 2)}5' if col == 'N' else None)
    dv_list(gal, lst, f'{col}5')
gal.row_dimensions[5].height = 24
put(gal, 'B6', f'="Showing "&MIN(40,COUNT({er("gal")}))&" of "&COUNT({er("gal")})&" books"', font(9.5, color=P['muted'], italic=True), merge='H6')
for gr in range(5):
    r = 8 + gr * 4
    for j in range(8):
        col = L(2 + 2 * j)
        k = gr * 8 + j + 1
        gal[f'{col}{r + 3}'] = pos_small('gal', k)
        p = f'{col}${r + 3}'
        cover_style(gal, f'{col}{r}', size=9)
        gal[f'{col}{r}'] = cover(p)
        put(gal, f'{col}{r + 1}', f'=IF({p}="","",{ix("title", p)})', font(8.5, True), al=CENTER)
        put(gal, f'{col}{r + 2}', f'=IF({p}="","",{ix("stars", p)}&IF({ix("peppers", p)}="",""," "&{ix("peppers", p)}))', font(9, color=P['bar']), al=CENTER)
    gal.row_dimensions[r].height = 124
    gal.row_dimensions[r + 1].height = 26
    gal.row_dimensions[r + 2].height = 16
    hide_row(gal, r + 3)

# =================================================================================================
# Book Page
# =================================================================================================
bp = sheet('Book Page', P['brand'], [2.5, 13, 13, 13, 3, 16, 14, 14, 14, 14, 14, 14, 2.5], rows=40)
title(bp, 'Book Page', 'Pick any book to see everything about it on one page.')
put(bp, 'B4', 'Pick a book', font(10, True, P['muted']), al=Alignment(horizontal='right', vertical='center'))
put(bp, 'C4', '', font(12, True, P['brandInk']), P['rose'], CENTER, merge='H4', border=True)
dv_list(bp, rng('title').replace('Library!', 'Library!'), 'C4', 'Pick a title from your Library', strict=False)
bp['O4'] = f'=IFERROR(MATCH(C4,{rng("title")},0),"")'
bp.column_dimensions['O'].hidden = True
bp.row_dimensions[4].height = 26
p = '$O$4'
cover_style(bp, 'B6', merge='D22', size=14)
bp['B6'] = cover(p, big=True)
for r in range(6, 23):
    bp.row_dimensions[r].height = 19
put(bp, 'F6', f'=IF({p}="","Pick a book above",{ix("title", p)})', Font(name=HEAD, size=22, bold=True, italic=True, color=P['title']),
    al=Alignment(vertical='center', wrap_text=True), merge='L7')
put(bp, 'F8', f'=IF({p}="","","by "&{ix("author", p)}&IF({ix("series", p)}="","","   ·   "&{ix("series", p)}&" #"&{ix("sno", p)}&IF({ix("sof", p)}="",""," of "&{ix("sof", p)})))',
    font(11, color=P['muted'], italic=True), merge='L8')
details = [('Status', 'status'), ('Rating', 'stars'), ('Spice', 'peppers'), ('Genre', 'genre'), ('Trope', 'trope'), ('Format', 'format'),
           ('Pages', 'pages'), ('Started', 'start'), ('Finished', 'finish'), ('Days to read', 'days'), ('Own it?', 'own'), ('Price', 'price')]
for i, (lab, k) in enumerate(details):
    col, r = ('F' if i % 2 == 0 else 'I'), 10 + i // 2
    a = col
    b = 'G' if col == 'F' else 'J'
    e = 'H' if col == 'F' else 'L'
    put(bp, f'{a}{r}', lab, font(9, True, P['muted']), P['card'], Alignment(vertical='center', indent=1), border=True)
    v = ix(k, p)
    if k in ('start', 'finish'):
        v = f'IF(ISNUMBER({v}),TEXT({v},"mmm d, yyyy"),"")'
    if k == 'price':
        v = f'IF(N({v})=0,"",{CUR}&TEXT({v},"#,##0.00"))'
    put(bp, f'{b}{r}', f'=IF({p}="","",{v}&"")', font(11, True, P['bar'] if k in ('stars',) else P['ink']), P['card'], LEFT, merge=f'{e}{r}', border=True)
band(bp, 17, 'Favorite quote', 'F', 'L', size=11, height=22)
put(bp, 'F18', f'=IF({p}="","",IF({ix("quote", p)}="","","“"&{ix("quote", p)}&"”"))',
    Font(name=HEAD, size=13, italic=True, color=P['brandInk']), P['card'], CENTER, merge='L22')
band(bp, 24, 'My review', 'B', 'L', size=12)
put(bp, 'B25', f'=IF({p}="","",{ix("review", p)}&"")', font(11), P['card'], TOPL, merge='L32')
for r in range(25, 33):
    bp.row_dimensions[r].height = 20

# =================================================================================================
# Series
# =================================================================================================
srs = sheet('Series', P['brand'], [2.5, 24, 18, 16, 12, 22] + [10.6] * 6 + [2.5], rows=60)
title(srs, 'Series Tracker', 'Every series in your Library, with how far you are, the next book to read and the covers in order.')
for i, h in enumerate(['Series', 'Author', 'Progress', 'Avg rating', 'Next up', '#1', '#2', '#3', '#4', '#5', '#6']):
    c = srs.cell(4, 2 + i, h)
    c.font, c.fill, c.alignment, c.border = font(9.5, True, P['headInk']), fill(P['head']), CENTER, BOX
srs.row_dimensions[4].height = 26
for c in 'NOPQRST':
    srs.column_dimensions[c].hidden = True
for k in range(20):
    r = 5 + k * 2
    srs[f'T{r}'] = pos_index('ser', k + 1)
    sp = f'$T{r}'
    nm = f'B{r}'
    put(srs, nm, f'=IF({sp}="","",{ix("series", sp)})', Font(name=HEAD, size=12, bold=True, italic=True, color=P['title']), P['card'], LEFT, border=True)
    put(srs, f'C{r}', f'=IF({sp}="","",{ix("author", sp)})', font(10), P['card'], LEFT, border=True)
    tot = f'MAX(_xlfn.MAXIFS({rng("sof")},{rng("series")},{nm}),_xlfn.MAXIFS({rng("sno")},{rng("series")},{nm}),COUNTIF({rng("series")},{nm}))'
    rd = f'COUNTIFS({rng("series")},{nm},{rng("status")},"Read")'
    put(srs, f'D{r}', f'=IF({sp}="","",{rd}&" of "&{tot}&" read"&CHAR(10)&REPT("▰",ROUND({rd}/{tot}*8,0))&REPT("▱",8-ROUND({rd}/{tot}*8,0)))',
        font(10, True, P['bar']), P['card'], CENTER, border=True)
    avg = f'ROUND(AVERAGEIFS({rng("rating")},{rng("series")},{nm},{rng("rating")},">0")*2,0)/2'
    put(srs, f'E{r}', f'=IF({sp}="","",IFERROR({stars(avg)},""))', font(10, color=P['bar']), P['card'], CENTER, border=True)
    mn = f'_xlfn.MINIFS({rng("sno")},{rng("series")},{nm},{rng("status")},"<>Read")'
    nx = f'IF({mn}=0,_xlfn.MAXIFS({rng("sno")},{rng("series")},{nm})+1,{mn})'
    put(srs, f'F{r}', f'=IF({sp}="","",IF({rd}>={tot},"All read ✓","#"&{nx}&" "&IFERROR(INDEX({rng("title")},MATCH({nm}&"|"&{nx},{er("serkey")},0)),"(not in your Library yet)")))',
        font(10), P['card'], LEFT, border=True)
    for j in range(6):
        col, hcol = L(7 + j), L(14 + j)
        srs[f'{hcol}{r}'] = f'=IF({sp}="","",IFERROR(MATCH({nm}&"|"&{j + 1},{er("serkey")},0),"none"))'
        hp_ = f'IF(${hcol}{r}="none","",${hcol}{r})'
        cover_style(srs, f'{col}{r}', size=7.5)
        srs[f'{col}{r}'] = cover(hp_)
        put(srs, f'{col}{r + 1}', f'=IF(OR(${hcol}{r}="",${hcol}{r}="none"),IF(AND({sp}<>"",{j + 1}<={tot}),"#{j + 1} not added",""),"#{j + 1} "&IF({ix("status", f"${hcol}{r}")}="Read","✓ read",{ix("status", f"${hcol}{r}")}))',
            font(8.5, color=P['muted']), al=CENTER)
    srs.row_dimensions[r].height = 84
    srs.row_dimensions[r + 1].height = 16
    for c in 'BCDEF':
        srs.merge_cells(f'{c}{r}:{c}{r + 1}')

# =================================================================================================
# TBR & Wishlist
# =================================================================================================
tb = sheet('TBR & Wishlist', P['brand'], G16, rows=70)
title(tb, 'TBR & Wishlist', "Can't choose? Let the jar pick your next read. Below: your TBR pile and the books you want to buy.")
band(tb, 4, 'Pick my next read', 'B', 'Q')
for i, (lab, val, lst) in enumerate((('Mood (genre)', 'Any', LST['jarg']), ('Max pages', None, None), ('Shuffle (type anything)', '↻', None))):
    r = 5 + i
    put(tb, f'B{r}', lab, font(9.5, True, P['muted']), P['card'], Alignment(vertical='center', indent=1), border=True)
    put(tb, f'C{r}', val, font(11, True, P['brandInk']), P['rose'], CENTER, merge=f'D{r}', border=True)
    tb.row_dimensions[r].height = 26
    if lst:
        dv_list(tb, lst, f'C{r}')
tb.column_dimensions['B'].width = 23
put(tb, 'B8', f'=COUNT({er("jar")})&" books match"', font(9.5, color=P['muted'], italic=True), merge='D8')
tb['S5'] = f'=IF(COUNT({er("jar")})=0,"",RANDBETWEEN(1,COUNT({er("jar")}))+0*LEN($C$7))'
tb['S6'] = f'=IF($S$5="","",IFERROR(MATCH($S$5,{er("jar")},0),""))'
tb.column_dimensions['S'].hidden = True
p = '$S$6'
cover_style(tb, 'F5', merge='G12', size=12)
tb['F5'] = cover(p)
for r in range(5, 13):
    tb.row_dimensions[r].height = max(tb.row_dimensions[r].height or 0, 22)
put(tb, 'H5', '=IF($S$6="","Nothing matches: try another mood","Your next read is…")', font(10, True, P['muted'], italic=True),
    al=Alignment(vertical='bottom', indent=1), merge='Q5')
put(tb, 'H6', f'=IF({p}="","",{ix("title", p)})', Font(name=HEAD, size=22, bold=True, italic=True, color=P['title']),
    al=Alignment(vertical='center', indent=1, wrap_text=True), merge='Q8')
put(tb, 'H9', f'=IF({p}="","","by "&{ix("author", p)})', font(12, color=P['muted'], italic=True), al=Alignment(vertical='center', indent=1), merge='Q9')
put(tb, 'H10', f'=IF({p}="","",{ix("genre", p)}&IF({ix("trope", p)}="",""," · "&{ix("trope", p)})&IF(N({ix("pages", p)})=0,""," · "&{ix("pages", p)}&" pages"))',
    font(10.5), al=Alignment(vertical='center', indent=1), merge='Q10')
put(tb, 'H11', '="Not feeling it? Type anything in the Shuffle box for another pick."', font(9.5, color=P['muted'], italic=True),
    al=Alignment(vertical='center', indent=1), merge='Q11')
band(tb, 14, '="Your TBR pile · "&COUNTIF(' + er('status') + ',"TBR")&" books"', 'B', 'Q')
for blk in range(2):
    r = 15 + blk * 4
    for j in range(16):
        col = L(2 + j)
        k = blk * 16 + j + 1
        tb[f'{col}{r + 3}'] = pos_index('tbridx', k)
        p = f'{col}${r + 3}'
        cover_style(tb, f'{col}{r}', size=7.5)
        tb[f'{col}{r}'] = cover(p)
        put(tb, f'{col}{r + 1}', f'=IF({p}="","",{ix("title", p)})', font(7.5, True), al=CENTER)
    tb.row_dimensions[r].height = 84
    tb.row_dimensions[r + 1].height = 24
    tb.row_dimensions[r + 2].height = 6
    hide_row(tb, r + 3)
band(tb, 24, '="Wishlist · "&' + CUR + '&TEXT(SUMIFS(' + rng('price') + ',' + rng('status') + ',"Wishlist"),"#,##0.00")&" to buy"', 'B', 'Q')
heads = [('B', 'B', 'Cover'), ('C', 'F', 'Title'), ('G', 'H', 'Author'), ('I', 'I', 'Format'), ('J', 'J', 'Price'),
         ('K', 'L', 'Release date'), ('M', 'M', 'Countdown'), ('N', 'Q', 'Buy link')]
for a, b, h in heads:
    put(tb, f'{a}25', h, font(9.5, True, P['headInk']), P['head'], CENTER, merge=f'{b}25' if a != b else None, border=True)
tb.row_dimensions[25].height = 24
for i in range(20):
    r = 26 + i
    tb[f'S{r}'] = pos_small('wish', i + 1)
    p = f'$S{r}'
    cover_style(tb, f'B{r}', size=7)
    tb[f'B{r}'] = cover(p)
    rel = ix('release', p)
    vals = [('C', 'F', f'=IF({p}="","",{ix("title", p)})', Font(name=HEAD, size=11, bold=True, color=P['ink'])),
            ('G', 'H', f'=IF({p}="","",{ix("author", p)})', font(10)),
            ('I', 'I', f'=IF({p}="","",{ix("format", p)}&"")', font(10)),
            ('J', 'J', f'=IF({p}="","",IF(N({ix("price", p)})=0,"",{CUR}&TEXT({ix("price", p)},"#,##0.00")))', font(10, True)),
            ('K', 'L', f'=IF({p}="","",IF(ISNUMBER({rel}),TEXT({rel},"mmm d, yyyy"),""))', font(10)),
            ('M', 'M', f'=IF({p}="","",IF(ISNUMBER({rel}),IF({rel}>{TODAY_},{rel}-{TODAY_}&" days","out now ✓"),""))', font(10, True, P['bar'])),
            ('N', 'Q', f'=IF({p}="","",{ix("link", p)}&"")', font(9, color=P['skyInk']))]
    for a, b, v, ff in vals:
        put(tb, f'{a}{r}', v, ff, P['card'], LEFT if a in 'CGN' else CENTER, merge=f'{b}{r}' if a != b else None, border=True)
    tb.row_dimensions[r].height = 58

HEAT_HI = {'blush': 'C76B8A', 'night': 'E58AA6', 'moonlit': 'FF9EC4'}[args.theme]
HEAT_LO = {'blush': 'F4C5D1', 'night': '7A4560', 'moonlit': '4C4A96'}[args.theme]
# =================================================================================================
# Reading Habit
# =================================================================================================
hb = sheet('Reading Habit', P['brand'], [2.5, 11, 1] + [3.7] * 31 + [9, 8, 8, 3, 8], rows=30)
title(hb, 'Reading Habit', 'Type the pages you read each day. Darker = you reached your daily goal.')
hb['AM2'] = f'={SY}'
hb['AN2'] = f'={DAILY}'
hb['AM1'] = f'={TODAY_}'
for c in ('AM', 'AN'):
    hb.column_dimensions[c].hidden = True
tiles = [('B', 'F', 'Pages logged', f'=SUM(Engine!${HP}${R0}:${HP}${R0 + 365})', '#,##0', 'rose'),
         ('H', 'M', 'Days you read', f'=COUNTIF(Engine!${HP}${R0}:${HP}${R0 + 365},">0")', '0', 'peach'),
         ('O', 'T', 'Current streak',
          f'=IFERROR(IF(INDEX(Engine!${HP}${R0}:${HP}${R0 + 365},$AM$1-DATE($AM$2,1,1)+1)>0,INDEX(Engine!${HS}${R0}:${HS}${R0 + 365},$AM$1-DATE($AM$2,1,1)+1),'
          f'INDEX(Engine!${HS}${R0}:${HS}${R0 + 365},$AM$1-DATE($AM$2,1,1)))&" days","0 days")', '@', 'lav'),
         ('V', 'AA', 'Longest streak', f'=MAX(Engine!${HS}${R0}:${HS}${R0 + 365})&" days"', '@', 'sky'),
         ('AC', 'AH', 'Average on reading days', f'=IFERROR(ROUND(AVERAGEIF(Engine!${HP}${R0}:${HP}${R0 + 365},">0"),0)&" pages","–")', '@', 'mint'),
         ('AI', 'AK', 'Daily goal', f'={DAILY}&" pages"', '@', 'sand')]
for a, b, lab, val, fmt, colr in tiles:
    put(hb, f'{a}4', lab, font(9, True, P[colr + 'Ink']), P[colr], CENTER, merge=f'{b}4')
    put(hb, f'{a}5', val, Font(name=HEAD, size=18, bold=True, color=P[colr + 'Ink']), P[colr], CENTER, fmt, merge=f'{b}5')
hb.row_dimensions[4].height, hb.row_dimensions[5].height = 20, 34
put(hb, 'B8', f'={SY}', font(10, True, P['headInk']), P['head'], CENTER, border=True)
for d in range(31):
    put(hb, f'{L(4 + d)}8', d + 1, font(8.5, True, P['headInk']), P['head'], CENTER, border=True)
for c, h in (('AI', 'Pages'), ('AJ', 'Days'), ('AK', 'Goal ✓')):
    put(hb, f'{c}8', h, font(9, True, P['headInk']), P['head'], CENTER, border=True)
hb.row_dimensions[8].height = 22
for m in range(12):
    r = 9 + m
    put(hb, f'B{r}', MONTHS[m], font(10, True, P['brandInk']), P['card'], LEFT, border=True)
    for d in range(31):
        put(hb, f'{L(4 + d)}{r}', None, font(8, color=P['ink']), P['card'], CENTER, border=True)
    put(hb, f'AI{r}', f'=SUM(D{r}:AH{r})', font(10, True), P['auto'], CENTER, '#,##0;;"–"', border=True)
    put(hb, f'AJ{r}', f'=COUNTIF(D{r}:AH{r},">0")', font(10), P['auto'], CENTER, '0;;"–"', border=True)
    put(hb, f'AK{r}', f'=COUNTIF(D{r}:AH{r},">="&$AN$2)', font(10, True, P['bar']), P['auto'], CENTER, '0;;"–"', border=True)
    hb.row_dimensions[r].height = 24
grid = 'D9:AH20'
cf(hb, grid, 'DAY(DATE($AM$2,ROW()-8,COLUMN()-3))<>COLUMN()-3', P['bg'], P['bg'])
cf(hb, grid, f'DATE($AM$2,ROW()-8,COLUMN()-3)=$AM$1', None, P['brandInk'], True)
cf(hb, grid, 'AND(ISNUMBER(D9),D9>=$AN$2)', HEAT_HI, '12141D' if MOON else 'FFFFFF', True)
cf(hb, grid, 'AND(ISNUMBER(D9),D9>0)', HEAT_LO)
put(hb, 'B22', 'Color key:', font(9, True, P['muted']))
put(hb, 'D22', None, bg=HEAT_LO, merge='E22')
put(hb, 'F22', 'some reading', font(9, color=P['muted']), merge='J22')
put(hb, 'K22', None, bg=HEAT_HI, merge='L22')
put(hb, 'M22', 'daily goal reached', font(9, color=P['muted']), merge='R22')
for c in (L(4 + d) for d in range(31)):
    for r in range(9, 21):
        hb[f'{c}{r}'].number_format = '0;;'

# =================================================================================================
# Challenge
# =================================================================================================
PROMPTS = ['A book with a pink cover', 'A classic you always meant to read', 'A book under 200 pages', 'A book over 500 pages',
           'A book set by the sea', 'A book from the library', 'An audiobook', 'A book a friend loves',
           'A book with a map inside', 'The next book in a series you started', 'A book set in winter', 'A one-word title',
           'A cozy mystery', 'A book translated into English', 'A book you bought for its cover', 'A number in the title',
           'A reread of an old favorite', 'A book set somewhere you want to visit', 'A book from your TBR for over a year',
           'A book with a dragon, ghost or witch', 'A book published the year you were born', 'A book in one sitting',
           'A book that made you cry', 'Your pick: anything you like']
chg = sheet('Challenge', P['brand'], [2.5, 5, 56, 46, 9.5, 16, 2.5], rows=34)
title(chg, '="Reading Challenge "&' + SY, '24 prompts for the year. Pick a book for each one: it ticks itself when you finish it.')
done = f'COUNTIF(F6:F29,"✓ Done")'
put(chg, 'B4', f'={done}&" of 24 done   "&REPT("▰",ROUND({done}/24*24,0))&REPT("▱",24-ROUND({done}/24*24,0))', font(12, True, P['bar']), al=Alignment(vertical='center'), merge='F4')
chg.row_dimensions[4].height = 28
for i, h in enumerate(['#', 'Prompt', 'My book (pick from Library)', 'Cover', 'Done?']):
    put(chg, f'{L(2 + i)}5', h, font(9.5, True, P['headInk']), P['head'], CENTER, border=True)
chg.column_dimensions['H'].hidden = True
for i, pr in enumerate(PROMPTS):
    r = 6 + i
    put(chg, f'B{r}', i + 1, Font(name=HEAD, size=12, bold=True, italic=True, color=P['brand']), P['card'], CENTER, border=True)
    put(chg, f'C{r}', pr, font(10.5), P['card'], LEFT, border=True)
    put(chg, f'D{r}', None, Font(name=HEAD, size=10.5, bold=True, color=P['ink']), P['input'], LEFT, border=True)
    chg[f'H{r}'] = f'=IF(D{r}="","",IFERROR(MATCH(D{r},{rng("title")},0),""))'
    cover_style(chg, f'E{r}', size=6.5)
    chg[f'E{r}'] = cover(f'$H{r}')
    put(chg, f'F{r}', f'=IF($H{r}="","",IF(AND({ix("status", f"$H{r}")}="Read",YEAR(N({ix("finish", f"$H{r}")}))={SY}),"✓ Done",{ix("status", f"$H{r}")}))',
        font(10, True, P['ink']), P['card'], CENTER, border=True)
    chg.row_dimensions[r].height = 52
dv_list(chg, rng('title'), 'D6:D29', 'Pick a book from your Library', strict=False)
cf(chg, 'F6:F29', 'F6="✓ Done"', P['mint'], P['mintInk'], True)

# =================================================================================================
# Calendar
# =================================================================================================
cal = sheet('Calendar', P['brand'], [2.5] + [21] * 7 + [2.5], rows=40)
title(cal, 'Reading Calendar', 'The books you finish appear on their day, with starts, library returns and new releases.')
put(cal, 'B4', 'Month', font(9.5, True, P['muted']), al=Alignment(horizontal='right', vertical='center'))
put(cal, 'C4', MONTHS[(TODAY.month - 1) if TODAY else 9], font(12, True, P['brandInk']), P['rose'], CENTER, border=True)
put(cal, 'D4', 'Year', font(9.5, True, P['muted']), al=Alignment(horizontal='right', vertical='center'))
put(cal, 'E4', YEAR, font(12, True, P['brandInk']), P['rose'], CENTER, border=True)
dv_list(cal, LST['month'], 'C4')
dv_list(cal, '"2024,2025,2026,2027,2028,2029,2030,2031,2032"', 'E4')
cal['K4'] = f'=MATCH(C4,{LST["month"]},0)'
cal['K5'] = f'=DATE(E4,K4,1)'
cal['K6'] = f'={TODAY_}'
cal.column_dimensions['K'].hidden = True
put(cal, 'F4', '=C4&" "&E4', Font(name=HEAD, size=20, bold=True, italic=True, color=P['title']), al=Alignment(horizontal='right', vertical='center'), merge='H4')
cal.row_dimensions[4].height = 30
for d, n in enumerate(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']):
    put(cal, f'{L(2 + d)}6', n, font(9.5, True, P['headInk']), P['head'], CENTER, border=True)
cal.row_dimensions[6].height = 22
for w in range(6):
    r = 7 + w * 4
    for d in range(7):
        col = L(2 + d)
        dref = f'{col}{r}'
        put(cal, dref, f'=$K$5-WEEKDAY($K$5)+{w * 7 + d + 1}', font(10, True, P['brandInk']), P['card'], Alignment(horizontal='left', vertical='center', indent=1), 'd')
        cal[f'{col}{r + 3}'] = f'=IFERROR(MATCH({dref},{rng("finish")},0),"")'
        cover_style(cal, f'{col}{r + 1}', size=7.5)
        cal[f'{col}{r + 1}'] = cover(f'{col}${r + 3}')
        ln = lambda k, pre: (f'IF(ISNA(MATCH({dref},{rng(k)},0)),"","{pre}"&INDEX({rng("title")},MATCH({dref},{rng(k)},0))'
                             f'&IF(COUNTIF({rng(k)},{dref})>1," +"&(COUNTIF({rng(k)},{dref})-1),"")&CHAR(10))')
        put(cal, f'{col}{r + 2}', '=' + '&'.join([ln('finish', '✓ '), ln('start', 'Started: '), ln('ret', 'Return: '), ln('release', '★ Out: ')]),
            font(7.5, color=P['ink']), P['card'], Alignment(vertical='top', wrap_text=True))
        for x in range(3):
            c = cal[f'{col}{r + x}']
            c.border = Border(left=side, right=side, top=side if x == 0 else None, bottom=side if x == 2 else None)
    cal.row_dimensions[r].height = 16
    cal.row_dimensions[r + 1].height = 70
    cal.row_dimensions[r + 2].height = 40
    hide_row(cal, r + 3)
    area = f'B{r}:H{r + 2}'
    cf(cal, area, f'MONTH(B${r})<>$K$4', P['auto'], P['grey'])
    cf(cal, f'B{r}:H{r}', f'B{r}=$K$6', P['today'], P['brandInk'], True)

# =================================================================================================
# Year in Books ("wrapped")
# =================================================================================================
yb = sheet('Year in Books', P['brand'], G16, rows=60)
put(yb, 'B1', '="Your "&IF($P$2&""="All","reading life",$P$2)&" in books"', Font(name=HEAD, size=28, italic=True, bold=True, color=P['title']),
    al=Alignment(vertical='bottom'), merge='L1')
yb.row_dimensions[1].height = 46
put(yb, 'B2', 'Your year, wrapped: the numbers, the favorites and every cover.', font(10.5, color=P['muted'], italic=True), merge='L2')
put(yb, 'N2', 'Year', font(10, True, P['muted']), al=Alignment(horizontal='right', vertical='center'), merge='O2')
put(yb, 'P2', YEAR, font(12, True, P['brandInk']), P['card'], CENTER, merge='Q2', border=True)
dv_list(yb, LST['year'], 'P2')
wn = f'COUNTIF({er("wrap")},1)'
big = [('books finished', f'={wn}', '0', 'rose'), ('pages turned', f'=SUM({er("wpages")})', '#,##0', 'peach'),
       ('hours of audiobooks', f'=SUM({er("whours")})', '0.0', 'lav'),
       ('average rating', f'=IFERROR(AVERAGEIFS({er("rate")},{er("wrap")},1,{er("rate")},">0"),0)', '0.0', 'sand')]
for i, (lab, val, fmt, colr) in enumerate(big):
    a, b = L(2 + 4 * i), L(5 + 4 * i)
    put(yb, f'{a}4', val, Font(name=HEAD, size=34, bold=True, italic=True, color=P[colr + 'Ink']), P[colr], CENTER, fmt, merge=f'{b}4')
    put(yb, f'{a}5', lab, font(10.5, True, P[colr + 'Ink']), P[colr], CENTER, merge=f'{b}5')
yb.row_dimensions[4].height, yb.row_dimensions[5].height = 56, 22
pers = [('Your top genre', '=' + top_of('ChartData!$J$20:$J$39', 'ChartData!$F$20:$F$39')),
        ('Your top trope', '=' + top_of('ChartData!$C$62:$C$101', 'ChartData!$A$62:$A$101')),
        ('Your top author', f'=IF(MAX({er("wauth")})=0,"–",INDEX({rng("author")},MATCH(MAX({er("wauth")}),{er("wauth")},0)))'),
        ('Your busiest month', f'=IF(MAX(ChartData!$D$2:$D$13)=0,"–",INDEX({LST["month"]},MATCH(MAX(ChartData!$D$2:$D$13),ChartData!$D$2:$D$13,0)))')]
for i, (lab, val) in enumerate(pers):
    a, b = L(2 + 4 * i), L(5 + 4 * i)
    put(yb, f'{a}7', lab, font(9.5, True, P['muted']), P['card'], CENTER, merge=f'{b}7')
    put(yb, f'{a}8', val, Font(name=HEAD, size=15, bold=True, color=P['title']), P['card'], CENTER, merge=f'{b}8')
yb.row_dimensions[7].height, yb.row_dimensions[8].height = 20, 34
band(yb, 10, 'Highlights', 'B', 'Q')
cards = [('Favorite read', 'wfav', lambda p: f'{ix("stars", p)}'), ('Longest book', 'long', lambda p: f'{ix("pages", p)}&" pages"'),
         ('Fastest read', 'fast', lambda p: f'{ix("days", p)}&IF({ix("days", p)}=1," day"," days")'),
         ('Spiciest read', 'wspice', lambda p: f'{ix("peppers", p)}')]
for i, (lab, key, sub) in enumerate(cards):
    a, b, c_, d_ = L(2 + 4 * i), L(3 + 4 * i), L(4 + 4 * i), L(5 + 4 * i)
    put(yb, f'{a}11', lab, Font(name=HEAD, size=12, bold=True, italic=True, color=P['brandInk']), P['rose'], CENTER, merge=f'{d_}11')
    yb[f'{a}13'] = pos_small(key, 1)
    p = f'{a}$13'
    cover_style(yb, f'{a}12', merge=f'{b}12', size=10)
    yb[f'{a}12'] = cover(p)
    put(yb, f'{c_}12', f'=IF({p}="","",{ix("title", p)}&CHAR(10)&"by "&{ix("author", p)}&CHAR(10)&CHAR(10)&{sub(p)})',
        font(10, True), P['card'], Alignment(vertical='center', wrap_text=True, indent=1), merge=f'{d_}12')
yb.row_dimensions[11].height = 24
yb.row_dimensions[12].height = 160
hide_row(yb, 13)
band(yb, 15, 'Month by month', 'B', 'Q')
for r in range(16, 31):
    yb.row_dimensions[r].height = 15
ch = bars(Reference(cd, min_col=1, min_row=2, max_row=13), Reference(cd, min_col=4, min_row=2, max_row=13), 'Books finished each month', CHART[0], cd)
place(yb, ch, 'B16', 24.6, 7.4)
ch = donut(Reference(cd, min_col=14, min_row=20, max_row=26), Reference(cd, min_col=15, min_row=20, max_row=26), 'Genres', CHART[:7])
place(yb, ch, 'N16', 8.1, 7.4)
band(yb, 32, '="Every book you finished · "&' + wn, 'B', 'Q')
for blk in range(3):
    r = 33 + blk * 3
    for j in range(16):
        col = L(2 + j)
        yb[f'{col}{r + 2}'] = pos_small('wrapcov', blk * 16 + j + 1)
        p = f'{col}${r + 2}'
        cover_style(yb, f'{col}{r}', size=7)
        yb[f'{col}{r}'] = cover(p)
        put(yb, f'{col}{r + 1}', f'=IF({p}="","",TEXT({ix("finish", p)},"mmm d"))', font(7.5, color=P['muted']), al=CENTER)
    yb.row_dimensions[r].height = 84
    yb.row_dimensions[r + 1].height = 14
    hide_row(yb, r + 2)

# =================================================================================================
# Example books
# =================================================================================================
D = dt.date
BOOKS = [
    # title, author, series, no, of, genre, trope, format, pages, hours, own, start, finish, dnf, rating, spice, fav, pread, price, release, ret, isbn, quote, review
    ('A Study in Scarlet', 'Arthur Conan Doyle', 'Sherlock Holmes', 1, 9, 'Mystery', 'Detective duo', 'Ebook', 160, None, 'Own it', D(2026, 9, 2), D(2026, 9, 6), None, 4, 0, None, None, None, None, None, '', '', 'Where it all starts. Watson is the best narrator.'),
    ('The Sign of Four', 'Arthur Conan Doyle', 'Sherlock Holmes', 2, 9, 'Mystery', 'Detective duo', 'Ebook', 144, None, 'Own it', D(2026, 10, 1), D(2026, 10, 4), None, 4, 0, None, None, None, None, None, '', '', ''),
    ('Treasure Island', 'Robert Louis Stevenson', '', None, None, 'Adventure', 'Quest', 'Audiobook', 272, 7.2, 'Audio app', D(2026, 10, 10), D(2026, 10, 18), None, 3.5, 0, None, None, None, None, None, '', '', 'Perfect for long walks.'),
    ('The Wonderful Wizard of Oz', 'L. Frank Baum', 'Oz', 1, 14, 'Fantasy', 'Quest', 'Physical', 224, None, 'Own it', D(2026, 11, 2), D(2026, 11, 8), None, 4, 0, None, None, None, None, None, '', '', ''),
    ('Peter Pan', 'J. M. Barrie', '', None, None, "Children's", 'Found family', 'Kindle', 192, None, 'Kindle Unlimited', D(2026, 11, 12), D(2026, 11, 16), None, 3.5, 0, None, None, None, None, None, '', '', ''),
    ('A Christmas Carol', 'Charles Dickens', '', None, None, 'Classic', 'Second chance', 'Physical', 112, None, 'Own it', D(2026, 12, 18), D(2026, 12, 23), None, 5, 0, 'Yes', None, None, None, None, '', 'I will honour Christmas in my heart, and try to keep it all the year.', 'My December tradition. Short, cozy and it still makes me tear up.'),
    ('Pride and Prejudice', 'Jane Austen', '', None, None, 'Romance', 'Enemies to lovers', 'Physical', 480, None, 'Own it', D(2027, 1, 2), D(2027, 1, 9), None, 5, 1, 'Yes', None, None, None, None, '9780141439518', 'I could easily forgive his pride, if he had not mortified mine.', 'The original enemies to lovers. Witty, warm and the slowest of slow burns. I reread it every winter.'),
    ('Jane Eyre', 'Charlotte Brontë', '', None, None, 'Gothic', 'Forbidden love', 'Kindle', 624, None, 'Own it', D(2027, 1, 10), D(2027, 1, 24), None, 4.5, 1, 'Yes', None, None, None, None, '9780141441146', 'I am no bird; and no net ensnares me.', 'Moody, brave and so modern. The middle drags a little, the ending is worth it.'),
    ('Frankenstein', 'Mary Shelley', '', None, None, 'Horror', 'Morally grey', 'Audiobook', 280, 8.6, 'Audio app', D(2027, 1, 25), D(2027, 2, 1), None, 4, 0, None, None, None, None, None, '9780141439471', 'Beware; for I am fearless, and therefore powerful.', ''),
    ('Emma', 'Jane Austen', '', None, None, 'Romance', 'Friends to lovers', 'Physical', 474, None, 'Library', D(2027, 2, 2), D(2027, 2, 16), None, 4, 0, None, None, None, None, D(2027, 2, 20), '9780141439587', '', 'Emma is a menace and I love her.'),
    ('The Adventures of Sherlock Holmes', 'Arthur Conan Doyle', 'Sherlock Holmes', 3, 9, 'Mystery', 'Detective duo', 'Audiobook', 307, 10.3, 'Audio app', D(2027, 2, 17), D(2027, 2, 27), None, 4.5, 0, None, None, None, None, None, '', '', 'Twelve cozy little mysteries.'),
    ('Dracula', 'Bram Stoker', '', None, None, 'Gothic', 'Vampires', 'Ebook', 488, None, 'Own it', D(2027, 3, 1), D(2027, 3, 14), None, 4, 1, None, None, None, None, None, '9780141439846', '', 'Told in letters and diaries, like reading someone\'s mail. Creepy in the best way.'),
    ('Persuasion', 'Jane Austen', '', None, None, 'Romance', 'Second chance', 'Physical', 272, None, 'Own it', D(2027, 3, 15), D(2027, 3, 20), None, 5, 1, 'Yes', None, None, None, None, '9780141439686', 'You pierce my soul. I am half agony, half hope.', 'THE LETTER. Second chance romance done perfectly.'),
    ('Moby-Dick', 'Herman Melville', '', None, None, 'Classic', 'Quest', 'Physical', 720, None, 'Library', D(2027, 3, 22), None, 'Yes', 2, 0, None, 210, None, None, D(2027, 4, 12), '', '', 'Too many chapters about whales. Maybe one day.'),
    ('The Count of Monte Cristo', 'Alexandre Dumas', '', None, None, 'Adventure', 'Revenge', 'Physical', 1276, None, 'Own it', D(2027, 3, 25), D(2027, 4, 28), None, 5, 0, 'Yes', None, None, None, None, '9780140449266', 'All human wisdom is contained in these two words: wait and hope.', 'The ultimate revenge story. 1,276 pages and I wanted more.'),
    ('Wuthering Heights', 'Emily Brontë', '', None, None, 'Gothic', 'Forbidden love', 'Kindle', 416, None, 'Kindle Unlimited', D(2027, 4, 29), D(2027, 5, 8), None, 3.5, 2, None, None, None, None, None, '9780141439556', 'Whatever our souls are made of, his and mine are the same.', 'Everyone is terrible and I could not stop reading.'),
    ('North and South', 'Elizabeth Gaskell', '', None, None, 'Romance', 'Enemies to lovers', 'Audiobook', 521, 19.5, 'Audio app', D(2027, 5, 9), D(2027, 5, 26), None, 4.5, 1, 'Yes', None, None, None, None, '9780140434248', '', 'If you loved Pride and Prejudice, read this next. Mr Thornton!'),
    ('Sense and Sensibility', 'Jane Austen', '', None, None, 'Romance', 'Love triangle', 'Physical', 409, None, 'Own it', D(2027, 5, 27), D(2027, 6, 6), None, 4, 0, None, None, None, None, None, '9780141439662', '', ''),
    ('The Picture of Dorian Gray', 'Oscar Wilde', '', None, None, 'Gothic', 'Morally grey', 'Ebook', 254, None, 'Own it', D(2027, 6, 7), D(2027, 6, 11), None, 4, 0, None, None, None, None, None, '9780141439570', 'The only way to get rid of a temptation is to yield to it.', 'Every line is a quote.'),
    ('Little Women', 'Louisa May Alcott', 'Little Women', 1, 4, 'Classic', 'Sisters', 'Physical', 449, None, 'Own it', D(2027, 6, 12), D(2027, 6, 27), None, 5, 0, 'Yes', None, None, None, None, '9780143106654', "I'm not afraid of storms, for I'm learning how to sail my ship.", 'Found family, sisters, cozy winters. Cried twice.'),
    ('Northanger Abbey', 'Jane Austen', '', None, None, 'Romance', 'Haunted house', 'Physical', 272, None, 'Library', D(2027, 6, 28), D(2027, 7, 3), None, 3.5, 0, None, None, None, None, D(2027, 7, 15), '9780141439792', '', 'A gothic parody. Catherine is adorable.'),
    ('Great Expectations', 'Charles Dickens', '', None, None, 'Classic', 'Coming of age', 'Audiobook', 544, 18.5, 'Audio app', D(2027, 7, 4), D(2027, 7, 21), None, 3.5, 0, None, None, None, None, None, '9780141439563', '', ''),
    ('Anna Karenina', 'Leo Tolstoy', '', None, None, 'Literary Fiction', 'Forbidden love', 'Physical', 864, None, 'Own it', D(2027, 7, 22), D(2027, 8, 25), None, 4.5, 1, None, None, None, None, None, '9780143035008', 'All happy families are alike; each unhappy family is unhappy in its own way.', 'Long but so rewarding. Levin chapters = farming ASMR.'),
    ('Mansfield Park', 'Jane Austen', '', None, None, 'Romance', 'Slow burn', 'Kindle', 480, None, 'Own it', D(2027, 8, 26), D(2027, 9, 6), None, 3, 0, None, None, None, None, None, '9780141439808', '', ''),
    ('The Secret Garden', 'Frances Hodgson Burnett', '', None, None, "Children's", 'Found family', 'Physical', 304, None, 'Own it', D(2027, 9, 7), D(2027, 9, 10), None, 4.5, 0, 'Yes', None, None, None, None, '9780143106456', 'If you look the right way, you can see that the whole world is a garden.', 'Pure comfort.'),
    ("Alice's Adventures in Wonderland", 'Lewis Carroll', '', None, None, 'Fantasy', 'Quest', 'Audiobook', 160, 2.8, 'Audio app', D(2027, 9, 11), D(2027, 9, 13), None, 4, 0, None, None, None, None, None, '9780141439761', '', ''),
    ('The Strange Case of Dr Jekyll and Mr Hyde', 'Robert Louis Stevenson', '', None, None, 'Horror', 'Secret identity', 'Ebook', 144, None, 'Own it', D(2027, 9, 14), D(2027, 9, 15), None, 3.5, 0, None, None, None, None, None, '9780141439730', '', 'Read it in one sitting on a rainy night.'),
    ('Middlemarch', 'George Eliot', '', None, None, 'Literary Fiction', 'Slow burn', 'Physical', 880, None, 'Own it', D(2027, 9, 16), D(2027, 10, 12), None, 4, 0, None, None, None, None, None, '9780141439549', '', ''),
    ('Les Misérables', 'Victor Hugo', '', None, None, 'Historical Fiction', 'Second chance', 'Kindle', 1463, None, 'Kindle Unlimited', D(2027, 8, 1), None, 'Yes', 3, 0, None, 310, None, None, None, '', '', 'Paused at the sewers chapter. Will finish one day.'),
    ('The Woman in White', 'Wilkie Collins', '', None, None, 'Mystery', 'Secret identity', 'Physical', 720, None, 'Own it', D(2027, 10, 8), None, None, None, 0, None, 412, None, None, None, '9780141439617', '', ''),
    ('The Time Machine', 'H. G. Wells', '', None, None, 'Sci-Fi', 'Time travel', 'Audiobook', 128, 3.6, 'Audio app', D(2027, 10, 14), None, None, None, 0, None, 70, None, None, None, '9780141439976', '', ''),
    ('Anne of Green Gables', 'L. M. Montgomery', 'Anne of Green Gables', 1, 8, "Children's", 'Coming of age', 'Ebook', 320, None, 'Own it', D(2027, 10, 16), None, None, None, 0, None, 96, None, None, None, '', '', ''),
    ('Anne of Avonlea', 'L. M. Montgomery', 'Anne of Green Gables', 2, 8, "Children's", 'Small town', 'Ebook', 288, None, 'Own it', None, None, None, None, 0, None, None, None, None, None, '', '', ''),
    ('Anne of the Island', 'L. M. Montgomery', 'Anne of Green Gables', 3, 8, "Children's", 'Friends to lovers', 'Ebook', 256, None, 'Own it', None, None, None, None, 0, None, None, None, None, None, '', '', ''),
    ('The Hound of the Baskervilles', 'Arthur Conan Doyle', 'Sherlock Holmes', 5, 9, 'Mystery', 'Detective duo', 'Physical', 256, None, 'Own it', None, None, None, None, 0, None, None, None, None, None, '', '', ''),
    ('Little Men', 'Louisa May Alcott', 'Little Women', 2, 4, "Children's", 'Found family', 'Physical', 368, None, 'Library', None, None, None, None, 0, None, None, None, None, D(2027, 11, 2), '', '', ''),
    ('The Phantom of the Opera', 'Gaston Leroux', '', None, None, 'Gothic', 'Forbidden love', 'Kindle', 360, None, 'Kindle Unlimited', None, None, None, None, 0, None, None, None, None, None, '', '', ''),
    ('The Age of Innocence', 'Edith Wharton', '', None, None, 'Romance', 'Forbidden love', 'Physical', 304, None, 'Own it', None, None, None, None, 0, None, None, None, None, None, '', '', ''),
    ('A Room with a View', 'E. M. Forster', '', None, None, 'Romance', 'Slow burn', 'Physical', 240, None, 'Borrowed', None, None, None, None, 0, None, None, None, None, None, '', '', ''),
    ('The Scarlet Pimpernel', 'Baroness Orczy', '', None, None, 'Adventure', 'Secret identity', 'Ebook', 288, None, 'Own it', None, None, None, None, 0, None, None, None, None, None, '', '', ''),
    ('The Three Musketeers', 'Alexandre Dumas', '', None, None, 'Adventure', 'Found family', 'Physical', 704, None, 'Own it', None, None, None, None, 0, None, None, None, None, None, '', '', ''),
    ('Villette', 'Charlotte Brontë', '', None, None, 'Gothic', 'Slow burn', 'Physical', 576, None, 'Own it', None, None, None, None, 0, None, None, None, None, None, '', '', ''),
    ('Pride and Prejudice (Illustrated Edition)', 'Jane Austen', '', None, None, 'Romance', 'Enemies to lovers', 'Physical', 512, None, 'Want to buy', None, None, None, None, 0, None, None, 32.00, D(2027, 11, 12), None, '', '', 'Gift idea for my sister too.'),
    ('The Wind in the Willows', 'Kenneth Grahame', '', None, None, "Children's", 'Found family', 'Physical', 256, None, 'Want to buy', None, None, None, None, 0, None, None, 18.99, D(2027, 11, 20), None, '', '', ''),
    ('Emma (Clothbound)', 'Jane Austen', '', None, None, 'Romance', 'Friends to lovers', 'Physical', 474, None, 'Want to buy', None, None, None, None, 0, None, None, 24.50, D(2027, 12, 3), None, '', '', ''),
    ('Persuasion (Collector\'s Edition)', 'Jane Austen', '', None, None, 'Romance', 'Second chance', 'Physical', 288, None, 'Want to buy', None, None, None, None, 0, None, None, 29.00, D(2028, 1, 15), None, '', '', ''),
]
KEYS = ['title', 'author', 'series', 'sno', 'sof', 'genre', 'trope', 'format', 'pages', 'hours', 'own', 'start', 'finish', 'dnf',
        'rating', 'spice', 'fav', 'pread', 'price', 'release', 'ret', 'isbn', 'quote', 'review']
if args.books_json:
    import json
    with open(args.books_json, 'w') as fh:
        json.dump([dict(title=b[0], author=b[1], genre=b[5], trope=b[6]) for b in BOOKS], fh, indent=1)
if not args.empty:
    PDC = {}
    _pdf = os.path.join(HERE, '..', 'book-tracker-dark-premium', 'covers-pd', 'pd_covers.json')
    if MOON and os.path.exists(_pdf):
        import json as _json
        PDC = _json.load(open(_pdf))
    for i, b in enumerate(BOOKS):
        r = R0 + i
        for k, v in zip(KEYS, b):
            if v in (None, ''):
                continue
            if k == 'spice' and v == 0:
                continue
            if isinstance(v, dt.date):
                v = dt.datetime(v.year, v.month, v.day)
            lib[f'{LC[k]}{r}'] = v
        lib[f'{LC["link"]}{r}'] = 'yourfavoritebookshop.com' if b[10] == 'Want to buy' else None
        if MOON and str(i) in PDC:   # a real public-domain vintage cover (Wikimedia Commons)
            lib[f'{LC["clink"]}{r}'] = PDC[str(i)]['img']
    # Reading Habit: pages per day up to "today" (or Oct 20 2027)
    rnd = random.Random(7)
    end = min(TODAY or D(2027, 10, 20), D(2027, 12, 31))
    d = D(2027, 1, 1)
    while d <= end:
        if rnd.random() < 0.8:
            hb[f'{L(3 + d.day)}{8 + d.month}'] = rnd.choice([8, 12, 15, 18, 22, 25, 28, 30, 35, 40, 45, 52, 60])
        d += dt.timedelta(days=1)
    picks = {1: 'Persuasion', 2: 'Jane Eyre', 3: 'The Strange Case of Dr Jekyll and Mr Hyde', 4: 'The Count of Monte Cristo',
             5: 'Treasure Island', 6: 'Emma', 7: 'Frankenstein', 8: 'North and South', 10: 'The Adventures of Sherlock Holmes',
             11: 'Little Women', 12: 'Emma', 13: 'The Woman in White', 14: 'Anna Karenina', 17: 'Pride and Prejudice',
             19: 'Anne of Green Gables', 20: 'Dracula', 22: 'The Picture of Dorian Gray', 23: 'Little Women'}
    for n, t in picks.items():
        chg[f'D{5 + n}'] = t
    bp['C4'] = 'Persuasion'
    tb['C5'] = 'Any'
else:
    bp['C4'] = None


# =================================================================================================
# Monthly Goals (Moonlit edition): a book goal and a page goal for each month, the moon fills up
# =================================================================================================
if MOON:
    BARN = 10
    W = [2.5, 14, 9, 9, 7.5] + [2.4] * BARN + [6, 3, 10, 10, 7.5] + [2.4] * BARN + [6, 2.5]
    mg = sheet('Monthly Goals', P['brand'], W, rows=30)
    title(mg, 'Monthly Goals', 'Set a book goal and a page goal for each month. The moon grows as you read: full moon = goal reached.')
    BS, BE = L(6), L(5 + BARN)            # book bar F..O
    PS, PE = L(23), L(22 + BARN)          # page bar W..AF? (computed below)
    c_bg, c_bd, c_bp, c_bm = 'C', 'D', 'E', L(6 + BARN)           # goal, read, %, moon
    c_pg, c_pd, c_pp = L(8 + BARN), L(9 + BARN), L(10 + BARN)
    PS, PE, c_pm = L(11 + BARN), L(10 + 2 * BARN), L(11 + 2 * BARN)
    MOONS = '"🌑","🌒","🌓","🌔","🌕"'
    def moon(pct):
        return f'=IF({pct}="","",CHOOSE(MIN(5,INT({pct}*4)+1),{MOONS}))'
    # summary tiles
    tiles = [('B', 'D', 'Year', f'={DY}', '0', 'sand'),
             ('E', L(5 + 4), 'Books read', f'=SUM({c_bd}8:{c_bd}19)', '0', 'rose'),
             (L(6 + 4), c_bm, 'Book goals met', f'=COUNTIF({c_bm}8:{c_bm}19,"🌕")&" of 12"', '@', 'lav'),
             (c_pg, c_pp, 'Pages read', f'=SUM({c_pd}8:{c_pd}19)', '#,##0', 'sky'),
             (PS, c_pm, 'Page goals met', f'=COUNTIF({c_pm}8:{c_pm}19,"🌕")&" of 12"', '@', 'mint')]
    for a, b, lab, val, fmt, colr in tiles:
        put(mg, f'{a}4', lab, font(9, True, P[colr + 'Ink']), P[colr], CENTER, merge=f'{b}4')
        put(mg, f'{a}5', val, Font(name=HEAD, size=18, bold=True, color=P[colr + 'Ink']), P[colr], CENTER, fmt, merge=f'{b}5')
    mg.row_dimensions[4].height, mg.row_dimensions[5].height = 20, 34
    heads = [('B', 'B', 'Month'), (c_bg, c_bg, 'Book goal'), (c_bd, c_bd, 'Books read'), (c_bp, c_bp, '%'),
             (BS, BE, 'Books progress'), (c_bm, c_bm, 'Moon'),
             (c_pg, c_pg, 'Page goal'), (c_pd, c_pd, 'Pages read'), (c_pp, c_pp, '%'), (PS, PE, 'Pages progress'), (c_pm, c_pm, 'Moon')]
    for a, b, h in heads:
        put(mg, f'{a}7', h, font(9.5, True, P['headInk']), P['head'], CENTER, merge=None if a == b else f'{b}7', border=True)
    mg.row_dimensions[7].height = 24
    for m in range(12):
        r = 8 + m
        put(mg, f'B{r}', MONTHS[m], font(10.5, True, P['brandInk']), P['card'], Alignment(vertical='center', indent=1), border=True)
        put(mg, f'{c_bg}{r}', 3, font(11, True), P['input'], CENTER, '0', border=True)
        put(mg, f'{c_bd}{r}', f'=ChartData!B{2 + m}', font(11, True), P['auto'], CENTER, '0', border=True)
        put(mg, f'{c_bp}{r}', f'=IF(N({c_bg}{r})=0,"",{c_bd}{r}/{c_bg}{r})', font(10, True, P['brandInk']), P['auto'], CENTER, '0%', border=True)
        put(mg, f'{c_bm}{r}', moon(f'{c_bp}{r}'), font(16), P['auto'], CENTER, border=True)
        put(mg, f'{c_pg}{r}', 1000, font(11, True), P['input'], CENTER, '#,##0', border=True)
        put(mg, f'{c_pd}{r}', f'=ChartData!C{2 + m}', font(11, True), P['auto'], CENTER, '#,##0', border=True)
        put(mg, f'{c_pp}{r}', f'=IF(N({c_pg}{r})=0,"",{c_pd}{r}/{c_pg}{r})', font(10, True, P['brandInk']), P['auto'], CENTER, '0%', border=True)
        put(mg, f'{c_pm}{r}', moon(f'{c_pp}{r}'), font(16), P['auto'], CENTER, border=True)
        for j in range(BARN):
            for col, pc, lit in ((L(6 + j), c_bp, P['brand']), (L(11 + BARN + j), c_pp, P['plum'])):
                put(mg, f'{col}{r}', None, bg=P['card'])
                cf(mg, f'{col}{r}', f'AND(${pc}{r}<>"",${pc}{r}>={(j + 0.5) / BARN:.2f})', lit)
        mg.row_dimensions[r].height = 28
    put(mg, 'B21', 'Year', font(10.5, True, P['headInk']), P['head'], Alignment(vertical='center', indent=1), border=True)
    for c, f_, fmt in ((c_bg, f'=SUM({c_bg}8:{c_bg}19)', '0'), (c_bd, f'=SUM({c_bd}8:{c_bd}19)', '0'),
                       (c_bp, f'=IF({c_bg}21=0,"",{c_bd}21/{c_bg}21)', '0%'), (c_bm, moon(f'{c_bp}21'), '@'),
                       (c_pg, f'=SUM({c_pg}8:{c_pg}19)', '#,##0'), (c_pd, f'=SUM({c_pd}8:{c_pd}19)', '#,##0'),
                       (c_pp, f'=IF({c_pg}21=0,"",{c_pd}21/{c_pg}21)', '0%'), (c_pm, moon(f'{c_pp}21'), '@')):
        put(mg, f'{c}21', f_, font(16 if 'CHOOSE' in f_ else 11, True, P['headInk']), P['head'], CENTER, fmt, border=True)
    mg.row_dimensions[21].height = 28
    put(mg, 'B23', 'How it works: type your own numbers in the Book goal and Page goal columns. "Books read" and "Pages read" count the books you finished each month '
        '(year = the year picked on the Dashboard). 🌑 0%  🌒 25%  🌓 50%  🌔 75%  🌕 100%: goal reached.',
        font(9.5, color=P['muted'], italic=True), al=LEFT, merge=f'{c_pm}24')
    mg.row_dimensions[23].height = mg.row_dimensions[24].height = 22


# =================================================================================================
# Mood Board (Moonlit edition): one month of reading on one page
# =================================================================================================
if MOON:
    MOODS = ['Cozy ☕', 'Swoony 💕', 'Spooky 🕯️', 'Teary 🥲', 'Adventurous 🧭', 'Dreamy 🌙', 'Thrilled ⚡', 'Peaceful 🌿', 'Curious 🔎', 'Cheerful 🌸']
    for i, v in enumerate(MOODS):
        ls[f'Q{i + 2}'] = v
    ls['Q1'] = 'Moods'
    mb = sheet('Mood Board', P['plum'], [2.5, 10.5, 10.5, 15, 15, 4, 11, 4, 11, 4, 11, 4, 11, 2.5], rows=30)
    title(mb, 'Monthly Mood Board', 'Pick a month: the books you finished, your book of the month and your reading mood, on one page.')
    for lab, c, val, lst, merge in (('Month', 'B', 'September' if not args.empty else MONTHS[0], LST['month'], 'D4'),
                                    ('Year', 'E', YEAR, LST['year'], 'H4')):
        put(mb, f'{c}4', lab, font(9.5, True, P['muted']), al=Alignment(horizontal='right', vertical='center', indent=1))
        cc = L(CI(c) + 1)
        put(mb, f'{cc}4', val, font(11, True, P['brandInk']), P['rose'], CENTER, merge=merge, border=True)
        dv_list(mb, lst, f'{cc}4')
    mb.row_dimensions[4].height = 26
    M = "IFERROR(MATCH($C$4,%s,0),0)" % LST['month']
    tiles = [('B', 'D', 'Books finished', f'=COUNT({er("mb")})', '0', 'rose'),
             ('E', 'G', 'Pages', f'=SUMIF({er("mb")},">0",{rng("pages")})', '#,##0', 'sky'),
             ('H', 'J', 'Average rating', f'=IFERROR(ROUND(SUMIF({er("mb")},">0",{er("rate")})/COUNT({er("mb")}),1),"–")', '0.0', 'lav'),
             ('K', 'M', 'Top mood / trope', '=IF(MAX($Q$40:$Q$1039)=0,"–",INDEX(' + rng('trope') + ',MATCH(MAX($Q$40:$Q$1039),$Q$40:$Q$1039,0)))', '@', 'sand')]
    for a, b, lab, val, fmt, colr in tiles:
        put(mb, f'{a}6', lab, font(9, True, P[colr + 'Ink']), P[colr], CENTER, merge=f'{b}6')
        put(mb, f'{a}7', val, Font(name=HEAD, size=18, bold=True, color=P[colr + 'Ink']), P[colr], CENTER, fmt, merge=f'{b}7')
    mb.row_dimensions[6].height, mb.row_dimensions[7].height = 20, 34
    # helper: trope score for the top mood (hidden column Q, rows 40.. line up with the Library)
    for i in range(NB):
        r = 40 + i
        lr = R0 + i
        mb[f'Q{r}'] = (f'=IF(OR(Engine!{EN["mb"]}{lr}="",Library!{LC["trope"]}{lr}=""),0,'
                       f'COUNTIFS({rng("trope")},Library!{LC["trope"]}{lr},{er("mb")},">0")*10000+1000-{i})')
    mb.column_dimensions['Q'].hidden = True
    # Book of the month
    band(mb, 9, 'Book of the month', 'B', 'E')
    mb['P10'] = f'=IFERROR(MATCH(SMALL({er("mbr")},1),{er("mbr")},0),"")'
    mb.column_dimensions['P'].hidden = True
    p = '$P$10'
    cover_style(mb, 'B10', merge='C17', size=12)
    mb['B10'] = cover(p, big=True)
    put(mb, 'D10', f'=IF({p}="","Finish a book this month to crown it here ♡",{ix("title", p)})',
        Font(name=HEAD, size=16, bold=True, italic=True, color=P['title']), al=Alignment(vertical='bottom', wrap_text=True, indent=1), merge='E10')
    put(mb, 'D11', f'=IF({p}="","","by "&{ix("author", p)})', font(10, color=P['muted'], italic=True), al=Alignment(indent=1, vertical='center'), merge='E11')
    put(mb, 'D13', f'=IF({p}="","",{stars(ix("rating", p))})', font(14, True, P['brand']), al=Alignment(indent=1, vertical='center'), merge='E13')
    put(mb, 'D14', f'=IF({p}="","",{ix("genre", p)}&IF({ix("trope", p)}="",""," · "&{ix("trope", p)}))', font(9.5), al=Alignment(indent=1, vertical='top', wrap_text=True), merge='E14')
    put(mb, 'D15', f'=IF({p}="","",IF({ix("quote", p)}="","","“"&{ix("quote", p)}&"”"))',
        Font(name=HEAD, size=10, italic=True, color=P['skyInk']), al=Alignment(indent=1, vertical='top', wrap_text=True), merge='E17')
    # Everything finished this month: 8 covers
    band(mb, 9, '="Everything I finished · "&COUNT(' + er('mb') + ')&" books"', 'G', 'M')
    slots = ['G', 'I', 'K', 'M']
    for blk, (rc, rt) in enumerate(((10, 11), (14, 15))):
        for j, col in enumerate(slots):
            n = blk * 4 + j + 1
            mb[f'{col}{rt + 1}'] = pos_small('mb', n)
            q = f'{col}${rt + 1}'
            cover_style(mb, f'{col}{rc}', size=8)
            mb[f'{col}{rc}'] = cover(q)
            put(mb, f'{col}{rt}', f'=IF({q}="","",IF(LEN({ix("title", q)})>30,LEFT({ix("title", q)},28)&"…",{ix("title", q)}))', font(8, True), al=CENTER)
            mb[f'{col}{rt + 1}'].font = Font(color=P['bg'], size=6)
        mb.row_dimensions[rc].height = 96
        mb.row_dimensions[rt].height = 28
        mb.row_dimensions[rt + 1].height = 6
    mb.row_dimensions[13].height = 24
    mb.row_dimensions[17].height = 30
    # My reading mood
    band(mb, 19, 'My reading mood', 'B', 'M')
    put(mb, 'B20', 'Pick your mood', font(9.5, True, P['muted']), al=Alignment(vertical='center', indent=1), merge='C20')
    put(mb, 'D20', ('Dreamy 🌙' if not args.empty else None), font(11, True, P['lavInk']), P['lav'], CENTER, merge='E20', border=True)
    dv_list(mb, 'Lists!$Q$2:$Q$11', 'D20', strict=False)
    put(mb, 'B21', '=IF($D$20="","🌙",TRIM(MID($D$20,FIND(" ",$D$20&" ")+1,9)))', font(54), al=CENTER, merge='E25')
    put(mb, 'G20', 'My month in a few words', font(9.5, True, P['muted']), al=Alignment(vertical='center', indent=1), merge='M20')
    put(mb, 'G21', ('Foggy evenings, tea and gothic heroines. Finally finished Jane Eyre and cried at the end.' if not args.empty else None),
        Font(name=HEAD, size=12, italic=True, color=P['ink']), P['card'], Alignment(vertical='top', wrap_text=True, indent=1), merge='M25', border=True)
    for r in range(20, 26):
        mb.row_dimensions[r].height = 24

# ---- Tab order, print setup ------------------------------------------------------------------
ORDER = ['Start Here', 'Dashboard', 'Library', 'Shelves', 'Gallery', 'Book Page', 'Series', 'TBR & Wishlist', 'Reading Habit',
         'Challenge', 'Calendar', 'Year in Books', 'Setup', 'Lists', 'Engine', 'ChartData']
if MOON:
    ORDER.insert(9, 'Monthly Goals')
    ORDER.insert(10, 'Mood Board')
NVIS = len(ORDER) - 3
wb._sheets = [wb[n] for n in ORDER]
wb.active = 1
for ws in wb.worksheets:
    ws.sheet_view.tabSelected = ws.title == 'Dashboard'
    ws.page_setup.orientation = 'portrait' if ws.title in ('Start Here', 'Setup', 'Challenge', 'Mood Board') else 'landscape'
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = 1, (1 if args.shots else 0)
    ws.print_options.horizontalCentered = True
    ws.page_margins.left = ws.page_margins.right = ws.page_margins.top = ws.page_margins.bottom = 0.3
# ---- Fill the screen ----------------------------------------------------------------------------
# Google Sheets ignores a file's zoom, so each visible tab is scaled up (column widths, row heights,
# font sizes, charts) until it is about as wide as a laptop screen.
from copy import copy

from openpyxl.cell.cell import MergedCell
from openpyxl.drawing.image import Image as XLImage

TARGET_PX, KMAX, EMU = 1760, 1.45, 9525


def col_px(ws, col):
    return 7 * (ws.column_dimensions[col].width or 8.43) + 5


def row_px(ws, r):
    return (ws.row_dimensions[r].height or 15) * 4 / 3


for i, n in enumerate(ORDER[:NVIS]):
    ws = wb[n]
    ws.sheet_properties.tabColor = P['brand'] if i % 2 == 0 else P['plum']
    last = 1
    for row in ws.iter_rows():
        for c in row:
            if c.value is not None and not ws.column_dimensions[c.column_letter].hidden:
                last = max(last, c.column)
    for m in ws.merged_cells.ranges:
        last = max(last, m.max_col)
    px = sum(col_px(ws, L(c)) for c in range(1, last + 2) if not ws.column_dimensions[L(c)].hidden)
    k = 1.15 if n == 'Library' else min(KMAX, max(1.0, TARGET_PX / px))
    for c in range(1, ws.max_column + 2):
        d = ws.column_dimensions[L(c)]
        d.width = round((d.width or 8.43) * k, 2)
    for r in range(1, ws.max_row + 1):
        d = ws.row_dimensions[r]
        d.height = round((d.height or 15) * k, 1)
    for row in ws.iter_rows():
        for c in row:
            if not isinstance(c, MergedCell) and c.font is not None and c.font.sz:
                f = copy(c.font)
                f.sz = round(c.font.sz * k, 1)
                c.font = f
    for ch in ws._charts:
        ch.anchor.ext.width = int(ch.anchor.ext.width * k)
        ch.anchor.ext.height = int(ch.anchor.ext.height * k)

# Shelf decorations: our own drawings, standing on the plank, centred in their slot
AREAS_LAST = {'Start Here': 'D', 'Setup': 'M', 'Library': LC['review'], 'Dashboard': 'R', 'Gallery': 'R', 'Book Page': 'M',
              'Series': 'M', 'TBR & Wishlist': 'R', 'Reading Habit': 'AL', 'Challenge': 'G', 'Calendar': 'I', 'Year in Books': 'R',
              'Monthly Goals': 'AF', 'Mood Board': 'M'}
for ws, col, r1, r2, name in DECOR_IMG:
    bw = col_px(ws, col)
    bh = sum(row_px(ws, r) for r in range(r1, r2 + 1))
    src = os.path.join(DECOR_DIR, name + '.png')
    with PILImage.open(src) as im_:
        ar = im_.width / im_.height
    h = bh * (0.80 if MOON else 0.92)
    w = h * (ar if MOON else 0.8)
    if w > bw * 0.94:
        w = bw * 0.94
        h = w / (ar if MOON else 0.8)
    off, rr = bh - h - 1, r1
    while off > row_px(ws, rr) and rr < r2:
        off -= row_px(ws, rr)
        rr += 1
    img = XLImage(src)
    img.width, img.height = int(w), int(h)
    img.anchor = OneCellAnchor(_from=AnchorMarker(col=CI(col) - 1, colOff=int((bw - w) / 2 * EMU), row=rr - 1, rowOff=int(off * EMU)),
                               ext=XDRPositiveSize2D(int(w * EMU), int(h * EMU)))
    ws.add_image(img)


def sticker(ws, name, x, y, hgt):
    """A sticker floating over the sheet: x from the right edge of `last` column if negative, y in px from the top."""
    src = os.path.join(DECOR_DIR, name + '.png')
    with PILImage.open(src) as im_:
        w = hgt * im_.width / im_.height
    c = 1
    while x > col_px(ws, L(c)):
        x -= col_px(ws, L(c))
        c += 1
    r = 1
    while y > row_px(ws, r):
        y -= row_px(ws, r)
        r += 1
    img = XLImage(src)
    img.width, img.height = int(w), int(hgt)
    img.anchor = OneCellAnchor(_from=AnchorMarker(col=c - 1, colOff=int(x * EMU), row=r - 1, rowOff=int(y * EMU)),
                               ext=XDRPositiveSize2D(int(w * EMU), int(hgt * EMU)))
    ws.add_image(img)


def width_to(ws, last):
    return sum(col_px(ws, L(c)) for c in range(1, CI(last) + 1))


if MOON:   # a few stickers in the top-right corner of each page, by the title
    TOP_STICK = {'Start Here': [('cat-books', 92)], 'Dashboard': [('moon', 96), ('sparkles', 56)], 'Library': [('open-book', 80)],
                 'Gallery': [('star-lamp', 92)], 'Book Page': [('glasses', 60), ('bookmark', 92)], 'Series': [('bookcase', 92)],
                 'TBR & Wishlist': [('letter', 72), ('cookie', 64)], 'Reading Habit': [('shooting-star', 80)],
                 'Monthly Goals': [('cloud-moon', 84)], 'Mood Board': [('bouquet', 96), ('mood-sleepy', 70)],
                 'Challenge': [('balloon', 92)], 'Calendar': [('tea', 80)], 'Year in Books': [('moon-wreath', 100), ('sparkles', 50)],
                 'Setup': [('plant', 84)]}
    for n, items in TOP_STICK.items():
        ws = wb[n]
        last = {'Dashboard': 'N', 'Year in Books': 'N', 'Library': 'M'}.get(n, AREAS_LAST[n])
        x = width_to(ws, last) - 24
        for name, hgt in items:
            with PILImage.open(os.path.join(DECOR_DIR, name + '.png')) as im_:
                w = hgt * im_.width / im_.height
            x -= w
            sticker(ws, name, x, 10 + (110 - hgt) / 2, hgt)
            x -= 12

AREAS = {'Start Here': 'A1:D40', 'Setup': 'A1:M33', 'Library': f'A1:{LC["review"]}24', 'Dashboard': 'A1:R66', 'Shelves': 'B1:AV81',
         'Gallery': 'A1:R27', 'Book Page': 'A1:M33', 'Series': 'A1:M22', 'TBR & Wishlist': 'A1:R34', 'Reading Habit': 'A1:AL23',
         'Challenge': 'A1:G29', 'Calendar': 'A1:I30', 'Year in Books': 'A1:R40', 'Monthly Goals': 'A1:AF24', 'Mood Board': 'A1:N26'}
if args.shots:
    for n, a in AREAS.items():
        wb[n].print_area = a
wb.calculation.fullCalcOnLoad = True
wb.save(OUT)
print('saved', OUT)
