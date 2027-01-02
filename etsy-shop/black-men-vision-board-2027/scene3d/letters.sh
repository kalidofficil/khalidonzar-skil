#!/bin/bash
# All gold and cream 3D words of the listing: bash scene3d/letters.sh <python with bpy> <folder with alfa.ttf and big.ttf> <out>
# The photos take h-*.webp, men.webp, kit.webp from listing/letters, the films take the PNG files from <out>/film.
P=$1; A=$2; O=$3; H=$(dirname "$0"); mkdir -p "$O/h" "$O/film"
go() { while IFS='|' read -r k t w; do [ -f "$1/$k.png" ] || "$P" -B "$H/letters.py" "$A/big.ttf" gold "$t" "$1/$k.png" "$w" 24 1.05 2>&1 | grep ^ok; done; }
"$P" -B "$H/letters.py" "$A/alfa.ttf" cream "BLACK MEN" "$O/men.png" 2400 32 1; "$P" -B "$H/letters.py" "$A/big.ttf" gold "VISION BOARD KIT" "$O/kit.png" 2300 48 1.06
go "$O/h" <<'X'
pictures|252 PICTURES|2000
hall|PICTURES|1500
wall|ON YOUR WALL TONIGHT|2100
inside|EVERYTHING INSIDE|2000
luxury|THE LUXURY COLLECTION|2100
alllux|108 LUXURY PICTURES|2100
alllife|144 FROM REAL LIFE|2000
boards|4 FINISHED BOARDS|2000
own|OR BUILD YOUR OWN|2000
stickers|120 STICKERS|1700
anywhere|STICK THEM ANYWHERE|2100
words|454 WORDS + PHRASES|2100
cards|40 AFFIRMATION CARDS|2100
sizes|BIG, MEDIUM, SMALL|2000
plan|THEN MAKE IT HAPPEN|2100
how|DOWNLOAD, PRINT, HANG|2100
X
cp "$O/h/pictures.png" "$O/h/boards.png" "$O/h/words.png" "$O/h/stickers.png" "$O/film/"
go "$O/film" <<'X'
cars|CARS|900
watches|WATCHES|1000
money|MONEY|900
jets|PRIVATE JETS|1100
yachts|YACHTS|950
suits|SUITS|900
love|HER AND ME|1050
download|DOWNLOAD|1050
print|PRINT|900
cut|CUT|800
lay|LAY IT OUT|1000
hang|HANG IT|950
tonight|PRINT IT TONIGHT|1100
X
# <out>/film also needs table.png, home.png (scene home, {"b":1}) and sc/s2, s6, s10, s14, s18.png (scene scis, {"open": n}) from world.py
