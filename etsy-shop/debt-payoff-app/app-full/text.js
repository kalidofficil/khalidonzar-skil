/*
 * text.js — every longer piece of text in the app lives here, so it can be
 * changed in one place. Plain text only (no HTML). Keep it short.
 *
 * These texts were drafted with AI help (Claude). Etsy asks sellers to
 * disclose AI use in the listing; check Etsy's current rules before selling.
 * A text that starts with "[KHALID WRITES THIS" shows in a dashed box.
 */
window.QWM_TEXT = {
  // Today page, shown when there are no debts yet.
  todayEmpty: 'Welcome! Start with just one debt. Add its balance, interest rate and minimum payment, and the app will show you the one thing to pay next. Want to look around first? Load the example.',

  // Today page, shown when every step for this month is done.
  todayAllDone: 'You did every step for this month. There is nothing else to do today. Your next steps will show up here at the start of next month. Rest is part of the plan.',

  // Today page, shown when the plan has no finish date
  // (for example a minimum payment is smaller than the monthly interest).
  todayNotPayable: 'One of your minimum payments is smaller than the interest that debt adds each month, so it never gets smaller. Check that minimum on your statement, or add a little extra on the Plan page.',

  // Debts page, under the title: what to type in each box.
  debtsHelp: 'All three numbers are on your latest statement or in your lender’s app: the balance (what you owe now), the APR (your interest rate) and the minimum payment.',

  // Debts page, under the list: when to update a balance.
  debtsUpdateHelp: 'When you tap Done, the app takes your payment off the balance, but it can’t add the new interest. So once a month, when your statement arrives, type in the real balance.',

  // Plan page: the difference between the two methods.
  planMethodsHelp: 'Snowball pays your smallest debt first, so you get a win sooner. Avalanche pays the highest interest rate first, so you usually pay a little less interest. Both work. Pick the one you’ll stick with.',

  // Plan page: what "extra per month" means.
  planExtraHelp: 'Extra is any money you can pay on top of all your minimums each month. Even $20 helps. When a debt is paid off, its minimum moves to the next debt, so your plan speeds up.',

  // Wins page: a short kind message.
  winsMessage: 'Every payment here counts. Slow progress is still progress. Look how far you’ve come.',

  // Settings: why and how to back up and restore (iPhone and Android).
  backupHelp: 'Your data lives only on this phone. If you delete the app or clear your browser, it’s gone. Download a backup once a month. On iPhone, the file is saved in the Files app. On Android, it goes to your Downloads folder. To bring your data back, tap Restore from backup and choose the file.',

  // Settings: how to add the app to the home screen.
  installHelp: 'iPhone: open this page in Safari, tap the Share button (the square with an arrow), then Add to Home Screen. Android: open it in Chrome, tap the ⋮ menu, then Add to Home screen or Install app.'
};
