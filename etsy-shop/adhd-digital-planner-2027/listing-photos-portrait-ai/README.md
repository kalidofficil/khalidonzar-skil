# Portrait planner: AI scene photos (test)

- `scenes/`: desk scenes made with Higgsfield (Nano Banana Pro, 2K). The tablet screen was solid green, nothing else.
- `dump_pages.mjs`: renders the real portrait daily pages (light Blush, dark Plum Night), the same HTML as the PDFs.
- `composite.py`: finds the green screen, fits its 4 edges, warps the real page onto it, adds soft glare, removes green spill.
- `test-01-morning-light.jpg`, `test-02-evening-dark.jpg`: results, 2400x1792 (4:3).

The scene is AI-made; the planner page on the screen is the real product. Keep the AI disclosure in the listing.
Paths in the scripts point to the session scratchpad; change `D`/`O` to run elsewhere.
