#!/usr/bin/env python3
"""Titles, descriptions, keywords, alt texts, boards and dates of the 30 vision board pins. python3 text.py -> PINS.md (checks lengths, dates and file names)."""
import datetime as D, os, sys
ME = os.path.dirname(os.path.abspath(__file__)); LINK = '[YOUR KIT LINK]'
B = {'I': '2027 Vision Board Ideas', 'W': 'Vision Board Pics: Black Women', 'Q': 'Vision Board Words & Quotes', 'H': 'How to Make a Vision Board', 'M': '2027 Budget Planning'}
AI = ' Pictures made with AI tools.'
# file: (when, board, 2nd board, main keyword, title, description, keywords, alt text)
P = {
'01-2027-balloons-front-door': (1, 'I', 'W', '2027 vision board', 'Vision Board 2027: Ideas for the Year You Walk Through the Door',
  'Start your 2027 vision board with one question: what do I want to find behind the door by December? Pick a picture for money, love, health, home and rest, and put the biggest one in the middle. Our printable kit has 216 vision board pictures of Black women and the life they are building, plus words and stickers to cut out.' + AI,
  '2027 vision board, vision board, vision board ideas, 2026 vision board, vision board aesthetic, black girl vision board', 'Gold 2027 balloons in front of an arched burgundy front door between two round trees, with the title Vision Board.'),
'02-finished-vision-board-on-the-wall': (5, 'I', 'W', 'vision board example', 'What a Finished 2027 Vision Board Looks Like (Vision Board Example)',
  'A vision board example you can copy: one big face in the middle, small pictures around it, short words in between and the year in the center. This one is called Soft & Loved: love, beauty, sisters, faith and rest. Print the six sheets, trim them, tape them together and it is on your wall tonight.' + AI,
  'vision board example, vision board examples, 2027 vision board, vision board ideas, vision board inspo, vision board aesthetic', 'Finished 2027 vision board with a laughing Black woman in the center, hanging on a blush wall above books, a candle and a vase.'),
'03-vision-board-2027-paper-letters': (7, 'I', 'Q', 'vision board aesthetic', 'Vision Board 2027 Aesthetic: Cut and Torn Paper Letters',
  'A vision board title out of torn paper letters: burgundy, blush, caramel and cream, every letter in another style. Tape them across the top of your board and put 2027 right under it. The kit has 112 letters and numbers to print and cut, and 657 stickers like these.' + AI,
  'vision board aesthetic, vision board 2027, vision board, vision board letters, vision board collage, vision board inspo', 'Torn paper letters spell Vision Board 2027 on a blush background, with stickers of a burgundy dahlia, a gold key, a rose and a disco ball.'),
'04-2027-in-pictures': (9, 'I', 'W', 'vision board ideas', 'Vision Board Ideas for 2027: The Whole Year in Pictures',
  'Vision board ideas for every part of 2027: a degree, a front door, a swim, a clean bill of health, Sunday dinner, gold hoops, a quiet morning. Do not start with what looks good. Start with the one picture that makes you sit up. All these pictures come from our printable kit for Black women.' + AI,
  'vision board ideas, 2027 vision board, vision board ideas pictures, vision board pics, vision board inspo, vision board pictures', 'Big numbers 2027 filled with vision board pictures of Black women, travel, home, food and family, standing on a wooden shelf.'),
'05-12-areas-of-a-vision-board': (13, 'I', 'H', 'vision board ideas', '12 Things to Put on Your 2027 Vision Board',
  'Not sure what to put on a vision board? Go through these 12 parts of your life: money, love, strength, home, family, beauty, travel, sisters, career, business, faith and rest. Pick three for now and give each one a picture and one small step. In our kit every part has its own month and 18 pictures.' + AI,
  'vision board ideas, 2027 vision board, vision board categories, vision board goals pictures, vision board inspo, vision board', 'Twelve arched pictures of Black women on burgundy, numbered and named: money, love, strength, home, family, beauty, travel, sisters, career, business, faith, rest.'),
'06-money-vision-board': (4, 'I', 'M', 'money vision board', 'Money Vision Board 2027: Paid in Full Pictures',
  'Money vision board pictures for 2027: the safe, the good news on the laptop, the jar that filled up and the quiet morning after the last payment. Write a real number and a date next to yours. "There is money in the account and nothing is on fire." is one of 1,510 words and affirmations in our printable kit.' + AI,
  'money vision board, money vision board pictures, 2027 vision board, financial vision board, debt free vision board, vision board pics', 'Money vision board collage with Black women, gold coins, a watch, a money jar and the words Paid in Full and three streams of income.'),
'07-travel-vision-board': (10, 'I', 'W', 'travel vision board', 'Travel Vision Board 2027: Vision Board Travel Pictures',
  'A travel vision board for 2027: the window seat, the sea, old steps in the sun and dinner for one. Put the city, the month and the passport date on it, so it is a plan and not only a wish. The pictures, notes and stickers are from our printable vision board kit for Black women.' + AI,
  'travel vision board, vision board travel, 2027 vision board, vision board pics, black women travel, travel aesthetic', 'Travel vision board with printed photos of Black women by the sea and in a city, a passport, a camera, a straw hat and short paper notes.'),
'08-love-vision-board': (14, 'I', 'W', 'love vision board', 'Love Vision Board 2027: Relationship Vision Board Pictures',
  'A love vision board for 2027 with pictures of Black love: dancing in the kitchen, flowers at the door, two hands, one umbrella, and a table for one, because that counts too. Write how it feels, not what they look like. "A love that feels safe" is a good place to start.' + AI,
  'love vision board, relationship vision board, black love, 2027 vision board, vision board pics, marriage vision board', 'Love vision board with photos of Black couples and a bride, clipped to strings on a pink wall between burgundy and pink notes.'),
'09-gym-and-health-vision-board': (15, 'I', 'W', 'gym vision board', 'Gym Vision Board 2027: Fitness and Health Pictures for Black Women',
  'A gym and health vision board that is about feeling strong: a barbell overhead, a swim, a slow run by the water, a good lunch. Choose one thing your body can do by June and put that picture in the middle. "The stairs and I are on good terms now." is one of the lines in our printable kit.' + AI,
  'gym vision board, fitness vision board, health vision board, 2027 vision board, black women fitness, vision board pics', 'Strong Black woman in burgundy sportswear lifts a barbell in front of the word Strong, with three small health pictures below.'),
'10-career-vision-board': (12, 'I', 'W', 'career vision board', 'Career Vision Board 2027: Doctor, Lawyer, Graduate, Boss',
  'A career vision board for 2027 with Black women who already have the job: a doctor, a lawyer, an engineer, a speaker, a graduate with silver hair. Write the title you want, the pay you want and the first email you need to send. Pictures and notes come from our printable vision board kit.' + AI,
  'career vision board, vision board career, nursing vision board, 2027 vision board, black women in business, graduation vision board', 'Career vision board on a pin board: Black women as a doctor, a lawyer, an engineer, a speaker and a graduate around a sign that says Career.'),
'11-faith-vision-board': (17, 'I', 'Q', 'god vision board', 'Faith Vision Board 2027: God, Grace and Quiet Mornings',
  'A faith vision board for 2027. Prayer first, then the plans. Put a picture of your quiet place in the middle, one word on each side, like grace, peace, trust, and leave a small space empty for what you did not think to ask for. "I stopped asking for a sign and started noticing them."' + AI,
  'god vision board, faith vision board, christian vision board, 2027 vision board, prayer board, vision board quotes', 'Black woman in a headscarf kneels in prayer inside an arched window, between two pictures of calm water, under the title Faith vision board 2027.'),
'12-family-vision-board': (22, 'I', 'W', 'family vision board', 'Family Vision Board 2027: Black Family Vision Board Pictures',
  'A family vision board for 2027: four generations in one garden, a long table, wash day on the sofa, card night, a new baby asleep. Add one small promise, like Sunday dinner or the recipe you finally wrote down. All pictures and notes are in our printable vision board kit.' + AI,
  'family vision board, black family, 2027 vision board, motherhood vision board, vision board pics, vision board pictures', 'Family vision board with photos of a Black family: four generations, a garden dinner, a mother with a baby, card night and wash day.'),
'13-friends-vision-board': (26, 'I', 'W', 'friends vision board', 'Friends Vision Board 2027: Girls Trip, Dinner and Sisterhood',
  'A friends vision board for 2027. Put the girls trip on it, the standing Thursday, the rooftop dinner and the friend you keep meaning to call. Then text one of them today. "The group chat finally traveled." is our favorite line in the sisterhood pages of the kit.' + AI,
  'friends vision board, friend vision board, sisterhood, girls trip, 2027 vision board, black women friendship', 'Three photo booth strips with Black women laughing, hugging, dancing, driving and clinking glasses on a burgundy curtain.'),
'14-business-vision-board': (29, 'I', 'W', 'business vision board', 'Business Vision Board 2027: The Side Thing Is the Main Thing Now',
  'A business vision board for 2027 that looks like a receipt: one idea, ten kind customers, one price you raised, zero panic. Around it are Black women running their own bakery, studio, salon and sewing room. Write your own receipt and hang it where you work. Pictures from our printable kit.' + AI,
  'business vision board, vision board business, small business vision board, 2027 vision board, black women entrepreneurs, vision board pics', 'Business vision board with a paper receipt titled My Business, an Open sign and photos of Black women with their own shops.'),
'15-dream-home-vision-board': (20, 'I', 'M', 'vision board pictures', 'Dream Home Vision Board 2027: First House Vision Board Pictures',
  'A dream home vision board in the shape of a house: the burgundy front door, the big table, the bath, the first night on an empty floor. Write the number you need and the date you call the bank, and put it by the door. "There is a porch. There is a chair. There is me, on the chair."' + AI,
  'vision board pictures, dream life, dream home vision board, first house, homeowner vision board, 2027 vision board', 'House made of vision board pictures: a burgundy door, a dining table, a bath, a new homeowner cheering and a couple on an empty floor.'),
'16-hair-and-beauty-vision-board': (27, 'W', 'I', 'black girl aesthetic', 'Hair and Beauty Vision Board 2027: Black Girl Aesthetic',
  'Your 2027 vision board, magazine style: big hair, big plans, gold hoops always. Give yourself the cover and write three cover lines about the year you want. Our kit has a full month of beauty and natural hair pictures, from afros and locs to braids and short cuts, all ready to print.' + AI,
  'black girl aesthetic, natural hair, vision board aesthetic, 2027 vision board, beauty vision board, black women', 'Magazine style cover with a laughing Black woman with a big afro, the title Glow and the words Hair and beauty vision board 2027.'),
'17-soft-life-vision-board': (28, 'I', 'W', 'dream life', 'Soft Life Vision Board 2027: Rest, Peace and My Dream Life',
  'A soft life vision board for 2027 with a list you can start today: tea while it is still hot, a nap on purpose, flowers every Friday, one phone-free weekend. Rest is not the prize at the end, it is part of the plan. Save the list, or make your own with the pictures in our kit.' + AI,
  'dream life, soft life, soft life aesthetic, 2027 vision board, self care vision board, vision board inspo', 'Black woman asleep on a sofa with her hand on a dog, a paper list called My soft list, a bubble bath and a bowl of peaches.'),
'18-how-to-make-a-vision-board': (3, 'H', 'I', 'vision board ideas', 'How to Make a Vision Board in 6 Steps (2027 Vision Board Ideas)',
  'How to make a vision board you still look at in June: pick three parts of your life, write each dream as if it happened, choose the picture you feel, put the biggest dream in the middle, give every dream one small step and a date, and hang it where you brush your teeth. Save it for the weekend.' + AI,
  'vision board ideas, how to make a vision board, 2027 vision board, vision board template, vision board for beginners, vision board example', 'Six numbered steps to make a vision board, each with a small picture, from picking three parts of your life to hanging the board up.'),
'19-60-vision-board-words': (6, 'Q', 'I', 'vision board words', '60 Vision Board Words for 2027',
  '60 vision board words for 2027: money words, home words, love words, faith words and a few for rest. Pick one word for the whole year and five for your board. Abundance, Funded, Keys, Legacy, Crown, Ease, Unhurried, Grace, Enough. Want them ready to cut? Our kit has 1,510 words and affirmations.',
  'vision board words, vision board quotes, word of the year 2027, vision board affirmations, affirmations, 2027 vision board', 'Sixty vision board words on burgundy, blush, caramel and cream paper strips, from Abundance and Funded to Freedom and Enough.'),
'20-vision-board-quotes': (19, 'Q', 'I', 'vision board quotes', 'Vision Board Quotes for 2027: 8 Affirmations to Cut Out',
  'Eight vision board quotes and affirmations for 2027. "I can start again on a Wednesday." "I do not chase. I choose." "I am proud of the girl I was." Write your favorite on a card and tape it next to your mirror. The printable kit has 130 affirmation cards like these.',
  'vision board quotes, affirmations, vision board affirmations, 2027 affirmations, affirmations for black women, vision board words', 'Eight torn paper notes with vision board quotes, such as I do not chase, I choose, and It is not too late, I am right on time.'),
'21-27-things-for-your-2027-vision-board': (16, 'I', 'H', 'vision board ideas', '27 Things to Put on Your 2027 Vision Board (Goals List)',
  '27 vision board ideas for 2027, small and big: a date for "debt free", a new stamp in my passport, wash day with a playlist, the yellow dress, a paid-off card, the check-up, booked. Save the list, circle five and find a picture for each one. Our kit has the pictures, words and stickers ready to print.' + AI,
  'vision board ideas, 2027 goals, vision board goals pictures, 2027 vision board, vision board list, new year goals', 'Cream paper list with 27 things to put on a 2027 vision board, with stickers of a plane, a disco ball, a key, a door, a passport and a dahlia.'),
'22-vision-board-party-plan': (11, 'H', 'I', 'vision board party', 'Vision Board Party Ideas: The 2-Hour Plan for 2027',
  'Host a vision board party in two hours: snacks and one song each, one talk card, scissors out, glue it down, show your board. National Vision Board Day is Saturday, January 9, 2027, a good excuse to text the girls. Our kit has invitations, 16 talk cards and 8 bingo cards to print.' + AI,
  'vision board party, vision board party ideas, girls night, 2027 vision board, vision board, new year party', 'Black women laughing at a rooftop dinner above a two-hour vision board party plan with five steps and a list of what you need.'),
'23-questions-before-you-make-a-vision-board': (25, 'H', 'Q', 'vision board', '8 Questions to Ask Before You Make Your Vision Board',
  'Ask these 8 questions before you cut out a single picture. If money felt calm this year, what would I do on an ordinary Tuesday? Where do I want to wake up once this year? What would I stop doing if I already felt I had done enough? Write the answers first, then look for the pictures.' + AI,
  'vision board, vision board questions, vision board ideas, 2027 vision board, journal prompts, new year journal prompts', 'Black woman writes by a rainy window above eight vision board questions about money, love, home, beauty, travel, sisterhood, career and rest.'),
'24-vision-board-phone-wallpaper': (21, 'W', 'I', 'vision board wallpaper', 'Vision Board Wallpaper 2027 for Your Phone',
  'You look at your phone more than at your wall, so put your vision board there too. 12 vision board wallpapers, one for every month of 2027, with a Black woman in her own doorway each time. Change it on the first of the month. They come with our printable vision board kit.' + AI,
  'vision board wallpaper, 2027 wallpaper, phone wallpaper, vision board aesthetic, black girl aesthetic, 2027 vision board', 'Two phones with vision board wallpapers, a Black woman on a velvet sofa and a Black woman on a bed, on a table with a candle and flowers.'),
'25-everything-in-the-vision-board-kit': (23, 'W', 'I', 'vision board photos', 'Black Girl Vision Board Kit 2027: Printable Vision Board Photos',
  'Everything in our Black Girl Vision Board Kit 2027: 216 pictures, 657 stickers, 1,510 words and affirmations, 3 finished boards, 12 month pages and 12 paper keys to hang up when a dream comes true. Print it at home on US Letter or A4. Instant download from The QuietWins Studio on Etsy.' + AI,
  'vision board photos, black girl vision board, vision board printables, vision board kit, vision board black women, 2027 vision board', 'Pages of the Black Girl Vision Board Kit 2027 on a blush table: 216 pictures, 3 finished boards, 1,510 words, 96 lines, 657 stickers, 12 month pages.'),
'26-vision-board-stickers': (18, 'W', 'I', 'vision board pics', '657 Vision Board Stickers for 2027: Black Women, Travel, Money, Home',
  'Vision board stickers for 2027 with a white edge, ready to cut: Black women of all ages, a burgundy door, gold bars, a satin bonnet, a wedding cake, a passport. Print them on sticker paper, or put the PNG files on your digital vision board. 657 stickers, all in our printable kit.' + AI,
  'vision board pics, vision board stickers, vision board pictures, black women stickers, digital vision board, 2027 vision board', 'Table full of vision board stickers: Black women, a disco ball, a house, a front door, a hot air balloon, gold bars, a passport and a dove.'),
'27-three-finished-vision-boards': (24, 'I', 'W', 'vision board template', '3 Finished Vision Boards for 2027 to Print Tonight',
  'No time to cut and glue? Print one of three finished vision boards for 2027. Paid & Keyed is money, home, career and business. Soft & Loved is love, beauty, sisters, faith and rest. The Whole House has one picture from every part of life. Six sheets each, trim, tape, hang.' + AI,
  'vision board template, 2027 vision board, vision board example, vision board printables, vision board ideas, vision board inspiration', 'Three finished 2027 vision boards with pictures of Black women, named Paid and Keyed, Soft and Loved and The Whole House.'),
'28-vision-board-pictures-black-women': (2, 'W', 'I', 'vision board pics', 'Vision Board Pics of Black Women: Vision Board Pictures 2027',
  'Vision board pictures of Black women from their twenties to seventy, with afros, locs, braids and silver hair: at work, in the gym, in love, by the sea, at rest. A vision board works better when the woman on it looks like you. Our printable kit has 216 vision board pics for 2027.' + AI,
  'vision board pics, vision board pictures, vision board photos, vision board black women, black girl vision board, 2027 vision board', 'Sixteen vision board pictures of Black women of different ages, shades and sizes around the title Vision board pictures of Black women.'),
'29-write-it-like-it-already-happened': (8, 'Q', 'H', 'vision board manifestation', 'Write Your Vision Board Like It Already Happened: December 2027 Letter',
  'Try this before midnight: write yourself a letter dated December 31, 2027, as if the year already happened. "I paid it off. All of it. Then I sat in the car and cried." Be exact and a little funny. Then make the vision board that fits the letter. Our kit has 96 lines like these to cut out.' + AI,
  'vision board manifestation, manifestation, dear future me, 2027 vision board, new year journal prompts, vision board quotes', 'Letter dated December 31, 2027 that starts with Dear me, with seven lines about goals that came true, next to a photo of a woman in an armchair.'),
'30-vision-board-with-a-plan': (30, 'H', 'M', 'vision board template', 'A Vision Board With a Plan: Monthly Goal Page 2027',
  'A vision board with a plan: one part of your life a month, one question, four small steps and three habits. January is about money. When it happens, write the date on the paper key and hang it on your board. The 12 month pages and 12 keys are in our printable 2027 kit.',
  'vision board template, 2027 goals, goal planner, monthly goals, 2027 vision board, vision board ideas', 'January goal page filled in by hand with steps and habits, a floor plan of the year, a burgundy key card and a dahlia on a blush table.'),
}
V = {
'31-video-travel-board': ('Sat Jan 2', '00:30', 'I', 'W', 'Watch a Travel Vision Board Come Together (Vision Board 2027)', 'A travel vision board for 2027, one piece at a time: first the pictures, then the notes, then the passport on top. Start with the big photos and let the small things cover the gaps. All pieces are from our printable vision board kit for Black women.' + AI, 'travel vision board, vision board, vision board ideas, 2027 vision board, how to make a vision board'),
'32-video-vision-board-letters': ('Thu Jan 7', '00:30', 'I', 'Q', 'Vision Board 2027 Letters, One by One', 'Letter by letter: Vision Board 2027 out of torn paper, then the flowers, the key and the disco ball. The kit has 112 letters and numbers to print and cut, so you can also spell your own word of the year.' + AI, 'vision board aesthetic, vision board letters, 2027 vision board, vision board, vision board inspo'),
}
V = {n: v for n, v in V.items() if os.path.exists(f'{ME}/{n}.mp4')}   # a video is listed only when it is in the folder
M = [('vision board', '153,760', '277,880', '9,210', '01, 23'), ('vision board ideas', '59,670', '119,730', '11,420', '04, 05, 18, 21'), ('2026 vision board (last season)', '43,650', '76,680', '-', '01'), ('2027 vision board', '-', '-', '7,090', 'all'), ('vision board pics', '43,650', '74,680', '2,120', '26, 28'), ('vision board photos', '20,630', '53,660', '-', '25'), ('dream life', '4,170', '26,550', '-', '15, 17'), ('affirmations', '11,590', '23,630', '-', '20'), ('money vision board', '11,550', '19,570', '-', '06'), ('vision board pictures', '9,400', '14,580', '-', '15, 28'), ('vision board manifestation', '11,410', '10,510', '-', '29'), ('travel vision board', '1,010', '9,350', '-', '07'), ('vision board aesthetic', '3,290', '8,340', '-', '03, 16'), ('relationship vision board', '1,270', '8,240', '-', '08'), ('vision board quotes', '10,540', '7,290', '-', '20'), ('vision board template', '3,020', '7,240', '-', '27, 30'), ('vision board goals pictures', '7,140', '6,570', '-', '05, 21'), ('vision board example', '0', '5,530', '-', '02'), ('gym vision board', '2,540', '5,080', '-', '09'), ('love vision board', '3,430', '4,280', '-', '08'), ('vision board words', '0', '3,380', '-', '19'), ('fitness / health vision board', '2,010 / 5,350', '3,270 / 3,070', '-', '09'), ('nursing vision board', '0', '3,230', '-', '10'), ('family vision board', '3,510', '3,020', '-', '12'), ('vision board wallpaper', '2,230', '2,270', '-', '24'), ('god vision board', '60', '2,220', '-', '11'), ('vision board career / business / friend', '0', '2,120 / 2,110 / 2,120', '-', '10, 13, 14'), ('vision board party', '2,270', '0', '-', '22')]
start = D.datetime(2026, 12, 28, 20, 30); when = lambda k: start + D.timedelta(hours=8 * ((k - 1) % 2)) + D.timedelta(days=(k - 1) // 2)
f = lambda d: f'{d:%a} {d:%b} {d.day}'; bad = []
if sorted(p[0] for p in P.values()) != list(range(1, 31)): bad.append('dates')
for n, (k, b1, b2, kw, t, d, ks, alt) in P.items():
    if len(t) > 100 or len(d) > 500 or len(alt) > 250: bad.append(f'{n}: {len(t)} {len(d)} {len(alt)}')
    if len(ks.split(', ')) != 6 or kw not in ks: bad.append(n + ' keywords')
    if '--check-files' in sys.argv and not os.path.exists(f'{ME}/{n}.jpg'): bad.append(n + ' missing')
if bad: sys.exit('\n'.join(bad))
O = sorted(P.items(), key=lambda x: x[1][0]); L = []; a = L.append
a(f"""# 30 vision board pins for the Black Girl Vision Board Kit 2027

Pictures: `01-...jpg` to `30-...jpg`, 2000 x 3000 (2:3).{' Extra: ' + str(len(V)) + ' short video pin' + 's' * (len(V) > 1) + ', `31-...mp4`' + ' and `32-...mp4`' * (len(V) > 1) + '.' if V else ''}

**Before you start:** the kit must be live on Etsy. Everywhere you see `{LINK}`, paste the link of your own kit listing. If the kit goes live later, move all dates by the same number of days.

## Why these 30

- **The big words lead.** We put the words people really type in the titles: "vision board pics", "vision board ideas", "money vision board". "Black girl vision board" has fewer than 20 searches a month on Pinterest in eRank, so it helps in descriptions and on the picture, not as the first word of every title.
- **One pin for each part of life** (06 to 17). The searches in your recording and in eRank are split this way: money, travel, love, gym, career, God, family, friends, business.
- **Lists and how-to pins** (05, 18 to 23). In our earlier Pinterest study these headlines had the most saves on average.
- **Product pins** (24 to 28, 30) show the real pages, stickers and boards with the real numbers.
- **Every pin looks different**: paper collage, 3D numbers, a house, photo booth strips, a magazine cover, a receipt, a letter. Only our own pictures, words and pages are used. Nothing is copied from the pins in your recording.

## Search numbers we measured (Pinterest, USA, eRank)

| Search | Dec 2025 | Jan 2026 | Nov 2026 | Pins |
|---|---|---|---|---|""")
for m in M: a('| ' + ' | '.join(m) + ' |')
a(f"""
Read on December 27, 2026. "-" = not noted. January was the highest month for most of them, so all 30 pins go out between December 28 and January 12. Your Pinterest Trends recording was set to Middle East & North Africa; change the region to **United States** to see the same words for the people who buy. No measured searches: "dream home vision board", "soft life vision board", "hair vision board", "vision board kit". That is why pins 15, 16 and 17 lead with other words too.

## Boards (make these 4 new ones)

| Board | Description to paste |
|---|---|
| {B['I']} | 2027 vision board ideas, vision board pictures and examples for money, love, travel, home, career, health, faith and family. |
| {B['W']} | Vision board pics of Black women: natural hair, love, work, travel, family and rest. Vision board photos and stickers for 2027. |
| {B['Q']} | Vision board words, quotes and affirmations for 2027 to write down, print or cut out. |
| {B['H']} | How to make a vision board, step by step: questions, lists, templates and vision board party ideas. |

"{B['M']}" already exists. Seven days after a pin goes live, save it once to its 2nd board.

## How to schedule

Pinterest > **Create > Pin**: upload the picture, paste title, description and link, open "More options" and paste the alt text, pick the board, type the keywords in "Tagged topics" and choose what fits, then **Publish at a later date**. If Pinterest stops you after 10 scheduled pins, do the next 10 when the first ones are live.

If Pinterest puts an "AI modified" label on a pin, leave it. It is true, and we say it in the description too.

Two pins a day, UAE time: **20:30** (11:30 am in New York) and **04:30** (7:30 pm the evening before in New York). Weeks 3 and 4 use 17:30, 21:30 and 05:30, so nothing lands at the same minute.{' The video pins go out at 00:30 (3:30 pm the day before in New York).' if V else ''}

| # | Date (UAE) | Time | Pin | Board |
|---|---|---|---|---|""")
for n, p in O: a(f"| {p[0]} | {f(when(p[0]))} | {when(p[0]):%H:%M} | {n}.jpg | {B[p[1]]} |")
for n, v in V.items(): a(f"| extra | {v[0]} | {v[1]} | {n}.mp4 | {B[v[2]]} |")
a('\n## The 30 pins\n')
for n, (k, b1, b2, kw, t, d, ks, alt) in O:
    a(f"### {k}. {f(when(k))} · {when(k):%H:%M}\n**{n}.jpg** · Board: {B[b1]} · 2nd board: {B[b2]} · Link: {LINK}\n- Main search: \"{kw}\"\n- Title: {t}\n- Description: {d}\n- Keywords: {ks}\n- Alt text: {alt}\n")
V and a('## The video pins\n')
for n, (d, h, b1, b2, t, s, ks) in V.items(): a(f"### {d} · {h}\n**{n}.mp4** · Board: {B[b1]} · 2nd board: {B[b2]} · Link: {LINK}\n- Title: {t}\n- Description: {s}\n- Keywords: {ks}\n- Cover: pick the last second, when everything is in place\n")
a("""## After 14 days

Look at **outbound clicks** and **saves** per pin, not only at impressions. Send a screenshot of Pinterest Analytics: we make new versions of the best three and stop with what nobody saves.

## How the pins are made

`pins3d.py` + `scenes.py` render the 3D scenes (Blender), `pieces.mjs` + `paper.mjs` cut the paper pieces, `pins.mjs` puts everything together, `text.py` writes this file. All people, stickers, words, pages and boards come from `black-girl-vision-board-2027/`.""")
BD = [(B['I'], '2027 vision board ideas, vision board pictures and examples for money, love, travel, home, career, health, faith and family.'), (B['W'], 'Vision board pics of Black women: natural hair, love, work, travel, family and rest. Vision board photos and stickers for 2027.'), (B['Q'], 'Vision board words, quotes and affirmations for 2027 to write down, print or cut out.'), (B['H'], 'How to make a vision board, step by step: questions, lists, templates and vision board party ideas.')]
R = [dict(id=n[:2], file=n + '.jpg', date=f(when(k)), time=f'{when(k):%H:%M}', b1=B[b1], b2=B[b2], title=t, desc=d, alt=alt, keys=ks, o=when(k)) for n, (k, b1, b2, kw, t, d, ks, alt) in P.items()]
R += [dict(id=n[:2], file=n + '.mp4', date=d, time=h, b1=B[b1], b2=B[b2], title=t, desc=s, keys=ks, o=D.datetime.strptime(f'{d[4:]} 2027 {h}', '%b %d %Y %H:%M')) for n, (d, h, b1, b2, t, s, ks) in V.items()]
import helper; open(f'{ME}/START-HERE.html', 'w').write(helper.page(sorted(R, key=lambda r: r['o']), BD))
open(f'{ME}/PINS.md', 'w').write('\n'.join(L) + '\n'); print('ok', max(len(p[5]) for p in P.values()), max(len(p[4]) for p in P.values()), f(when(30)))
