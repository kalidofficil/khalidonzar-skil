# Final renders -> the photos of the listing, as JPG with the names from LISTING.md.   python3 finish.py <budget|app> <folder with the PNG renders>
import sys, os; from PIL import Image
KEY, SRC = sys.argv[1:3]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
L = {'budget': ('product-3/listing-photos-v2', '01b-thumbnail-night', [('thumb_a', 'thumbnail'), ('left', 'left-to-spend'), ('inside', 'whats-inside'), ('once', 'set-it-once'), ('oneline', 'one-line'), ('charts', 'charts'), ('bills', 'bill-calendar'), ('dip', 'low-money-alert'), ('debt', 'debt-payoff'), ('goals', 'savings-goals'), ('year', 'year'), ('tabs', 'all-tabs'), ('themes', 'light-or-dark'), ('devices', 'sheets-or-excel'), ('subs', 'subscriptions'), ('split', '50-30-20'), ('networth', 'net-worth'), ('steps3', 'three-steps'), ('files', 'what-you-download'), ('info', 'good-to-know')]),
     'app': ('money-planner-app/listing-photos-v6', '01b-thumbnail-butter', [('thumb_a', 'thumbnail'), ('safe', 'safe-to-spend'), ('inside', 'twelve-tools'), ('add', 'log-a-spend'), ('bills', 'bill-tracker'), ('paycheck', 'paycheck-plan'), ('envelopes', 'envelope-budget'), ('debt', 'debt-payoff'), ('savings', 'savings-funds'), ('demo', 'free-demo'), ('calendar', 'calendar'), ('where', 'where-it-goes'), ('themes', 'five-themes'), ('dark', 'dark-mode'), ('devices', 'phone-tablet-computer'), ('private', 'private'), ('year', 'year-in-review'), ('steps3', 'three-steps'), ('files', 'what-you-get'), ('info', 'good-to-know')])}[KEY]
D = os.path.join(ROOT, L[0]); os.makedirs(D, exist_ok=True); miss = []
for src, dst in [(s, f'{i + 1:02d}-{n}') for i, (s, n) in enumerate(L[2])] + [('thumb_b', L[1])]:
    f = f'{SRC}/{src}.png'
    if not os.path.exists(f): miss.append(src); continue
    Image.open(f).convert('RGB').save(f'{D}/{dst}.jpg', quality=93, subsampling=0, optimize=True)
print(KEY, len(os.listdir(D)), 'files', round(sum(os.path.getsize(f'{D}/{x}') for x in os.listdir(D)) / 1e6, 1), 'MB', 'missing: ' + ', '.join(miss) if miss else 'complete')
