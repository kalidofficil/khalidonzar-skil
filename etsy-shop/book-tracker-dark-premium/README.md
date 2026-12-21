# Moonlit Library Book Tracker: Dark Mode (premium Google Sheets)

- `01-research/`: competitor study (from the user's videos) and market data (eRank + ProfitTree)
- `02-strategy/`: product plan, identity, tabs, pricing
- `buyer/`: what the buyer gets (START-HERE.pdf + example and blank .xlsx)
- `listing-photos/`: 14 Etsy photos (3000×2250). Rebuild with `node make_photos.js`
- `listing-video/`: Etsy video, 14.1 s. Storyboard and Higgsfield prompts in `03-video/`
- `04-listing/`: title, tags, description, settings
- `05-qc/`: tests and the comparison with the competitor
- `shots/`: real renders of every tab

Builder: `../book-tracker/build_tracker.py --theme moonlit` (adds the Monthly Goals tab). Shots: `DPI=400 THEMES=moonlit:m python3 ../book-tracker/make_shots.py shots`
