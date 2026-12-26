# In-use listing videos v2 (15 s, 1440 x 1080, no sound)

Upload on Etsy: Shop Manager → Listings → open the listing → Photos and video → Video → delete the old video → upload the new one → Publish.

| Listing | Video |
|---|---|
| Money Planner App | `money-app/money-app-in-use.mp4` |
| ADHD Digital Planner 2027 | `planner/planner-in-use.mp4` |
| ADHD Budget App | `adhd-app/adhd-app-in-use.mp4` |
| Book Tracker Spreadsheet | `book-tracker/book-tracker-in-use.mp4` |
| Bloom 12-month savings cards | `cards/bloom-in-use.mp4` |
| Kawaii Critters 12-month savings cards | `cards/critters-in-use.mp4` |
| Savings Challenge Bundle | `bundle/bundle-in-use.mp4` |
| Debt Payoff Spreadsheet | `debt/debt-in-use.mp4` |
| Digital Reading Journal | `../digital-reading-journal/listing-video/1-fill-your-shelf.mp4`, then `2-look-inside.mp4` (new 3D versions, Dec 26) |
| Budget Spreadsheet 2027 (Set-It-Once) | `budget-2027/budget-2027-in-use.mp4` |

How they are made: `engine.js` renders each `make.js` frame by frame with Playwright and ffmpeg.
Everything shown is the real product: PDF pages, app screenshots (sample data), workbook renders, card HTML.
Writing and colouring reveal a filled copy of the same page. No AI images.
Spreadsheets: `sheet.py` prepares the pages and `sheet.js` adds a plain sheet window (no brand logos).
Printables: `cells.py` finds the cells that differ between a blank page and its coloured copy.
