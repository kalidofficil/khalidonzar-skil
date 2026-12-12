// Lets screens ask the app to re-render, without importing app.js (no import cycles).
export const bus = { render: () => {}, today: () => new Date().toISOString().slice(0, 10), applyTheme: () => {} };
export const refresh = () => bus.render({ keepScroll: true });
export const today = () => bus.today();
export const go = (path) => { if (location.hash === '#/' + path) bus.render({ keepScroll: false }); else location.hash = '#/' + path; };
