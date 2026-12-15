# make_ready.py: builds READY-TO-LIST/<n>-<set>/ (photos in order, video, zip, LISTING.txt) + _downloads/*.zip
# Run after build.js, make_photos.js, make_mockups.js and make_video.js.
import os, shutil, subprocess
base='/home/user/khalidonzar-skil/etsy-shop/12-month-savings'
R=f'{base}/READY-TO-LIST'
CORE=['2027 savings','savings challenge','savings challenges','savings tracker','12 month savings','monthly savings','budget binder','cash envelopes','cash stuffing','low income savings','money saving']
P={
 'critters':dict(folder='1-Kawaii-Critters',zip='Kawaii-Critters-12-Month-Savings-Challenge.zip',
  title='2027 Savings Challenge, 12 Month Savings Challenge Printable, Kawaii Savings Tracker, Monthly Savings A6 Binder, Cash Stuffing, Low Income',
  tags=CORE+['kawaii savings','kawaii planner'],
  hook='Save a little every month with a cute critter to cheer you on! This 2027 Savings Challenge has a new kawaii animal for every month: bear, cat, frog, bunny, chick, puppy, panda, hamster, owl, fox, reindeer and penguin. Colour one cell each time you save and watch the card fill up.',
  kw='2027 savings challenge, 12 month savings challenge, kawaii savings tracker, monthly savings challenge, a6 cash stuffing, low income savings challenge, budget binder insert'),
 'bloom':dict(folder='2-Bloom-Birth-Flower',zip='Bloom-Birth-Flower-12-Month-Savings-Challenge.zip',
  title='2027 Savings Challenge, 12 Month Savings Challenge Printable, Birth Flower Savings Tracker, A6 Budget Binder, Cash Stuffing, Low Income',
  tags=CORE+['birth flower','floral savings'],
  hook="Grow your savings one flower at a time! Bloom is a 2027 Savings Challenge with each month's birth flower: carnation, violet, daffodil, daisy, lily of the valley, rose, larkspur, poppy, aster, marigold, chrysanthemum and poinsettia. Colour one flower cell each time you save.",
  kw='2027 savings challenge, 12 month savings challenge, birth flower savings tracker, floral monthly savings challenge, a6 budget binder, cash stuffing, low income savings'),
 'treats':dict(folder='3-Sweet-Treats',zip='Sweet-Treats-12-Month-Savings-Challenge.zip',
  title='2027 Savings Challenge, 12 Month Savings Challenge Printable, Cute Savings Tracker, Monthly Savings A6 Binder, Cash Stuffing, Low Income',
  tags=CORE+['cute savings','dessert printable'],
  hook='Saving money, but make it sweet! Sweet Treats is a 2027 Savings Challenge with a happy dessert for every month: cocoa, cookies, donuts, cupcakes, strawberries, ice cream, popsicles, watermelon, apples, latte, pie and gingerbread. Colour one cell each time you save.',
  kw='2027 savings challenge, 12 month savings challenge, cute savings tracker, dessert savings challenge, monthly savings challenge, a6 cash stuffing, low income savings'),
}
ORDER=['01-cover','07-desk-binder','12-before-after','04-colour-in','15-meet-the-critters','02-whats-included','03-four-levels','18-mix-your-levels','10-colour-closeup','08-cash-envelope','13-on-the-fridge','14-tablet','16-true-a6-size','09-print-sheet','11-twelve-fan','17-starter-pages','05-year-tracker','06-download']
BODY='''

WHAT'S INCLUDED (51 cards)
• Cover card + "How it works" card
• My savings year tracker
• 12 months × 4 levels: $500, $250, $100 (low income friendly) and Blank (any amount, any currency)
• Every grid adds up exactly to its goal

FILES (1 zip with 3 PDFs)
• A6 cards: 1 card per page, 105 × 148 mm, fits A6 budget binders and cash envelopes
• A4 sheets: 4 cards per page with cut lines
• US Letter sheets: 4 cards per page with cut lines

HOW TO USE
1. Print the months and level you want at 100% / "Actual size".
2. Each time you put money aside, colour a cell.
3. Write your total at the bottom and log it on the year tracker.

Undated, so it works for 2027 or any year. Start any month.

PLEASE NOTE
• This is a digital download. No physical item will be shipped.
• Colours can look a little different on screen and in print.
• For personal use only. Please don't share or resell the files.

Designed, planned and tested by us, built with the help of AI tools.
The QuietWins Studio

'''
for k,p in P.items():
  assert len(p['title'])<=140, (k,len(p['title']))
  assert len(p['tags'])==13 and all(len(t)<=20 for t in p['tags']), k
  d=f"{R}/{p['folder']}"; shutil.rmtree(d,ignore_errors=True)
  os.makedirs(f'{d}/PHOTOS'); os.makedirs(f'{d}/DIGITAL-FILE-upload-this')
  for i,n in enumerate(ORDER,1): shutil.copy(f'{base}/listing-photos/{k}/{n}.jpg',f"{d}/PHOTOS/{i:02d}-{n[3:]}.jpg")
  shutil.copy(f'{base}/listing-videos/{k}.mp4',f'{d}/VIDEO.mp4')
  shutil.copy(f"{base}/out/{k}/{p['zip']}",f"{d}/DIGITAL-FILE-upload-this/{p['zip']}")
  txt=f"""LISTING: {p['folder'][2:].replace('-',' ')} (12 Month Savings Challenge)
==============================================================

TITLE ({len(p['title'])} chars), copy as is:
{p['title']}

TAGS (13), copy one by one:
{chr(10).join(p['tags'])}

PRICE: 0.99 USD
QUANTITY: 999
CATEGORY: Paper & Party Supplies > Paper > Stationery > Design & Templates > Templates > Personal Finance Templates
SECTION: Budget & Money Planners
TYPE: Digital
ABOUT: Who made it: I did | What is it: A finished product | When was it made: 2020 - 2026
RENEWAL: Automatic

PHOTOS: upload PHOTOS/01 ... 18 in this order (01 = thumbnail)
VIDEO: VIDEO.mp4 (13 seconds)
DIGITAL FILE: upload only DIGITAL-FILE-upload-this/{p['zip']}
  File name shown to the buyer: {p['zip']}

DESCRIPTION (copy everything between the lines)
--------------------------------------------------------------
{p['hook']}{BODY}{p['kw']}
--------------------------------------------------------------
"""
  open(f'{d}/LISTING.txt','w').write(txt)
  os.makedirs(f'{R}/_downloads',exist_ok=True)
  z=f"{R}/_downloads/{p['folder']}.zip"
  if os.path.exists(z): os.remove(z)
  subprocess.run(['zip','-qr',z,p['folder']],cwd=R,check=True)
  print(k,len(p['title']),round(os.path.getsize(z)/1e6,1),'MB')
