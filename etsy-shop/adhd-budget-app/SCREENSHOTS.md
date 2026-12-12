# Screenshots

Screenshot mode loads the polished sample data and freezes "today" at **13 Jan 2027**, so every screenshot comes out the same. It hides the demo banner. Nothing is saved.

```
index.html?shots=1&theme=lavender&mode=dark&screen=home
```

| Parameter | Values |
|---|---|
| `theme` | `sage`, `peach`, `lavender`, `midnight` |
| `mode` | `light`, `dark` |
| `screen` | any route: `home`, `plan`, `plan/bills`, `plan/subs`, `spend`, `spend/categories`, `spend/park`, `goals`, `goals/debt`, `more`, `more/insights`, `more/tax`, `more/jar`, `more/date`, `more/settings`, `more/help`, `onboarding` |

With the sample data on Home, the number is **$310.64** ($62.12 a day, battery 52%).

## The script

`scripts/shoot-app.js` serves `src/` and saves PNGs to `screenshots/app/` (not in git). Run:

```bash
node scripts/shoot-app.js screens=home,plan,goals/debt themes=sage,lavender modes=light,dark size=phone dsf=3
```

| Argument | Meaning |
|---|---|
| `screens` | Comma list of routes. Add a step after `+`: `home+ql` opens Quick log with an amount, `home+qlin` opens Money in, `home+how` opens "How is this worked out?", `home+cover`, `home+focus`, `onboarding+3` goes to onboarding step 3 |
| `themes`, `modes` | Comma lists |
| `size` | `phone` (390×844), `tablet` (834×1194), `laptop` (1440×900) |
| `dsf` | Pixel density. Use 3 for phone mockups and 2 for laptop. |
| `full=1` | Whole page, not only the first screen |
| `out` | Output folder |

The script fails on any console error or outside request.

## Styleguide

To see every component in all 8 themes, run:

```bash
node scripts/shoot-styleguide.js
```

It writes `screenshots/styleguide/`.
