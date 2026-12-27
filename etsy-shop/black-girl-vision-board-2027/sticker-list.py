#!/usr/bin/env python3
"""Writes stickers/list.json: every photo sticker with its file name, theme and the cut-out it comes from."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); L = []
# 16 sheets of 12 objects: sheet file -> theme -> names, left to right, top to bottom
SHEETS = [('022301', 'Money', 'piggy bank|cash bundle|gold bars|diamond|treasure chest|brass scale|coin purse|burgundy card|desk safe|money tree|receipt roll|gold hourglass'),
 ('022320', 'Love', 'ring box|heart chocolate box|long stem rose|champagne toast|heart balloon|love letters|heart locket|wedding cake|wedding bands|sealed envelope|glass candle|rose bouquet'),
 ('022437', 'Strong body', 'kettlebell|boxing gloves|jump rope|water bottle|gold medal|cream sneakers|roller skates|foam roller|green smoothie|rolled towels|tennis racket|cream bicycle'),
 ('022533', 'Home', 'brick house|burgundy door|velvet armchair|fig tree|brass lamp|moving box|rocking chair|pampas vase|doormat|fence with roses|brass mailbox|linen blankets'),
 ('022554', 'Food and family', 'burgundy pot|sweet potato pie|cornbread skillet|pancakes|gumbo bowl|rolling pin|peach preserves|watermelon|fresh bread|cream teapot|basket of lemons|red velvet slice'),
 ('022702', 'Beauty', 'red lipstick|gold hand mirror|perfume with tassel|makeup brush|powder compact|dropper serum|nail polish|face cream|gold hoops|pearl necklace|satin robe|velvet heels'),
 ('022722', 'Natural hair', 'wide tooth comb|satin bonnet|gold afro pick|shea butter|spray bottle|silk scarf|hair beads|hair dryer|satin scrunchies|round brush|claw clip|flexi rods'),
 ('022739', 'Travel', 'cream suitcase|passport cover|airplane|straw hat|sunglasses|brass globe|film camera|coconut drink|beach umbrella|conch shell|hot air balloon|sailboat'),
 ('022806', 'Sisterhood', 'party balloons|birthday cake|gift box|pink champagne|gold disco ball|record player|cheese board|coffee to go|photo frames|friendship bracelet|popcorn|playing cards'),
 ('022824', 'Career and school', 'graduation cap|diploma|rose gold laptop|leather briefcase|gold trophy|old books|gold glasses|desk lamp|stethoscope|cream blazer|gold microphone|judge gavel'),
 ('022848', 'My business', 'little shop|brown parcels|cash register|dress form|sewing machine|brush jar|amber candle|cupcakes|desk calendar|counter bell|shopping bag|cactus'),
 ('022905', 'Faith', 'leather book|gold cross|white dove|pillar candle|cream wings|stained glass|ribbon bell|olive branch|mustard seed plant|choir robe|prayer beads|brass lantern'),
 ('023008', 'Rest', 'bubble bath|sleep mask|cup of tea|fluffy slippers|bath tray|alarm clock|yoga mat|iced tea|tassel pillow|picnic basket|bath bomb|sleeping cat'),
 ('S14', 'Hobbies', 'guitar|paint palette|crochet yarn|pottery wheel|open book|watering can|headphones|chess pieces|coloured pencils|film roll|telescope|ballet shoes'),
 ('023054', 'Flowers', 'burgundy dahlia|cream peony|blush rose|sunflower|calla lily|eucalyptus|red hibiscus|cotton stem|lavender|burgundy anemone|monstera leaf|bird of paradise'),
 ('S16', 'Mama and little ones', 'baby booties|teddy bear|wooden rattle|baby carriage|wooden blocks|rocking horse|muslin blanket|baby bottle|little car|star mobile|rain boots|crayon box')]
# too close to a brand (three stripes, the shape of a famous mixer): our own pictures instead
INSTEAD = {'cream sneakers': 'cut/03-10', 'cornbread skillet': 'cut/05-10'}
slug = lambda x: re.sub(r'[^a-z0-9]+', '-', x.lower()).strip('-')
SK = json.load(open(HERE + '/stickers/fix.json')) if os.path.exists(HERE + '/stickers/fix.json') else {}
for f, t, names in SHEETS:
    N = names.split('|'); assert len(N) == 12, t
    for i, n in enumerate(N): L.append(dict(file=f'{slug(t)}-{slug(n)}', name=n, theme=t, group='theme', src=INSTEAD.get(n, f'cells/{f}-{i + 1:02d}')))
# women from our own pictures
W = {'01-1': 'velvet blazer', '01-4': 'camel coat', '01-8': 'shopping day', '02-2': 'kitchen dance', '02-7': 'the yes', '02-8': 'just married', '02-9': 'one umbrella', '03-1': 'after the workout', '03-2': 'overhead lift', '03-4': 'morning run', '03-5': 'tree pose', '03-7': 'walking club', '04-1': 'at my door', '04-4': 'jump for joy', '05-1': 'lady of the table', '05-2': 'four generations', '05-5': 'wash day', '05-6': 'newborn', '05-7': 'expecting', '05-8': 'dad and girls', '06-1': 'gold hoops', 'joy': 'big laugh', '06-4': 'yellow dress', '06-5': 'silver hair', '06-6': 'braids to the waist', '06-8': 'cream linen', '06-9': 'brown suit', '07-1': 'by the sea', '07-4': 'old town', '07-6': 'city at night', '07-9': 'arms wide open', '08-2': 'group hug', '08-7': 'clapping first', '09-1': 'burgundy suit', '09-4': 'the doctor', '09-5': 'cap in the air', '09-6': 'site boss', '09-9': 'on my way', '10-4': 'the salon', '11-2': 'morning prayer', '11-4': 'at the water', '11-5': 'the notebook', '11-6': 'hands on shoulders', '12-1': 'garden chair', '12-5': 'hammock', '12-6': 'friday flowers', '08-1': 'girls night', '01-5': 'cutting up the card'}
for k, n in W.items(): L.append(dict(file=f'woman-{slug(n)}', name=n, theme='Women', group='women', src=f'cut/{k}'))
# objects cut out of the room pictures
O = {'01-10': 'gold coins', '01-11': 'leather wallet', '01-12': 'jar of savings', '01-14': 'safe dial', '01-15': 'growing money', '01-16': 'burgundy notebook', '01-18': 'gold watch', '02-12': 'dahlias in paper', '02-13': 'rings on a dish', '02-15': 'candle and wine', '02-17': 'two pairs of shoes', '03-11': 'rolled mat', '03-12': 'lemon water', '03-13': 'black dumbbells', '03-14': 'yogurt and figs', '03-17': 'white bathrobe', '04-10': 'key on a ribbon', '04-16': 'paint swatches', '05-11': 'recipe box', '05-12': 'cream plates', '05-13': 'house shoes', '05-15': 'pitcher of iced tea', '06-10': 'hoops on a tray', '06-11': 'amber perfume', '06-12': 'comb and butter', '06-13': 'burgundy lipstick', '06-14': 'champagne bonnet', '06-15': 'red nails', '08-13': 'friendship bracelets', '07-17': 'cut mango'}
for k, n in O.items(): L.append(dict(file=f'room-{slug(n)}', name=n, theme='From the rooms', group='rooms', src=f'cut/{k}'))
K = ['Vault', 'Suite', 'Training Room', 'Front Door', 'Kitchen Table', 'Vanity', 'Terrace', 'Living Room', 'Corner Office', 'Atelier', 'Quiet Room', 'Garden Room']
for i, n in enumerate(K): L.append(dict(file=f'key-{i + 1:02d}-{slug(n)}', name=f'Key to the {n}', theme='Gold keys', group='gold', src=f'k3d/key-{i + 1:02d}'))
for c in ('gold', 'wine', 'blush'): L.append(dict(file=f'year-2027-{c}', name=f'2027 {c}', theme='The year', group='gold', src=f'k3d/2027-{c}'))
for w in ('yes', 'love', 'home', 'free', 'peace', 'mine'): L.append(dict(file=f'word-{w}-gold', name=f'{w}, gold', theme='Gold words', group='gold', src=f'k3d/{w}-gold'))
D = sys.argv[1] if len(sys.argv) > 1 else None
out = []
for o in L:
    x = SK.get(o['file'], {})
    if x.get('skip'): continue
    if D and not os.path.exists(f"{D}/{o['src']}.png"): print('missing', o['file'], o['src']); continue
    out.append({**o, **{k: v for k, v in x.items()}})
assert len({o['file'] for o in out}) == len(out), 'double name'
json.dump(out, open(HERE + '/stickers/list.json', 'w'), indent=0, ensure_ascii=False); print(len(out), 'photo stickers')
