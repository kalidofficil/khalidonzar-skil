// The numbers of the kit, counted from the data, never typed.
import fs from 'fs'; import { WORDS, BADGES, QUESTIONS, LUX_STRIPS, LUX_WORDS, LUX_CARDS } from './content.mjs'; import { HERE } from './design.mjs';
const n = (k) => WORDS.reduce((a, w) => a + w[k].length, 0), l = `${HERE}/stickers/list.json`;
export const PICTURES = fs.readdirSync(`${HERE}/photos`).filter((f) => /^(\d\d-\d|L\d\d-\d|H\d\d)\.jpg$/.test(f)).length, LUXURY = fs.readdirSync(`${HERE}/photos`).filter((f) => /^[LH]/.test(f)).length, PHRASES = n('w') + n('s') + LUX_STRIPS.length * 2 + LUX_WORDS.length * 18, CARDS = n('c') + LUX_CARDS.length, PHOTO_ST = fs.existsSync(l) ? JSON.parse(fs.readFileSync(l)).length : 0, STICKERS = PHOTO_ST + BADGES.length, TOTAL = PICTURES + PHRASES + CARDS + STICKERS;
if (process.argv[1].endsWith('counts.mjs')) console.log({ PICTURES, LUXURY, PHRASES, CARDS, PHOTO_ST, STICKERS, TOTAL, QUESTIONS: QUESTIONS.length });
