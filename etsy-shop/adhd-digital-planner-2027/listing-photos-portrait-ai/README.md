# Portrait planner: AI scene photos (test)

- `scenes/`: desk scenes made with Higgsfield (01-02: Nano Banana Pro via connector, 4 credits; 03-10: Nano Banana 3 on the site, free). The tablet screen was solid green, nothing else.
- `render_pages.mjs`: renders 10 real portrait pages to `pages/` (same HTML as the PDFs).
  Run: `cd etsy-shop/adhd-digital-planner-2027 && PORTRAIT=1 node listing-photos-portrait-ai/render_pages.mjs`
- `PROMPTS-WEB.md`: prompts for the next scenes, made on the Higgsfield site (free model).
- `composite.py`: finds the green screen, fits its 4 edges, warps the real page onto it, adds soft glare, removes green spill.
- `all/`: finished photos, 20 versions of scenes 01-10 (4:3). Scenes 03-10 were made on the Higgsfield site (Nano Banana 3, free).

The scene is AI-made; the planner page on the screen is the real product. Keep the AI disclosure in the listing.
Composite: `python3 composite.py SCENE.png pages/PAGE.jpg OUT.jpg [dim] [glare]` (needs opencv-python-headless).
