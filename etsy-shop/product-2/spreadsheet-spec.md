# Cozy Paycheck Budget 2027 (complete edition): spreadsheet spec

The real files are `Cozy-Paycheck-Budget-2027.xlsx` (Blush) and `Cozy-Paycheck-Budget-2027-Cozy-Night.xlsx`. Both are made by `build_spreadsheet.py`. The fastest way into Google Sheets is to **upload the .xlsx** and save it as a Google Sheet (steps in `delivery-pdf-text.md`). This page documents every tab, column, rule and drop-down, and lists the formulas at the end.

**Colour key:** pink cells = the buyer types here. Everything else is a formula.
**Functions used:** only Excel-2007-era ones (SUMIFS, SUMPRODUCT, INDEX, MATCH, COUNTIF(S), EDATE, EOMONTH, CHOOSE, NPER, SMALL, LARGE, LOOKUP, REPT, TEXT), so it works the same in Google Sheets, Excel 2010+ and LibreOffice. No XLOOKUP, FILTER, SORT or LET.
**Size:** 16 visible tabs + 2 hidden helper tabs, 17,688 formulas.
**Blank copies** (`--empty`): no example bills, debts, jars, log, income or assets; first payday, usual paycheck and category budgets are empty; category and account names stay. Until a first payday is typed, Today and Paycheck Plan show "open Setup to start" messages instead of numbers.

## Tabs

| # | Tab | What it does | The buyer types |
|---|---|---|---|
| 1 | Start Here | 3-step setup, map of the 16 tabs, tips | nothing |
| 2 | Setup | Pay, other income, accounts, categories and monthly budgets | D5 currency, D6 pay frequency, D7 first payday, D8 usual paycheck, D9 paid into, D10 roll leftover Yes/No; other income rows 14–18; D21 start date, D22 starting balance; accounts rows 26–31; categories rows 35–46 (name, Needs/Wants, monthly budget) |
| 3 | Today | Phone-friendly home screen: left to spend, safe per day, next bill, lowest balance before payday, gentle wins, spending by category | nothing |
| 4 | Money Log | Up to 500 lines of spending or extra income | B date, C amount, D Spend/Income, E category, F account, G note |
| 5 | Paycheck Plan | One paycheck at a time: what it pays, its budget by category, what is left | C3 paycheck # (blank = the current one) |
| 6 | Paychecks | One row per payday of the year (up to 53) with rollover | E "Different amount?" |
| 7 | Bills | Up to 30 bills: monthly, every 3 months, every 6 months or yearly, with a ✓ grid | B name, C amount, D due day, E repeats, F first month, G type, H Needs/Wants, I paid from, J:U ✓ |
| 8 | Calendar | Month grid with bills, debt payments and paydays | C3 month |
| 9 | Daily | 365 days of balance; future days use the budget as a forecast | H note |
| 10 | Month | Any month: money in, bills, debt, jars, spent, left; bills still unpaid; budget vs spent; chart | C3 month |
| 11 | 50-30-20 | Needs / wants / savings & debt vs a target split; biggest costs; chart | C4 month or "Whole year", C8:C10 target % |
| 12 | Savings Jars | Up to 12 sinking funds / goals | B jar, C goal, D already saved, E per paycheck |
| 13 | Debt Payoff | Up to 10 debts, snowball / avalanche / own order, debt-free date, interest saved, chart | D6 method, D7 extra per paycheck; B:G per debt |
| 14 | Net Worth | Assets and debts month by month | assets rows 7–16, other debts rows 21–24 |
| 15 | Subscriptions | Every bill with Type = Subscriptions, monthly and yearly cost | nothing |
| 16 | Year | Month-by-month totals, 2 charts, spending by category | nothing |
| – | Lists (hidden) | Today's date, year, frequency code and drop-down lists | B2 only for testing ("pretend today is") |
| – | DebtCalc (hidden) | Month-by-month debt plan for 300 months | nothing |

## Columns

**Paychecks** (header row 7, rows 8–60): `#` · `Payday` · `Covers until` · `Different amount?` · `Paycheck` · `Other income` · `Carried in` · `Bills & subs` · `Debt payments` · `Savings jars` · `Ready to spend` · `Spent` · `Left` · `How it went`. Hidden: P next payday, Q current flag, R finished-in-the-green flag, S raw payday, T:X each other-income source.

**Bills** (header row 7, rows 8–37): `Bill` · `Amount` · `Due day` · `Repeats` · `First month` · `Type` · `Needs or Wants` · `Paid from` · `Jan`…`Dec` (✓) · `Next due`. Hidden: W step in months (1/3/6/12), X first month number, Y day in the Calendar month, Z/AA sort keys for Paycheck Plan and Month, AB subscription row key, AC monthly equivalent.

**Money Log** (header row 7, rows 8–507): `Date` · `Amount` · `Spend or Income` · `Category` · `Account` · `Note` · `Paycheck #`.

**Debt Payoff** (header row 10, rows 11–20, totals row 21): `Debt` · `Balance now` · `Interest (APR)` · `Minimum a month` · `Due day` · `My order (optional)` · `Order` · `Gone by` · `Months` · `With minimums only` · `Balance today (plan)`. Summary D25 debt-free date, D26 months to go, D27 interest on the plan, D28 interest with minimums only, D29 interest saved, D30 % paid off. Line chart of total balance.

**Daily** (header row 7, rows 8–373): `Date` · `Money in` · `Bills & debt` · `Jars & extra debt` · `Spent (or planned)` · `Balance` · `What happened`. Hidden: I lowest balance before the next payday, J no-spend day flag, K actual spending, L today flag.

**Savings Jars** (header row 7, rows 8–19, total row 21): `Jar` · `Goal` · `Already saved` · `Per paycheck` · `Saved so far` · `Progress` · dots · `Paychecks to go` · `Ready by`.

**Subscriptions** (rows 8–27): `Subscription` · `Amount` · `Repeats` · `A month` · `A year` · `Next renewal` · `Paid from`.

**Net Worth** (columns C:N = Jan…Dec): assets rows 7–16 (total 17), plan debts row 20 (from DebtCalc), other debts 21–24, total debts 25, net worth 27, change 28.

**Year** (header row 6, months rows 7–18, total row 19): `Money in` · `Bills & subs` · `Debt payments` · `Saved to jars` · `Spent` · `Left over` · `How it went`. Hidden engine K:Z and AB:AF (main pay, other income, logged income, bills, needs/wants splits, subscriptions, debt, jars, spending, bills due/ticked/unpaid, each income source). Column chart; category table rows 42–53 with a doughnut chart.

## The math in plain words

- **Paydays:** Weekly = first payday + 7 days each time. Every 2 weeks = + 14 days. Monthly = same date each month (31st becomes the last day in short months). Twice a month = the 15th and the last day of each month, from the first one on or after the first payday. Only paydays in the year of the first payday are listed.
- **Covers until** = the day before the next payday.
- **Bills in a paycheck:** a bill is due in a month when `MOD(month − first month + 12, step) = 0`. Its date is the due day, clamped to the month length (31 → 28 in February). It counts in a paycheck when that date falls between the payday and "covers until" (a window spans at most two months, so both are checked).
- **Debt payments in a paycheck:** each debt's minimum on its due day, the same way, until the debt-free date.
- **Other income:** up to 5 sources (weekly, every 2 weeks, twice a month, monthly, just once), each with a first date and an optional last date. The number of times each one lands inside a paycheck window is counted per frequency. Income lines in the Money Log are added too.
- **Ready to spend** = paycheck + other income + carried in − bills & subs − debt payments − savings jars. **Left** = ready to spend − spending logged in that window. **Carried in** = last paycheck's "Left" if rollover is Yes and that paycheck has finished, else 0.
- **Today:** current paycheck = number of paydays on or before today (at least 1). Safe per day = left ÷ days remaining (today included). "Bills & debt still due" = bills and minimums whose next due date is on or before the end of this paycheck. "Lowest balance before payday" = the minimum Daily balance from today to the next payday.
- **Daily:** balance = starting balance (Setup D22) + money in − bills & debt − jars & extra debt − spending. Days after today use the monthly budget total × 12 ÷ 365 as planned spending, so the forecast shows a low point before it happens.
- **Debt plan (DebtCalc):** each month, interest = balance × APR ÷ 12; every debt pays its minimum; the pool (total minimums of debts already gone + monthly extra) goes to the first debt in order; whatever is not needed rolls to the next. Order = smallest balance (snowball), highest APR (avalanche) or "My order". Monthly extra = extra per paycheck × paychecks in the year ÷ 12. "With minimums only" uses NPER per debt.
- **Savings jars:** saved so far = already saved + per paycheck × paychecks received so far. Paychecks to go = ROUNDUP((goal − saved) ÷ per paycheck). Ready by = the payday that many paychecks ahead.
- **50-30-20:** needs = bills marked Needs + spending in Needs categories; wants = the same for Wants; savings & debt = jars + debt payments. Compared with the target % × money in.
- **Subscriptions:** a month = amount × 12 ÷ step ÷ 12; a year = a month × 12.

## Conditional formatting (every rule looks only at its own tab, which Google Sheets needs)

| Tab | Range | Rule | Look |
|---|---|---|---|
| Today | B7 | `$H$4<0` | big number turns rose |
| Money Log | B8:H507 | `$D8="Income"` | mint bold text |
| Paycheck Plan | C11, C13 | value < 0 | soft pink fill, rose text |
| Paycheck Plan | E7:H18 | `$H7="✓"` | paid bills turn mint |
| Paycheck Plan | F32:F43 | category left < 0 | rose text |
| Paychecks | B8:O60 | `$Q8=1` | current paycheck: sand fill, bold |
| Paychecks | B8:O60 | `$C8=""` | unused rows fade out |
| Paychecks | L8:L60, N8:N60 | value < 0 | rose |
| Bills | J8:U37 (per month) | bill not due that month | cell fades into the background |
| Bills | J8:U37 | `J8="✓"` | mint fill |
| Calendar | each day block | not in month / today / contains "payday" | background / sand / mint |
| Daily | B8:H373 | `$L8=1` / `$C8>0` | today sand / payday mint |
| Daily | G8:G373 | balance < 0 | soft pink fill, rose text |
| Month | C10, E21:E33 | value < 0 | rose |
| 50-30-20 | G8:G10 | text starts with "A" ("A little over target") | rose text |
| Savings Jars | B8:J19 | progress ≥ 100% | mint row |
| Debt Payoff | B11:L20 | balance today ≤ 0 | mint row (paid off) |
| Net Worth | C27:N28 | value < 0 | rose |
| Subscriptions | B8:H27 | empty row | fades out |
| Year | H7:H19 | value < 0 | rose |

## Drop-downs and checks

| Where | List / rule |
|---|---|
| Setup D5 | $, €, £, A$, C$, ¥, ₹, MAD, CHF, R, kr, zł |
| Setup D6 | Weekly, Every 2 weeks, Twice a month (15th + last day), Monthly |
| Setup D7, D21, F14:G18 | a date |
| Setup D9, H14:H18 | the accounts in Setup C26:C31 |
| Setup D10 | Yes, No |
| Setup E14:E18 | Weekly, Every 2 weeks, Twice a month (15th + last day), Monthly, Just once |
| Setup D26:D31 | Checking, Savings, Cash, Credit card |
| Setup D35:D46 | Needs, Wants |
| Money Log B8:B507 | a date |
| Money Log D8:D507 | Spend, Income |
| Money Log E8:E507 | the categories in Setup C35:C46 |
| Money Log F8:F507 | the accounts in Setup C26:C31 |
| Paycheck Plan C3 | whole number 1 to 53 |
| Bills D8:D37 | whole number 1 to 31 |
| Bills E8:E37 | Monthly, Every 3 months, Every 6 months, Yearly |
| Bills F8:F37 | January … December |
| Bills G8:G37 | Home, Utilities, Phone & internet, Transport, Insurance, Subscriptions, Kids & family, Health, Other |
| Bills H8:H37 | Needs, Wants |
| Bills I8:I37 | the accounts in Setup C26:C31 |
| Bills J8:U37 | ✓ |
| Calendar C3, Month C3 | January … December |
| 50-30-20 C4 | January … December, Whole year |
| Debt Payoff D6 | Snowball (smallest balance first), Avalanche (highest interest first), My own order |
| Debt Payoff F11:F20 | whole number 1 to 31 |

## The 3 setup steps (Start Here)

1. **Setup:** currency, how often you're paid, first payday, usual paycheck. Optional: other income, accounts, categories and budgets.
2. **Bills and debts:** type over the example bills (name, amount, due day, how often) and the example debts.
3. **Each day, open Today.** Add one line to the Money Log for each spend.

## Every formula (first data row of each tab; the other rows repeat the pattern)

| Tab | Cell | Formula |
|---|---|---|
| Setup | `D13` | `="Amount ("&Setup!$D$5&")"` |
| Setup | `I14` | `=IFERROR(MATCH(E14,Lists!$H$2:$H$6,0),4)` |
| Today | `H1` | `=MAX(1,COUNTIF(Paychecks!$C$8:$C$60,"<="&Lists!$B$3))` |
| Today | `B2` | `=TEXT(Lists!$B$3,"dddd, mmmm d")` |
| Today | `H2` | `=INDEX(Paychecks!$C$8:$C$60,$H$1)` |
| Today | `H3` | `=INDEX(Paychecks!$D$8:$D$60,$H$1)` |
| Today | `B4` | `=IF($H$6=1,"Your first paycheck: ","Paycheck "&$H$1&" of "&$H$5&" · ")&TEXT($H$2,"mmm d")&" – "&TEXT($H$3,"mmm d")` |
| Today | `H4` | `=INDEX(Paychecks!$N$8:$N$60,$H$1)` |
| Today | `H5` | `=COUNT(Paychecks!$C$8:$C$60)` |
| Today | `H6` | `=IF(Lists!$B$3<$H$2,1,0)` |
| Today | `B7` | `=IF(($H$4)<0,"-","")&Setup!$D$5&TEXT(ABS($H$4),"#,##0.00")` |
| Today | `B8` | `=IF($H$4<0,"A little over this time. That is OK: look at the next paycheck together.","You are doing fine. Keep going, one spend at a time.")` |
| Today | `C10` | `=IF($H$4<=0,Setup!$D$5&"0",Setup!$D$5&TEXT($H$4/MAX(1,$H$3-MAX(Lists!$B$3,$H$2)+1),"#,##0.00"))` |
| Today | `B11` | `=IF($H$6=1,"Days until your first payday","Days until next payday")` |
| Today | `C11` | `=IF($H$6=1,$H$2-Lists!$B$3,$H$3+1-Lists!$B$3)` |
| Today | `C12` | `=Setup!$D$5&TEXT(SUMIFS(Bills!$C$8:$C$37,Bills!$V$8:$V$37,"<="&$H$3)+IF($H$2>'Debt Payoff'!$D$25,0,SUMIFS('Debt Payoff'!$E$11:$E$20,'Debt Payoff'!$P$11:$P$20,"<="&$H$3)),"#,##0.00")` |
| Today | `C13` | `=IF(AND(NOT(COUNT(Bills!$V$8:$V$37)>0),NOT(COUNT('Debt Payoff'!$P$11:$P$20)>0)),"No bills yet",IF(AND(COUNT(Bills!$V$8:$V$37)>0,OR(NOT(COUNT('Debt Payoff'!$P$11:$P$20)>0),MIN(Bills!$V$8:$V$37)<=MIN('Debt Payoff'!$P$11:$P$20))),INDEX(Bills!$B$8:$B$37,MATCH(MIN(Bills!$V$8:$V$37),Bills!$V$8:$V$37,0)),INDEX('Debt Payoff'!$B$11:$B$20,MATCH(MIN('Debt Payoff'!$P$11:$P$20),'Debt Payoff'!$P$11:$P$20,0)))&" · "&TEXT(IF(AND(COUNT(Bills!$V$8:$V$37)>0,COUNT('Debt Payoff'!$P$11:$P$20)>0),MIN(MIN(Bills!$V$8:$V$37),MIN('Debt Payoff'!$P$11:$P$20)),IF(COUNT(Bills!$V$8:$V$37)>0,MIN(Bills!$V$8:$V$37),MIN('Debt Payoff'!$P$11:$P$20))),"mmm d")&" · "&Setup!$D$5&TEXT(IF(AND(COUNT(Bills!$V$8:$V$37)>0,OR(NOT(COUNT('D …` |
| Today | `C14` | `=IF(COUNT(Daily!$I$8:$I$373)=0,"–",IF((MIN(Daily!$I$8:$I$373))<0,"-","")&Setup!$D$5&TEXT(ABS(MIN(Daily!$I$8:$I$373)),"#,##0")&" · "&TEXT(INDEX(Daily!$B$8:$B$373,MATCH(MIN(Daily!$I$8:$I$373),Daily!$I$8:$I$373,0)),"mmm d"))` |
| Today | `C17` | `=SUM(Paychecks!$R$8:$R$60)&" 🌱"` |
| Today | `C18` | `=Setup!$D$5&TEXT(SUM('Savings Jars'!$F$8:$F$19),"#,##0")` |
| Today | `C19` | `=COUNTIF(Bills!$J$8:$U$37,"✓")&" ✓"` |
| Today | `C20` | `=SUM(Daily!$J$8:$J$373)&" 🌱"` |
| Today | `C21` | `=IF(COUNT('Debt Payoff'!$C$11:$C$20)=0,"No debt 🎉",TEXT('Debt Payoff'!$D$25,"mmm yyyy")&" · "&TEXT('Debt Payoff'!$D$30,"0%")&" paid off")` |
| Today | `B24` | `=IF(Setup!$C$35="","",Setup!$C$35)` |
| Today | `C24` | `=IF(B24="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B24,'Money Log'!$B$8:$B$507,">="&$H$2,'Money Log'!$B$8:$B$507,"<="&$H$3))` |
| Today | `D24` | `=IF(OR(B24="",N(C24)=0),"",REPT("▮",MAX(1,ROUND(10*C24/MAX($C$24:$C$35),0))))` |
| Today | `B25` | `=IF(Setup!$C$36="","",Setup!$C$36)` |
| Today | `C25` | `=IF(B25="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B25,'Money Log'!$B$8:$B$507,">="&$H$2,'Money Log'!$B$8:$B$507,"<="&$H$3))` |
| Today | `D25` | `=IF(OR(B25="",N(C25)=0),"",REPT("▮",MAX(1,ROUND(10*C25/MAX($C$24:$C$35),0))))` |
| Today | `B26` | `=IF(Setup!$C$37="","",Setup!$C$37)` |
| Today | `C26` | `=IF(B26="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B26,'Money Log'!$B$8:$B$507,">="&$H$2,'Money Log'!$B$8:$B$507,"<="&$H$3))` |
| Today | `D26` | `=IF(OR(B26="",N(C26)=0),"",REPT("▮",MAX(1,ROUND(10*C26/MAX($C$24:$C$35),0))))` |
| Today | `B27` | `=IF(Setup!$C$38="","",Setup!$C$38)` |
| Today | `C27` | `=IF(B27="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B27,'Money Log'!$B$8:$B$507,">="&$H$2,'Money Log'!$B$8:$B$507,"<="&$H$3))` |
| Today | `D27` | `=IF(OR(B27="",N(C27)=0),"",REPT("▮",MAX(1,ROUND(10*C27/MAX($C$24:$C$35),0))))` |
| Today | `B28` | `=IF(Setup!$C$39="","",Setup!$C$39)` |
| Today | `C28` | `=IF(B28="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B28,'Money Log'!$B$8:$B$507,">="&$H$2,'Money Log'!$B$8:$B$507,"<="&$H$3))` |
| Today | `D28` | `=IF(OR(B28="",N(C28)=0),"",REPT("▮",MAX(1,ROUND(10*C28/MAX($C$24:$C$35),0))))` |
| Today | `B29` | `=IF(Setup!$C$40="","",Setup!$C$40)` |
| Today | `C29` | `=IF(B29="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B29,'Money Log'!$B$8:$B$507,">="&$H$2,'Money Log'!$B$8:$B$507,"<="&$H$3))` |
| Today | `D29` | `=IF(OR(B29="",N(C29)=0),"",REPT("▮",MAX(1,ROUND(10*C29/MAX($C$24:$C$35),0))))` |
| Today | `B30` | `=IF(Setup!$C$41="","",Setup!$C$41)` |
| Today | `C30` | `=IF(B30="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B30,'Money Log'!$B$8:$B$507,">="&$H$2,'Money Log'!$B$8:$B$507,"<="&$H$3))` |
| Today | `D30` | `=IF(OR(B30="",N(C30)=0),"",REPT("▮",MAX(1,ROUND(10*C30/MAX($C$24:$C$35),0))))` |
| Today | `B31` | `=IF(Setup!$C$42="","",Setup!$C$42)` |
| Today | `C31` | `=IF(B31="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B31,'Money Log'!$B$8:$B$507,">="&$H$2,'Money Log'!$B$8:$B$507,"<="&$H$3))` |
| Today | `D31` | `=IF(OR(B31="",N(C31)=0),"",REPT("▮",MAX(1,ROUND(10*C31/MAX($C$24:$C$35),0))))` |
| Today | `B32` | `=IF(Setup!$C$43="","",Setup!$C$43)` |
| Today | `C32` | `=IF(B32="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B32,'Money Log'!$B$8:$B$507,">="&$H$2,'Money Log'!$B$8:$B$507,"<="&$H$3))` |
| Today | `D32` | `=IF(OR(B32="",N(C32)=0),"",REPT("▮",MAX(1,ROUND(10*C32/MAX($C$24:$C$35),0))))` |
| Today | `B33` | `=IF(Setup!$C$44="","",Setup!$C$44)` |
| Today | `C33` | `=IF(B33="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B33,'Money Log'!$B$8:$B$507,">="&$H$2,'Money Log'!$B$8:$B$507,"<="&$H$3))` |
| Today | `D33` | `=IF(OR(B33="",N(C33)=0),"",REPT("▮",MAX(1,ROUND(10*C33/MAX($C$24:$C$35),0))))` |
| Today | `B34` | `=IF(Setup!$C$45="","",Setup!$C$45)` |
| Today | `C34` | `=IF(B34="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B34,'Money Log'!$B$8:$B$507,">="&$H$2,'Money Log'!$B$8:$B$507,"<="&$H$3))` |
| Today | `D34` | `=IF(OR(B34="",N(C34)=0),"",REPT("▮",MAX(1,ROUND(10*C34/MAX($C$24:$C$35),0))))` |
| Today | `B35` | `=IF(Setup!$C$46="","",Setup!$C$46)` |
| Today | `C35` | `=IF(B35="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B35,'Money Log'!$B$8:$B$507,">="&$H$2,'Money Log'!$B$8:$B$507,"<="&$H$3))` |
| Today | `D35` | `=IF(OR(B35="",N(C35)=0),"",REPT("▮",MAX(1,ROUND(10*C35/MAX($C$24:$C$35),0))))` |
| Money Log | `B4` | `="This paycheck: "&COUNTIFS(D8:D507,"<>Income",B8:B507,">="&Today!$H$2,B8:B507,"<="&Today!$H$3)&" spends · "&Setup!$D$5&TEXT(SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$B$8:$B$507,">="&Today!$H$2,'Money Log'!$B$8:$B$507,"<="&Today!$H$3),"#,##0.00")&" spent so far"` |
| Money Log | `C7` | `="Amount ("&Setup!$D$5&")"` |
| Money Log | `H8` | `=IF(B8="","",IF(COUNTIF(Paychecks!$C$8:$C$60,"<="&B8)=0,"before #1",COUNTIF(Paychecks!$C$8:$C$60,"<="&B8)))` |
| Paycheck Plan | `M1` | `=IF(ISNUMBER(C3),MAX(1,MIN(C3,COUNT(Paychecks!$C$8:$C$60))),Today!$H$1)` |
| Paycheck Plan | `N2` | `=INDEX(Paychecks!$C$8:$C$60,$M$1)` |
| Paycheck Plan | `E3` | `="Paycheck "&$M$1&" · "&TEXT($N$2,"mmm d")&" – "&TEXT($N$3,"mmm d")&" · "&($N$3-$N$2+1)&" days"` |
| Paycheck Plan | `N3` | `=INDEX(Paychecks!$D$8:$D$60,$M$1)` |
| Paycheck Plan | `C5` | `=INDEX(Paychecks!$F$8:$F$60,$M$1)` |
| Paycheck Plan | `C6` | `=INDEX(Paychecks!$G$8:$G$60,$M$1)` |
| Paycheck Plan | `C7` | `=INDEX(Paychecks!$H$8:$H$60,$M$1)` |
| Paycheck Plan | `E7` | `=IFERROR(INT(SMALL(Bills!$Z$8:$Z$37,1)),"")` |
| Paycheck Plan | `F7` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$Z$8:$Z$37,1),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `G7` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$Z$8:$Z$37,1),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `H7` | `=IFERROR(IF(YEAR(E7)<>Lists!$B$4,"",IF(INDEX(Bills!$J$8:$U$37,MATCH(SMALL(Bills!$Z$8:$Z$37,1),Bills!$Z$8:$Z$37,0),MONTH(E7))="✓","✓","")),"")` |
| Paycheck Plan | `C8` | `=-INDEX(Paychecks!$I$8:$I$60,$M$1)` |
| Paycheck Plan | `E8` | `=IFERROR(INT(SMALL(Bills!$Z$8:$Z$37,2)),"")` |
| Paycheck Plan | `F8` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$Z$8:$Z$37,2),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `G8` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$Z$8:$Z$37,2),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `H8` | `=IFERROR(IF(YEAR(E8)<>Lists!$B$4,"",IF(INDEX(Bills!$J$8:$U$37,MATCH(SMALL(Bills!$Z$8:$Z$37,2),Bills!$Z$8:$Z$37,0),MONTH(E8))="✓","✓","")),"")` |
| Paycheck Plan | `C9` | `=-INDEX(Paychecks!$J$8:$J$60,$M$1)` |
| Paycheck Plan | `E9` | `=IFERROR(INT(SMALL(Bills!$Z$8:$Z$37,3)),"")` |
| Paycheck Plan | `F9` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$Z$8:$Z$37,3),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `G9` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$Z$8:$Z$37,3),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `H9` | `=IFERROR(IF(YEAR(E9)<>Lists!$B$4,"",IF(INDEX(Bills!$J$8:$U$37,MATCH(SMALL(Bills!$Z$8:$Z$37,3),Bills!$Z$8:$Z$37,0),MONTH(E9))="✓","✓","")),"")` |
| Paycheck Plan | `C10` | `=-INDEX(Paychecks!$K$8:$K$60,$M$1)` |
| Paycheck Plan | `E10` | `=IFERROR(INT(SMALL(Bills!$Z$8:$Z$37,4)),"")` |
| Paycheck Plan | `F10` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$Z$8:$Z$37,4),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `G10` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$Z$8:$Z$37,4),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `H10` | `=IFERROR(IF(YEAR(E10)<>Lists!$B$4,"",IF(INDEX(Bills!$J$8:$U$37,MATCH(SMALL(Bills!$Z$8:$Z$37,4),Bills!$Z$8:$Z$37,0),MONTH(E10))="✓","✓","")),"")` |
| Paycheck Plan | `C11` | `=INDEX(Paychecks!$L$8:$L$60,$M$1)` |
| Paycheck Plan | `E11` | `=IFERROR(INT(SMALL(Bills!$Z$8:$Z$37,5)),"")` |
| Paycheck Plan | `F11` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$Z$8:$Z$37,5),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `G11` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$Z$8:$Z$37,5),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `H11` | `=IFERROR(IF(YEAR(E11)<>Lists!$B$4,"",IF(INDEX(Bills!$J$8:$U$37,MATCH(SMALL(Bills!$Z$8:$Z$37,5),Bills!$Z$8:$Z$37,0),MONTH(E11))="✓","✓","")),"")` |
| Paycheck Plan | `C12` | `=-INDEX(Paychecks!$M$8:$M$60,$M$1)` |
| Paycheck Plan | `E12` | `=IFERROR(INT(SMALL(Bills!$Z$8:$Z$37,6)),"")` |
| Paycheck Plan | `F12` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$Z$8:$Z$37,6),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `G12` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$Z$8:$Z$37,6),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `H12` | `=IFERROR(IF(YEAR(E12)<>Lists!$B$4,"",IF(INDEX(Bills!$J$8:$U$37,MATCH(SMALL(Bills!$Z$8:$Z$37,6),Bills!$Z$8:$Z$37,0),MONTH(E12))="✓","✓","")),"")` |
| Paycheck Plan | `C13` | `=INDEX(Paychecks!$N$8:$N$60,$M$1)` |
| Paycheck Plan | `E13` | `=IFERROR(INT(SMALL(Bills!$Z$8:$Z$37,7)),"")` |
| Paycheck Plan | `F13` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$Z$8:$Z$37,7),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `G13` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$Z$8:$Z$37,7),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `H13` | `=IFERROR(IF(YEAR(E13)<>Lists!$B$4,"",IF(INDEX(Bills!$J$8:$U$37,MATCH(SMALL(Bills!$Z$8:$Z$37,7),Bills!$Z$8:$Z$37,0),MONTH(E13))="✓","✓","")),"")` |
| Paycheck Plan | `B14` | `=IF(C13<0,"A little over. That is OK: the next paycheck can catch it.",IF($N$3<Lists!$B$3,"This one is done. 🌱","Spend it gently: "&Setup!$D$5&TEXT(C13/MAX(1,$N$3-MAX(Lists!$B$3,$N$2)+1),"#,##0")&" a day keeps you on track."))` |
| Paycheck Plan | `E14` | `=IFERROR(INT(SMALL(Bills!$Z$8:$Z$37,8)),"")` |
| Paycheck Plan | `F14` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$Z$8:$Z$37,8),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `G14` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$Z$8:$Z$37,8),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `H14` | `=IFERROR(IF(YEAR(E14)<>Lists!$B$4,"",IF(INDEX(Bills!$J$8:$U$37,MATCH(SMALL(Bills!$Z$8:$Z$37,8),Bills!$Z$8:$Z$37,0),MONTH(E14))="✓","✓","")),"")` |
| Paycheck Plan | `E15` | `=IFERROR(INT(SMALL(Bills!$Z$8:$Z$37,9)),"")` |
| Paycheck Plan | `F15` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$Z$8:$Z$37,9),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `G15` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$Z$8:$Z$37,9),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `H15` | `=IFERROR(IF(YEAR(E15)<>Lists!$B$4,"",IF(INDEX(Bills!$J$8:$U$37,MATCH(SMALL(Bills!$Z$8:$Z$37,9),Bills!$Z$8:$Z$37,0),MONTH(E15))="✓","✓","")),"")` |
| Paycheck Plan | `E16` | `=IFERROR(INT(SMALL(Bills!$Z$8:$Z$37,10)),"")` |
| Paycheck Plan | `F16` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$Z$8:$Z$37,10),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `G16` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$Z$8:$Z$37,10),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `H16` | `=IFERROR(IF(YEAR(E16)<>Lists!$B$4,"",IF(INDEX(Bills!$J$8:$U$37,MATCH(SMALL(Bills!$Z$8:$Z$37,10),Bills!$Z$8:$Z$37,0),MONTH(E16))="✓","✓","")),"")` |
| Paycheck Plan | `E17` | `=IFERROR(INT(SMALL(Bills!$Z$8:$Z$37,11)),"")` |
| Paycheck Plan | `F17` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$Z$8:$Z$37,11),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `G17` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$Z$8:$Z$37,11),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `H17` | `=IFERROR(IF(YEAR(E17)<>Lists!$B$4,"",IF(INDEX(Bills!$J$8:$U$37,MATCH(SMALL(Bills!$Z$8:$Z$37,11),Bills!$Z$8:$Z$37,0),MONTH(E17))="✓","✓","")),"")` |
| Paycheck Plan | `E18` | `=IFERROR(INT(SMALL(Bills!$Z$8:$Z$37,12)),"")` |
| Paycheck Plan | `F18` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$Z$8:$Z$37,12),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `G18` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$Z$8:$Z$37,12),Bills!$Z$8:$Z$37,0)),"")` |
| Paycheck Plan | `H18` | `=IFERROR(IF(YEAR(E18)<>Lists!$B$4,"",IF(INDEX(Bills!$J$8:$U$37,MATCH(SMALL(Bills!$Z$8:$Z$37,12),Bills!$Z$8:$Z$37,0),MONTH(E18))="✓","✓","")),"")` |
| Paycheck Plan | `E21` | `=IFERROR(INT(SMALL('Debt Payoff'!$O$11:$O$20,1)),"")` |
| Paycheck Plan | `F21` | `=IFERROR(INDEX('Debt Payoff'!$B$11:$B$20,MATCH(SMALL('Debt Payoff'!$O$11:$O$20,1),'Debt Payoff'!$O$11:$O$20,0)),"")` |
| Paycheck Plan | `G21` | `=IFERROR(INDEX('Debt Payoff'!$E$11:$E$20,MATCH(SMALL('Debt Payoff'!$O$11:$O$20,1),'Debt Payoff'!$O$11:$O$20,0)),"")` |
| Paycheck Plan | `E22` | `=IFERROR(INT(SMALL('Debt Payoff'!$O$11:$O$20,2)),"")` |
| Paycheck Plan | `F22` | `=IFERROR(INDEX('Debt Payoff'!$B$11:$B$20,MATCH(SMALL('Debt Payoff'!$O$11:$O$20,2),'Debt Payoff'!$O$11:$O$20,0)),"")` |
| Paycheck Plan | `G22` | `=IFERROR(INDEX('Debt Payoff'!$E$11:$E$20,MATCH(SMALL('Debt Payoff'!$O$11:$O$20,2),'Debt Payoff'!$O$11:$O$20,0)),"")` |
| Paycheck Plan | `E23` | `=IFERROR(INT(SMALL('Debt Payoff'!$O$11:$O$20,3)),"")` |
| Paycheck Plan | `F23` | `=IFERROR(INDEX('Debt Payoff'!$B$11:$B$20,MATCH(SMALL('Debt Payoff'!$O$11:$O$20,3),'Debt Payoff'!$O$11:$O$20,0)),"")` |
| Paycheck Plan | `G23` | `=IFERROR(INDEX('Debt Payoff'!$E$11:$E$20,MATCH(SMALL('Debt Payoff'!$O$11:$O$20,3),'Debt Payoff'!$O$11:$O$20,0)),"")` |
| Paycheck Plan | `E24` | `=IFERROR(INT(SMALL('Debt Payoff'!$O$11:$O$20,4)),"")` |
| Paycheck Plan | `F24` | `=IFERROR(INDEX('Debt Payoff'!$B$11:$B$20,MATCH(SMALL('Debt Payoff'!$O$11:$O$20,4),'Debt Payoff'!$O$11:$O$20,0)),"")` |
| Paycheck Plan | `G24` | `=IFERROR(INDEX('Debt Payoff'!$E$11:$E$20,MATCH(SMALL('Debt Payoff'!$O$11:$O$20,4),'Debt Payoff'!$O$11:$O$20,0)),"")` |
| Paycheck Plan | `E25` | `=IFERROR(INT(SMALL('Debt Payoff'!$O$11:$O$20,5)),"")` |
| Paycheck Plan | `F25` | `=IFERROR(INDEX('Debt Payoff'!$B$11:$B$20,MATCH(SMALL('Debt Payoff'!$O$11:$O$20,5),'Debt Payoff'!$O$11:$O$20,0)),"")` |
| Paycheck Plan | `G25` | `=IFERROR(INDEX('Debt Payoff'!$E$11:$E$20,MATCH(SMALL('Debt Payoff'!$O$11:$O$20,5),'Debt Payoff'!$O$11:$O$20,0)),"")` |
| Paycheck Plan | `E26` | `=IFERROR(INT(SMALL('Debt Payoff'!$O$11:$O$20,6)),"")` |
| Paycheck Plan | `F26` | `=IFERROR(INDEX('Debt Payoff'!$B$11:$B$20,MATCH(SMALL('Debt Payoff'!$O$11:$O$20,6),'Debt Payoff'!$O$11:$O$20,0)),"")` |
| Paycheck Plan | `G26` | `=IFERROR(INDEX('Debt Payoff'!$E$11:$E$20,MATCH(SMALL('Debt Payoff'!$O$11:$O$20,6),'Debt Payoff'!$O$11:$O$20,0)),"")` |
| Paycheck Plan | `E27` | `=IF(N('Debt Payoff'!$D$7)>0,"+ "&Setup!$D$5&TEXT('Debt Payoff'!$D$7,"#,##0")&" extra toward your debt plan","")` |
| Paycheck Plan | `B30` | `="Your monthly budgets, shared across "&COUNT(Paychecks!$C$8:$C$60)&" paychecks a year · budget "&Setup!$D$5&TEXT(SUM(C32:C43),"#,##0")&" · spent "&Setup!$D$5&TEXT(SUM(E32:E43),"#,##0")` |
| Paycheck Plan | `C31` | `="Budget ("&Setup!$D$5&")"` |
| Paycheck Plan | `B32` | `=IF(Setup!$C$35="","",Setup!$C$35)` |
| Paycheck Plan | `C32` | `=IF(B32="","",N(Setup!$E$35)*(12/MAX(1,COUNT(Paychecks!$C$8:$C$60))))` |
| Paycheck Plan | `E32` | `=IF(B32="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B32,'Money Log'!$B$8:$B$507,">="&$N$2,'Money Log'!$B$8:$B$507,"<="&$N$3))` |
| Paycheck Plan | `F32` | `=IF(B32="","",C32-E32)` |
| Paycheck Plan | `G32` | `=IF(OR(B32="",N(C32)=0),"",REPT("▮",MIN(10,ROUND(10*E32/C32,0)))&REPT("▯",MAX(0,10-ROUND(10*E32/C32,0))))` |
| Paychecks | `B4` | `="This year: "&COUNT(C8:C60)&" paychecks · "&Setup!$D$5&TEXT(SUM(F8:G60),"#,##0")&" coming in · "&SUM(R8:R60)&" finished in the green so far 🌱"` |
| Paychecks | `F7` | `="Paycheck ("&Setup!$D$5&")"` |
| Paychecks | `G7` | `="Other income ("&Setup!$D$5&")"` |
| Paychecks | `H7` | `="Carried in ("&Setup!$D$5&")"` |
| Paychecks | `I7` | `="Bills & subs ("&Setup!$D$5&")"` |
| Paychecks | `J7` | `="Debt payments ("&Setup!$D$5&")"` |
| Paychecks | `K7` | `="Savings jars ("&Setup!$D$5&")"` |
| Paychecks | `L7` | `="Ready to spend ("&Setup!$D$5&")"` |
| Paychecks | `M7` | `="Spent ("&Setup!$D$5&")"` |
| Paychecks | `N7` | `="Left ("&Setup!$D$5&")"` |
| Paychecks | `B8` | `=IF(C8="","",1)` |
| Paychecks | `C8` | `=IF(S8="","",IF(YEAR(S8)=Lists!$B$4,S8,""))` |
| Paychecks | `D8` | `=IF(C8="","",P8-1)` |
| Paychecks | `F8` | `=IF(C8="","",IF(ISNUMBER(E8),E8,Setup!$D$8))` |
| Paychecks | `G8` | `=IF(C8="","",SUM(T8:X8)+SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"Income",'Money Log'!$B$8:$B$507,">="&C8,'Money Log'!$B$8:$B$507,"<="&D8))` |
| Paychecks | `H8` | `=IF(C8="","",0)` |
| Paychecks | `I8` | `=IF(C8="","",SUMPRODUCT(Bills!$C$8:$C$37*(Bills!$D$8:$D$37>0)*((MOD(MONTH(C8)-Bills!$X$8:$X$37+12,Bills!$W$8:$W$37)=0)*(DATE(YEAR(C8),MONTH(C8),(Bills!$D$8:$D$37-(Bills!$D$8:$D$37>DAY(EOMONTH(C8,0)))*(Bills!$D$8:$D$37-DAY(EOMONTH(C8,0)))))>=C8)*(DATE(YEAR(C8),MONTH(C8),(Bills!$D$8:$D$37-(Bills!$D$8:$D$37>DAY(EOMONTH(C8,0)))*(Bills!$D$8:$D$37-DAY(EOMONTH(C8,0)))))<=D8)+(MONTH(D8)<>MONTH(C8))*(MOD(MONTH(D8)-Bills!$X$8:$X$37+12,Bills!$W$8:$W$37)=0)*(DATE(YEAR(D8),MONTH(D8),(Bills!$D$8:$D$37-(Bills!$D$8:$D$37>DAY(EOMONTH(D8,0)))*(Bills!$D$8:$D$37-DAY(EOMONTH(D8,0)))))>=C8)*(DATE(YEAR(D8),MONTH(D8),(Bills!$D$8:$D$37-(Bills!$D$8:$D$37>DAY(EOMONTH(D8,0)))*(Bills!$D$8:$D$37-DAY(EOMONTH(D8,0)))))<=D8 …` |
| Paychecks | `J8` | `=IF(C8="","",IF(C8>'Debt Payoff'!$D$25,0,SUMPRODUCT('Debt Payoff'!$E$11:$E$20*('Debt Payoff'!$F$11:$F$20>0)*('Debt Payoff'!$B$11:$B$20<>"")*('Debt Payoff'!$C$11:$C$20>0)*((DATE(YEAR(C8),MONTH(C8),('Debt Payoff'!$F$11:$F$20-('Debt Payoff'!$F$11:$F$20>DAY(EOMONTH(C8,0)))*('Debt Payoff'!$F$11:$F$20-DAY(EOMONTH(C8,0)))))>=C8)*(DATE(YEAR(C8),MONTH(C8),('Debt Payoff'!$F$11:$F$20-('Debt Payoff'!$F$11:$F$20>DAY(EOMONTH(C8,0)))*('Debt Payoff'!$F$11:$F$20-DAY(EOMONTH(C8,0)))))<=D8)+(MONTH(D8)<>MONTH(C8))*(DATE(YEAR(D8),MONTH(D8),('Debt Payoff'!$F$11:$F$20-('Debt Payoff'!$F$11:$F$20>DAY(EOMONTH(D8,0)))*('Debt Payoff'!$F$11:$F$20-DAY(EOMONTH(D8,0)))))>=C8)*(DATE(YEAR(D8),MONTH(D8),('Debt Payoff'!$F$11:$ …` |
| Paychecks | `K8` | `=IF(C8="","",'Savings Jars'!$E$21)` |
| Paychecks | `L8` | `=IF(C8="","",F8+G8+H8-I8-J8-K8)` |
| Paychecks | `M8` | `=IF(C8="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$B$8:$B$507,">="&C8,'Money Log'!$B$8:$B$507,"<="&D8))` |
| Paychecks | `N8` | `=IF(C8="","",L8-M8)` |
| Paychecks | `O8` | `=IF(C8="","",IF(Lists!$B$3<C8,IF(L8<0,"💗 Tight one: plan ahead","Coming up"),IF(N8>=0,IF(Lists!$B$3>D8,"🌱 Finished in the green","🌿 On track"),"💗 Over by "&Setup!$D$5&TEXT(-N8,"#,##0"))))` |
| Paychecks | `P8` | `=IFERROR(CHOOSE(Lists!$B$5,Setup!$D$7+7*((2)-1),Setup!$D$7+14*((2)-1),IF(MOD(((2)-1+IF(DAY(Setup!$D$7)>15,1,0)),2)=0,DATE(YEAR(Setup!$D$7),MONTH(Setup!$D$7)+INT(((2)-1+IF(DAY(Setup!$D$7)>15,1,0))/2),15),EOMONTH(DATE(YEAR(Setup!$D$7),MONTH(Setup!$D$7)+INT(((2)-1+IF(DAY(Setup!$D$7)>15,1,0))/2),1),0)),EDATE(Setup!$D$7,(2)-1)),"")` |
| Paychecks | `Q8` | `=IF(C8="",0,IF(AND(Lists!$B$3>=C8,Lists!$B$3<=D8),1,0))` |
| Paychecks | `R8` | `=IF(C8="",0,IF(AND(Lists!$B$3>D8,N8>=0),1,0))` |
| Paychecks | `S8` | `=IFERROR(CHOOSE(Lists!$B$5,Setup!$D$7+7*((1)-1),Setup!$D$7+14*((1)-1),IF(MOD(((1)-1+IF(DAY(Setup!$D$7)>15,1,0)),2)=0,DATE(YEAR(Setup!$D$7),MONTH(Setup!$D$7)+INT(((1)-1+IF(DAY(Setup!$D$7)>15,1,0))/2),15),EOMONTH(DATE(YEAR(Setup!$D$7),MONTH(Setup!$D$7)+INT(((1)-1+IF(DAY(Setup!$D$7)>15,1,0))/2),1),0)),EDATE(Setup!$D$7,(1)-1)),"")` |
| Paychecks | `T8` | `=IF(C8="",0,IF(OR(N(Setup!$D$14)=0,NOT(ISNUMBER(Setup!$F$14))),0,IF(IF(ISNUMBER(Setup!$G$14),MIN(D8,Setup!$G$14),D8)<MAX(C8,Setup!$F$14),0,CHOOSE(Setup!$I$14,IF(IF(ISNUMBER(Setup!$G$14),MIN(D8,Setup!$G$14),D8)<Setup!$F$14,0,INT((IF(ISNUMBER(Setup!$G$14),MIN(D8,Setup!$G$14),D8)-Setup!$F$14)/7)+1)-IF((MAX(C8,Setup!$F$14)-1)<Setup!$F$14,0,INT(((MAX(C8,Setup!$F$14)-1)-Setup!$F$14)/7)+1),IF(IF(ISNUMBER(Setup!$G$14),MIN(D8,Setup!$G$14),D8)<Setup!$F$14,0,INT((IF(ISNUMBER(Setup!$G$14),MIN(D8,Setup!$G$14),D8)-Setup!$F$14)/14)+1)-IF((MAX(C8,Setup!$F$14)-1)<Setup!$F$14,0,INT(((MAX(C8,Setup!$F$14)-1)-Setup!$F$14)/14)+1),(YEAR(IF(ISNUMBER(Setup!$G$14),MIN(D8,Setup!$G$14),D8))*12+MONTH(IF(ISNUMBER(Setup!$ …` |
| Paychecks | `U8` | `=IF(C8="",0,IF(OR(N(Setup!$D$15)=0,NOT(ISNUMBER(Setup!$F$15))),0,IF(IF(ISNUMBER(Setup!$G$15),MIN(D8,Setup!$G$15),D8)<MAX(C8,Setup!$F$15),0,CHOOSE(Setup!$I$15,IF(IF(ISNUMBER(Setup!$G$15),MIN(D8,Setup!$G$15),D8)<Setup!$F$15,0,INT((IF(ISNUMBER(Setup!$G$15),MIN(D8,Setup!$G$15),D8)-Setup!$F$15)/7)+1)-IF((MAX(C8,Setup!$F$15)-1)<Setup!$F$15,0,INT(((MAX(C8,Setup!$F$15)-1)-Setup!$F$15)/7)+1),IF(IF(ISNUMBER(Setup!$G$15),MIN(D8,Setup!$G$15),D8)<Setup!$F$15,0,INT((IF(ISNUMBER(Setup!$G$15),MIN(D8,Setup!$G$15),D8)-Setup!$F$15)/14)+1)-IF((MAX(C8,Setup!$F$15)-1)<Setup!$F$15,0,INT(((MAX(C8,Setup!$F$15)-1)-Setup!$F$15)/14)+1),(YEAR(IF(ISNUMBER(Setup!$G$15),MIN(D8,Setup!$G$15),D8))*12+MONTH(IF(ISNUMBER(Setup!$ …` |
| Paychecks | `V8` | `=IF(C8="",0,IF(OR(N(Setup!$D$16)=0,NOT(ISNUMBER(Setup!$F$16))),0,IF(IF(ISNUMBER(Setup!$G$16),MIN(D8,Setup!$G$16),D8)<MAX(C8,Setup!$F$16),0,CHOOSE(Setup!$I$16,IF(IF(ISNUMBER(Setup!$G$16),MIN(D8,Setup!$G$16),D8)<Setup!$F$16,0,INT((IF(ISNUMBER(Setup!$G$16),MIN(D8,Setup!$G$16),D8)-Setup!$F$16)/7)+1)-IF((MAX(C8,Setup!$F$16)-1)<Setup!$F$16,0,INT(((MAX(C8,Setup!$F$16)-1)-Setup!$F$16)/7)+1),IF(IF(ISNUMBER(Setup!$G$16),MIN(D8,Setup!$G$16),D8)<Setup!$F$16,0,INT((IF(ISNUMBER(Setup!$G$16),MIN(D8,Setup!$G$16),D8)-Setup!$F$16)/14)+1)-IF((MAX(C8,Setup!$F$16)-1)<Setup!$F$16,0,INT(((MAX(C8,Setup!$F$16)-1)-Setup!$F$16)/14)+1),(YEAR(IF(ISNUMBER(Setup!$G$16),MIN(D8,Setup!$G$16),D8))*12+MONTH(IF(ISNUMBER(Setup!$ …` |
| Paychecks | `W8` | `=IF(C8="",0,IF(OR(N(Setup!$D$17)=0,NOT(ISNUMBER(Setup!$F$17))),0,IF(IF(ISNUMBER(Setup!$G$17),MIN(D8,Setup!$G$17),D8)<MAX(C8,Setup!$F$17),0,CHOOSE(Setup!$I$17,IF(IF(ISNUMBER(Setup!$G$17),MIN(D8,Setup!$G$17),D8)<Setup!$F$17,0,INT((IF(ISNUMBER(Setup!$G$17),MIN(D8,Setup!$G$17),D8)-Setup!$F$17)/7)+1)-IF((MAX(C8,Setup!$F$17)-1)<Setup!$F$17,0,INT(((MAX(C8,Setup!$F$17)-1)-Setup!$F$17)/7)+1),IF(IF(ISNUMBER(Setup!$G$17),MIN(D8,Setup!$G$17),D8)<Setup!$F$17,0,INT((IF(ISNUMBER(Setup!$G$17),MIN(D8,Setup!$G$17),D8)-Setup!$F$17)/14)+1)-IF((MAX(C8,Setup!$F$17)-1)<Setup!$F$17,0,INT(((MAX(C8,Setup!$F$17)-1)-Setup!$F$17)/14)+1),(YEAR(IF(ISNUMBER(Setup!$G$17),MIN(D8,Setup!$G$17),D8))*12+MONTH(IF(ISNUMBER(Setup!$ …` |
| Paychecks | `X8` | `=IF(C8="",0,IF(OR(N(Setup!$D$18)=0,NOT(ISNUMBER(Setup!$F$18))),0,IF(IF(ISNUMBER(Setup!$G$18),MIN(D8,Setup!$G$18),D8)<MAX(C8,Setup!$F$18),0,CHOOSE(Setup!$I$18,IF(IF(ISNUMBER(Setup!$G$18),MIN(D8,Setup!$G$18),D8)<Setup!$F$18,0,INT((IF(ISNUMBER(Setup!$G$18),MIN(D8,Setup!$G$18),D8)-Setup!$F$18)/7)+1)-IF((MAX(C8,Setup!$F$18)-1)<Setup!$F$18,0,INT(((MAX(C8,Setup!$F$18)-1)-Setup!$F$18)/7)+1),IF(IF(ISNUMBER(Setup!$G$18),MIN(D8,Setup!$G$18),D8)<Setup!$F$18,0,INT((IF(ISNUMBER(Setup!$G$18),MIN(D8,Setup!$G$18),D8)-Setup!$F$18)/14)+1)-IF((MAX(C8,Setup!$F$18)-1)<Setup!$F$18,0,INT(((MAX(C8,Setup!$F$18)-1)-Setup!$F$18)/14)+1),(YEAR(IF(ISNUMBER(Setup!$G$18),MIN(D8,Setup!$G$18),D8))*12+MONTH(IF(ISNUMBER(Setup!$ …` |
| Bills | `B4` | `="About "&Setup!$D$5&TEXT(SUM(AC8:AC37),"#,##0")&" a month · "&COUNTA(B8:B37)&" bills · "&COUNTIF(G8:G37,"Subscriptions")&" subscriptions"` |
| Bills | `J4` | `=COUNTIF(J8:U37,"✓")&" ticked off this year ✓"` |
| Bills | `C7` | `="Amount ("&Setup!$D$5&")"` |
| Bills | `V8` | `=IF(OR(B8="",N(D8)=0),"",IF(AND((MOD(MONTH(Lists!$B$3)-X8+12,W8)=0),NOT(AND(YEAR(Lists!$B$3)=Lists!$B$4,INDEX($J8:$U8,MONTH(Lists!$B$3))="✓")),DATE(YEAR(Lists!$B$3),MONTH(Lists!$B$3),(D8-(D8>DAY(EOMONTH(Lists!$B$3,0)))*(D8-DAY(EOMONTH(Lists!$B$3,0)))))>=Lists!$B$3),DATE(YEAR(Lists!$B$3),MONTH(Lists!$B$3),(D8-(D8>DAY(EOMONTH(Lists!$B$3,0)))*(D8-DAY(EOMONTH(Lists!$B$3,0))))),DATE(YEAR(EDATE(DATE(YEAR(Lists!$B$3),MONTH(Lists!$B$3),1),(MOD(X8-MONTH(Lists!$B$3)-1+120,W8)+1))),MONTH(EDATE(DATE(YEAR(Lists!$B$3),MONTH(Lists!$B$3),1),(MOD(X8-MONTH(Lists!$B$3)-1+120,W8)+1))),(D8-(D8>DAY(EOMONTH(EDATE(DATE(YEAR(Lists!$B$3),MONTH(Lists!$B$3),1),(MOD(X8-MONTH(Lists!$B$3)-1+120,W8)+1)),0)))*(D8-DAY(EOMONT …` |
| Bills | `W8` | `=IF(B8="",1,IFERROR(INDEX(Lists!$K$2:$K$5,MATCH(E8,Lists!$J$2:$J$5,0)),1))` |
| Bills | `X8` | `=IF(OR(W8=1,F8=""),1,IFERROR(MATCH(F8,Lists!$F$2:$F$13,0),1))` |
| Bills | `Y8` | `=IF(OR(OR(B8="",N(D8)=0),NOT((MOD(Calendar!$J$3-X8+12,W8)=0))),"",(D8-(D8>DAY(EOMONTH(DATE(Lists!$B$4,Calendar!$J$3,1),0)))*(D8-DAY(EOMONTH(DATE(Lists!$B$4,Calendar!$J$3,1),0)))))` |
| Bills | `Z8` | `=IF(OR(B8="",N(D8)=0),"",IF(AND((MOD(MONTH('Paycheck Plan'!$N$2)-X8+12,W8)=0),DATE(YEAR('Paycheck Plan'!$N$2),MONTH('Paycheck Plan'!$N$2),(D8-(D8>DAY(EOMONTH('Paycheck Plan'!$N$2,0)))*(D8-DAY(EOMONTH('Paycheck Plan'!$N$2,0)))))>='Paycheck Plan'!$N$2,DATE(YEAR('Paycheck Plan'!$N$2),MONTH('Paycheck Plan'!$N$2),(D8-(D8>DAY(EOMONTH('Paycheck Plan'!$N$2,0)))*(D8-DAY(EOMONTH('Paycheck Plan'!$N$2,0)))))<='Paycheck Plan'!$N$3),DATE(YEAR('Paycheck Plan'!$N$2),MONTH('Paycheck Plan'!$N$2),(D8-(D8>DAY(EOMONTH('Paycheck Plan'!$N$2,0)))*(D8-DAY(EOMONTH('Paycheck Plan'!$N$2,0)))))+ROW()/10000,IF(AND(MONTH('Paycheck Plan'!$N$3)<>MONTH('Paycheck Plan'!$N$2),(MOD(MONTH('Paycheck Plan'!$N$3)-X8+12,W8)=0),DATE( …` |
| Bills | `AA8` | `=IF(OR(OR(B8="",N(D8)=0),NOT((MOD(Month!$D$3-X8+12,W8)=0))),"",IF(INDEX($J8:$U8,Month!$D$3)="✓","",(D8-(D8>DAY(EOMONTH(DATE(Lists!$B$4,Month!$D$3,1),0)))*(D8-DAY(EOMONTH(DATE(Lists!$B$4,Month!$D$3,1),0))))+ROW()/10000))` |
| Bills | `AB8` | `=IF(AND(B8<>"",G8="Subscriptions"),ROW(),"")` |
| Bills | `AC8` | `=IF(B8="",0,N(C8)/W8)` |
| Calendar | `E3` | `=INDEX(Lists!$F$2:$F$13,$J$3)&" · bills & debt "&Setup!$D$5&TEXT(SUMPRODUCT(Bills!$C$8:$C$37*(Bills!$Y$8:$Y$37<>""))+SUMPRODUCT('Debt Payoff'!$E$11:$E$20*('Debt Payoff'!$Q$11:$Q$20<>"")),"#,##0")&" · paydays: "&COUNTIFS(Paychecks!$C$8:$C$60,">="&DATE(Lists!$B$4,$J$3,1),Paychecks!$C$8:$C$60,"<="&EOMONTH(DATE(Lists!$B$4,$J$3,1),0))` |
| Calendar | `J3` | `=IF(C3="",IF(YEAR(Lists!$B$3)=Lists!$B$4,MONTH(Lists!$B$3),1),IFERROR(MATCH(C3,Lists!$F$2:$F$13,0),1))` |
| Calendar | `J4` | `=Lists!$B$3` |
| Calendar | `J5` | `=DATE(Lists!$B$4,$J$3,1)-WEEKDAY(DATE(Lists!$B$4,$J$3,1),1)+1` |
| Calendar | `B6` | `=IF(MONTH($K$6)=$J$3,DAY($K$6)&IF(COUNTIF(Paychecks!$C$8:$C$60,$K$6)>0,"   💰 payday",""),"")` |
| Calendar | `C6` | `=IF(MONTH($L$6)=$J$3,DAY($L$6)&IF(COUNTIF(Paychecks!$C$8:$C$60,$L$6)>0,"   💰 payday",""),"")` |
| Calendar | `D6` | `=IF(MONTH($M$6)=$J$3,DAY($M$6)&IF(COUNTIF(Paychecks!$C$8:$C$60,$M$6)>0,"   💰 payday",""),"")` |
| Calendar | `E6` | `=IF(MONTH($N$6)=$J$3,DAY($N$6)&IF(COUNTIF(Paychecks!$C$8:$C$60,$N$6)>0,"   💰 payday",""),"")` |
| Calendar | `F6` | `=IF(MONTH($O$6)=$J$3,DAY($O$6)&IF(COUNTIF(Paychecks!$C$8:$C$60,$O$6)>0,"   💰 payday",""),"")` |
| Calendar | `G6` | `=IF(MONTH($P$6)=$J$3,DAY($P$6)&IF(COUNTIF(Paychecks!$C$8:$C$60,$P$6)>0,"   💰 payday",""),"")` |
| Calendar | `H6` | `=IF(MONTH($Q$6)=$J$3,DAY($Q$6)&IF(COUNTIF(Paychecks!$C$8:$C$60,$Q$6)>0,"   💰 payday",""),"")` |
| Calendar | `K6` | `=$J$5+0` |
| Calendar | `L6` | `=$J$5+1` |
| Calendar | `M6` | `=$J$5+2` |
| Calendar | `N6` | `=$J$5+3` |
| Calendar | `O6` | `=$J$5+4` |
| Calendar | `P6` | `=$J$5+5` |
| Calendar | `Q6` | `=$J$5+6` |
| Calendar | `B7` | `=IF(OR(NOT(MONTH($K$6)=$J$3),COUNTIF(Bills!$Y$8:$Y$37,DAY($K$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($K$6))=0),"",IF(COUNTIF(Bills!$Y$8:$Y$37,DAY($K$6))>0,INDEX(Bills!$B$8:$B$37,MATCH(DAY($K$6),Bills!$Y$8:$Y$37,0)),INDEX('Debt Payoff'!$B$11:$B$20,MATCH(DAY($K$6),'Debt Payoff'!$Q$11:$Q$20,0)))&IF(COUNTIF(Bills!$Y$8:$Y$37,DAY($K$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($K$6))>1," +"&(COUNTIF(Bills!$Y$8:$Y$37,DAY($K$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($K$6))-1),""))` |
| Calendar | `C7` | `=IF(OR(NOT(MONTH($L$6)=$J$3),COUNTIF(Bills!$Y$8:$Y$37,DAY($L$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($L$6))=0),"",IF(COUNTIF(Bills!$Y$8:$Y$37,DAY($L$6))>0,INDEX(Bills!$B$8:$B$37,MATCH(DAY($L$6),Bills!$Y$8:$Y$37,0)),INDEX('Debt Payoff'!$B$11:$B$20,MATCH(DAY($L$6),'Debt Payoff'!$Q$11:$Q$20,0)))&IF(COUNTIF(Bills!$Y$8:$Y$37,DAY($L$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($L$6))>1," +"&(COUNTIF(Bills!$Y$8:$Y$37,DAY($L$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($L$6))-1),""))` |
| Calendar | `D7` | `=IF(OR(NOT(MONTH($M$6)=$J$3),COUNTIF(Bills!$Y$8:$Y$37,DAY($M$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($M$6))=0),"",IF(COUNTIF(Bills!$Y$8:$Y$37,DAY($M$6))>0,INDEX(Bills!$B$8:$B$37,MATCH(DAY($M$6),Bills!$Y$8:$Y$37,0)),INDEX('Debt Payoff'!$B$11:$B$20,MATCH(DAY($M$6),'Debt Payoff'!$Q$11:$Q$20,0)))&IF(COUNTIF(Bills!$Y$8:$Y$37,DAY($M$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($M$6))>1," +"&(COUNTIF(Bills!$Y$8:$Y$37,DAY($M$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($M$6))-1),""))` |
| Calendar | `E7` | `=IF(OR(NOT(MONTH($N$6)=$J$3),COUNTIF(Bills!$Y$8:$Y$37,DAY($N$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($N$6))=0),"",IF(COUNTIF(Bills!$Y$8:$Y$37,DAY($N$6))>0,INDEX(Bills!$B$8:$B$37,MATCH(DAY($N$6),Bills!$Y$8:$Y$37,0)),INDEX('Debt Payoff'!$B$11:$B$20,MATCH(DAY($N$6),'Debt Payoff'!$Q$11:$Q$20,0)))&IF(COUNTIF(Bills!$Y$8:$Y$37,DAY($N$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($N$6))>1," +"&(COUNTIF(Bills!$Y$8:$Y$37,DAY($N$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($N$6))-1),""))` |
| Calendar | `F7` | `=IF(OR(NOT(MONTH($O$6)=$J$3),COUNTIF(Bills!$Y$8:$Y$37,DAY($O$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($O$6))=0),"",IF(COUNTIF(Bills!$Y$8:$Y$37,DAY($O$6))>0,INDEX(Bills!$B$8:$B$37,MATCH(DAY($O$6),Bills!$Y$8:$Y$37,0)),INDEX('Debt Payoff'!$B$11:$B$20,MATCH(DAY($O$6),'Debt Payoff'!$Q$11:$Q$20,0)))&IF(COUNTIF(Bills!$Y$8:$Y$37,DAY($O$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($O$6))>1," +"&(COUNTIF(Bills!$Y$8:$Y$37,DAY($O$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($O$6))-1),""))` |
| Calendar | `G7` | `=IF(OR(NOT(MONTH($P$6)=$J$3),COUNTIF(Bills!$Y$8:$Y$37,DAY($P$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($P$6))=0),"",IF(COUNTIF(Bills!$Y$8:$Y$37,DAY($P$6))>0,INDEX(Bills!$B$8:$B$37,MATCH(DAY($P$6),Bills!$Y$8:$Y$37,0)),INDEX('Debt Payoff'!$B$11:$B$20,MATCH(DAY($P$6),'Debt Payoff'!$Q$11:$Q$20,0)))&IF(COUNTIF(Bills!$Y$8:$Y$37,DAY($P$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($P$6))>1," +"&(COUNTIF(Bills!$Y$8:$Y$37,DAY($P$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($P$6))-1),""))` |
| Calendar | `H7` | `=IF(OR(NOT(MONTH($Q$6)=$J$3),COUNTIF(Bills!$Y$8:$Y$37,DAY($Q$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($Q$6))=0),"",IF(COUNTIF(Bills!$Y$8:$Y$37,DAY($Q$6))>0,INDEX(Bills!$B$8:$B$37,MATCH(DAY($Q$6),Bills!$Y$8:$Y$37,0)),INDEX('Debt Payoff'!$B$11:$B$20,MATCH(DAY($Q$6),'Debt Payoff'!$Q$11:$Q$20,0)))&IF(COUNTIF(Bills!$Y$8:$Y$37,DAY($Q$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($Q$6))>1," +"&(COUNTIF(Bills!$Y$8:$Y$37,DAY($Q$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($Q$6))-1),""))` |
| Calendar | `B8` | `=IF(OR(NOT(MONTH($K$6)=$J$3),COUNTIF(Bills!$Y$8:$Y$37,DAY($K$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($K$6))=0),"",Setup!$D$5&TEXT(SUMIF(Bills!$Y$8:$Y$37,DAY($K$6),Bills!$C$8:$C$37)+SUMIF('Debt Payoff'!$Q$11:$Q$20,DAY($K$6),'Debt Payoff'!$E$11:$E$20),"#,##0"))` |
| Calendar | `C8` | `=IF(OR(NOT(MONTH($L$6)=$J$3),COUNTIF(Bills!$Y$8:$Y$37,DAY($L$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($L$6))=0),"",Setup!$D$5&TEXT(SUMIF(Bills!$Y$8:$Y$37,DAY($L$6),Bills!$C$8:$C$37)+SUMIF('Debt Payoff'!$Q$11:$Q$20,DAY($L$6),'Debt Payoff'!$E$11:$E$20),"#,##0"))` |
| Calendar | `D8` | `=IF(OR(NOT(MONTH($M$6)=$J$3),COUNTIF(Bills!$Y$8:$Y$37,DAY($M$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($M$6))=0),"",Setup!$D$5&TEXT(SUMIF(Bills!$Y$8:$Y$37,DAY($M$6),Bills!$C$8:$C$37)+SUMIF('Debt Payoff'!$Q$11:$Q$20,DAY($M$6),'Debt Payoff'!$E$11:$E$20),"#,##0"))` |
| Calendar | `E8` | `=IF(OR(NOT(MONTH($N$6)=$J$3),COUNTIF(Bills!$Y$8:$Y$37,DAY($N$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($N$6))=0),"",Setup!$D$5&TEXT(SUMIF(Bills!$Y$8:$Y$37,DAY($N$6),Bills!$C$8:$C$37)+SUMIF('Debt Payoff'!$Q$11:$Q$20,DAY($N$6),'Debt Payoff'!$E$11:$E$20),"#,##0"))` |
| Calendar | `F8` | `=IF(OR(NOT(MONTH($O$6)=$J$3),COUNTIF(Bills!$Y$8:$Y$37,DAY($O$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($O$6))=0),"",Setup!$D$5&TEXT(SUMIF(Bills!$Y$8:$Y$37,DAY($O$6),Bills!$C$8:$C$37)+SUMIF('Debt Payoff'!$Q$11:$Q$20,DAY($O$6),'Debt Payoff'!$E$11:$E$20),"#,##0"))` |
| Calendar | `G8` | `=IF(OR(NOT(MONTH($P$6)=$J$3),COUNTIF(Bills!$Y$8:$Y$37,DAY($P$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($P$6))=0),"",Setup!$D$5&TEXT(SUMIF(Bills!$Y$8:$Y$37,DAY($P$6),Bills!$C$8:$C$37)+SUMIF('Debt Payoff'!$Q$11:$Q$20,DAY($P$6),'Debt Payoff'!$E$11:$E$20),"#,##0"))` |
| Calendar | `H8` | `=IF(OR(NOT(MONTH($Q$6)=$J$3),COUNTIF(Bills!$Y$8:$Y$37,DAY($Q$6))+COUNTIF('Debt Payoff'!$Q$11:$Q$20,DAY($Q$6))=0),"",Setup!$D$5&TEXT(SUMIF(Bills!$Y$8:$Y$37,DAY($Q$6),Bills!$C$8:$C$37)+SUMIF('Debt Payoff'!$Q$11:$Q$20,DAY($Q$6),'Debt Payoff'!$E$11:$E$20),"#,##0"))` |
| Daily | `B4` | `=IF(COUNT(I8:I373)=0,"","Lowest point before payday: "&IF((MIN(I8:I373))<0,"-","")&Setup!$D$5&TEXT(ABS(MIN(I8:I373)),"#,##0")&" on "&TEXT(INDEX(B8:B373,MATCH(MIN(I8:I373),I8:I373,0)),"ddd, mmm d"))` |
| Daily | `B5` | `="Lowest in the next 12 months: "&IF((MIN(G8:G373))<0,"-","")&Setup!$D$5&TEXT(ABS(MIN(G8:G373)),"#,##0")&" on "&TEXT(INDEX(B8:B373,MATCH(MIN(G8:G373),G8:G373,0)),"mmm d")&" · future days use "&Setup!$D$5&TEXT((Setup!$E$47*12/365),"#,##0.00")&" a day"` |
| Daily | `C7` | `="Money in ("&Setup!$D$5&")"` |
| Daily | `D7` | `="Bills & debt ("&Setup!$D$5&")"` |
| Daily | `E7` | `="Jars & extra debt ("&Setup!$D$5&")"` |
| Daily | `F7` | `="Spent (or planned) ("&Setup!$D$5&")"` |
| Daily | `G7` | `="Balance ("&Setup!$D$5&")"` |
| Daily | `B8` | `=Setup!$D$21` |
| Daily | `C8` | `=SUMIF(Paychecks!$C$8:$C$60,B8,Paychecks!$F$8:$F$60)+IF(OR(N(Setup!$D$14)=0,NOT(ISNUMBER(Setup!$F$14)),B8<Setup!$F$14,AND(ISNUMBER(Setup!$G$14),B8>Setup!$G$14)),0,CHOOSE(Setup!$I$14,MOD(B8-Setup!$F$14,7)=0,MOD(B8-Setup!$F$14,14)=0,OR(DAY(B8)=15,B8=EOMONTH(B8,0)),B8=EDATE(Setup!$F$14,(YEAR(B8)-YEAR(Setup!$F$14))*12+MONTH(B8)-MONTH(Setup!$F$14)),B8=Setup!$F$14)*Setup!$D$14)+IF(OR(N(Setup!$D$15)=0,NOT(ISNUMBER(Setup!$F$15)),B8<Setup!$F$15,AND(ISNUMBER(Setup!$G$15),B8>Setup!$G$15)),0,CHOOSE(Setup!$I$15,MOD(B8-Setup!$F$15,7)=0,MOD(B8-Setup!$F$15,14)=0,OR(DAY(B8)=15,B8=EOMONTH(B8,0)),B8=EDATE(Setup!$F$15,(YEAR(B8)-YEAR(Setup!$F$15))*12+MONTH(B8)-MONTH(Setup!$F$15)),B8=Setup!$F$15)*Setup!$D$15)+IF( …` |
| Daily | `D8` | `=SUMPRODUCT(Bills!$C$8:$C$37*(Bills!$D$8:$D$37>0)*(MOD(MONTH(B8)-Bills!$X$8:$X$37+12,Bills!$W$8:$W$37)=0)*(DATE(YEAR(B8),MONTH(B8),(Bills!$D$8:$D$37-(Bills!$D$8:$D$37>DAY(EOMONTH(B8,0)))*(Bills!$D$8:$D$37-DAY(EOMONTH(B8,0)))))=B8))+IF(B8>'Debt Payoff'!$D$25,0,SUMPRODUCT('Debt Payoff'!$E$11:$E$20*('Debt Payoff'!$B$11:$B$20<>"")*('Debt Payoff'!$C$11:$C$20>0)*('Debt Payoff'!$F$11:$F$20>0)*(DATE(YEAR(B8),MONTH(B8),('Debt Payoff'!$F$11:$F$20-('Debt Payoff'!$F$11:$F$20>DAY(EOMONTH(B8,0)))*('Debt Payoff'!$F$11:$F$20-DAY(EOMONTH(B8,0)))))=B8)))` |
| Daily | `E8` | `=IF(COUNTIF(Paychecks!$C$8:$C$60,B8)=0,0,'Savings Jars'!$E$21+IF(B8>'Debt Payoff'!$D$25,0,N('Debt Payoff'!$D$7)))` |
| Daily | `F8` | `=IF(B8>Lists!$B$3,(Setup!$E$47*12/365),K8)` |
| Daily | `G8` | `=N(Setup!$D$22)+C8-D8-E8-F8` |
| Daily | `H8` | `=IF(COUNTIF(Paychecks!$C$8:$C$60,B8)>0,"💰 payday",IF(D8>0,"🧾 bill",IF(AND(B8<=Lists!$B$3,K8=0),"🌱 no-spend day","")))` |
| Daily | `I8` | `=IF(AND(B8>=Lists!$B$3,B8<=Today!$H$3),G8,"")` |
| Daily | `J8` | `=IF(AND(B8<=Lists!$B$3,MONTH(B8)=MONTH(Lists!$B$3),YEAR(B8)=YEAR(Lists!$B$3),K8=0),1,0)` |
| Daily | `K8` | `=SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$B$8:$B$507,">="&B8,'Money Log'!$B$8:$B$507,"<="&B8)` |
| Daily | `L8` | `=IF(B8=Lists!$B$3,1,0)` |
| Month | `D3` | `=IF(C3="",IF(YEAR(Lists!$B$3)=Lists!$B$4,MONTH(Lists!$B$3),1),IFERROR(MATCH(C3,Lists!$F$2:$F$13,0),1))` |
| Month | `E3` | `=INDEX(Lists!$F$2:$F$13,$D$3)&" "&Lists!$B$4` |
| Month | `C5` | `=INDEX(Year!$C$7:$C$18,$D$3)` |
| Month | `C6` | `=INDEX(Year!$D$7:$D$18,$D$3)` |
| Month | `E6` | `=INDEX(Year!$W$7:$W$18,$D$3)&" of "&INDEX(Year!$V$7:$V$18,$D$3)&" ticked ✓"` |
| Month | `C7` | `=INDEX(Year!$E$7:$E$18,$D$3)` |
| Month | `E7` | `=IF(INDEX(Year!$V$7:$V$18,$D$3)=0,"",REPT("●",ROUND(10*INDEX(Year!$W$7:$W$18,$D$3)/INDEX(Year!$V$7:$V$18,$D$3),0))&REPT("○",10-ROUND(10*INDEX(Year!$W$7:$W$18,$D$3)/INDEX(Year!$V$7:$V$18,$D$3),0)))` |
| Month | `H7` | `=IFERROR(INT(SMALL(Bills!$AA$8:$AA$37,1)),"")` |
| Month | `I7` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$AA$8:$AA$37,1),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `J7` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$AA$8:$AA$37,1),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `C8` | `=INDEX(Year!$F$7:$F$18,$D$3)` |
| Month | `H8` | `=IFERROR(INT(SMALL(Bills!$AA$8:$AA$37,2)),"")` |
| Month | `I8` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$AA$8:$AA$37,2),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `J8` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$AA$8:$AA$37,2),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `C9` | `=INDEX(Year!$S$7:$S$18,$D$3)` |
| Month | `E9` | `=Setup!$D$5&TEXT(INDEX(Year!$X$7:$X$18,$D$3),"#,##0.00")` |
| Month | `H9` | `=IFERROR(INT(SMALL(Bills!$AA$8:$AA$37,3)),"")` |
| Month | `I9` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$AA$8:$AA$37,3),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `J9` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$AA$8:$AA$37,3),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `C10` | `=INDEX(Year!$C$7:$C$18,$D$3)-INDEX(Year!$D$7:$D$18,$D$3)-INDEX(Year!$E$7:$E$18,$D$3)-INDEX(Year!$F$7:$F$18,$D$3)-INDEX(Year!$S$7:$S$18,$D$3)` |
| Month | `H10` | `=IFERROR(INT(SMALL(Bills!$AA$8:$AA$37,4)),"")` |
| Month | `I10` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$AA$8:$AA$37,4),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `J10` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$AA$8:$AA$37,4),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `H11` | `=IFERROR(INT(SMALL(Bills!$AA$8:$AA$37,5)),"")` |
| Month | `I11` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$AA$8:$AA$37,5),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `J11` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$AA$8:$AA$37,5),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `H12` | `=IFERROR(INT(SMALL(Bills!$AA$8:$AA$37,6)),"")` |
| Month | `I12` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$AA$8:$AA$37,6),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `J12` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$AA$8:$AA$37,6),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `H13` | `=IFERROR(INT(SMALL(Bills!$AA$8:$AA$37,7)),"")` |
| Month | `I13` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$AA$8:$AA$37,7),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `J13` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$AA$8:$AA$37,7),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `H14` | `=IFERROR(INT(SMALL(Bills!$AA$8:$AA$37,8)),"")` |
| Month | `I14` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$AA$8:$AA$37,8),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `J14` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$AA$8:$AA$37,8),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `H15` | `=IFERROR(INT(SMALL(Bills!$AA$8:$AA$37,9)),"")` |
| Month | `I15` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$AA$8:$AA$37,9),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `J15` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$AA$8:$AA$37,9),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `H16` | `=IFERROR(INT(SMALL(Bills!$AA$8:$AA$37,10)),"")` |
| Month | `I16` | `=IFERROR(INDEX(Bills!$B$8:$B$37,MATCH(SMALL(Bills!$AA$8:$AA$37,10),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `J16` | `=IFERROR(INDEX(Bills!$C$8:$C$37,MATCH(SMALL(Bills!$AA$8:$AA$37,10),Bills!$AA$8:$AA$37,0)),"")` |
| Month | `H17` | `=IF(COUNT(Bills!$AA$8:$AA$37)>10,"+ "&(COUNT(Bills!$AA$8:$AA$37)-10)&" more on the Bills tab",IF(COUNT(Bills!$AA$8:$AA$37)=0,"All paid 🌱",""))` |
| Month | `C20` | `="Budget ("&Setup!$D$5&")"` |
| Month | `D20` | `="Spent ("&Setup!$D$5&")"` |
| Month | `E20` | `="Left ("&Setup!$D$5&")"` |
| Month | `B21` | `=IF(Setup!$C$35="","",Setup!$C$35)` |
| Month | `C21` | `=IF(B21="","",N(Setup!$E$35))` |
| Month | `D21` | `=IF(B21="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B21,'Money Log'!$B$8:$B$507,">="&DATE(Lists!$B$4,$D$3,1),'Money Log'!$B$8:$B$507,"<="&EOMONTH(DATE(Lists!$B$4,$D$3,1),0)))` |
| Month | `E21` | `=IF(B21="","",C21-D21)` |
| Month | `F21` | `=IF(OR(B21="",N(C21)=0),"",REPT("▮",MIN(10,ROUND(10*D21/C21,0)))&REPT("▯",MAX(0,10-ROUND(10*D21/C21,0))))` |
| Month | `B22` | `=IF(Setup!$C$36="","",Setup!$C$36)` |
| Month | `C22` | `=IF(B22="","",N(Setup!$E$36))` |
| Month | `D22` | `=IF(B22="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B22,'Money Log'!$B$8:$B$507,">="&DATE(Lists!$B$4,$D$3,1),'Money Log'!$B$8:$B$507,"<="&EOMONTH(DATE(Lists!$B$4,$D$3,1),0)))` |
| Month | `E22` | `=IF(B22="","",C22-D22)` |
| Month | `F22` | `=IF(OR(B22="",N(C22)=0),"",REPT("▮",MIN(10,ROUND(10*D22/C22,0)))&REPT("▯",MAX(0,10-ROUND(10*D22/C22,0))))` |
| Month | `B23` | `=IF(Setup!$C$37="","",Setup!$C$37)` |
| Month | `C23` | `=IF(B23="","",N(Setup!$E$37))` |
| Month | `D23` | `=IF(B23="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B23,'Money Log'!$B$8:$B$507,">="&DATE(Lists!$B$4,$D$3,1),'Money Log'!$B$8:$B$507,"<="&EOMONTH(DATE(Lists!$B$4,$D$3,1),0)))` |
| Month | `E23` | `=IF(B23="","",C23-D23)` |
| Month | `F23` | `=IF(OR(B23="",N(C23)=0),"",REPT("▮",MIN(10,ROUND(10*D23/C23,0)))&REPT("▯",MAX(0,10-ROUND(10*D23/C23,0))))` |
| Month | `B24` | `=IF(Setup!$C$38="","",Setup!$C$38)` |
| Month | `C24` | `=IF(B24="","",N(Setup!$E$38))` |
| Month | `D24` | `=IF(B24="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B24,'Money Log'!$B$8:$B$507,">="&DATE(Lists!$B$4,$D$3,1),'Money Log'!$B$8:$B$507,"<="&EOMONTH(DATE(Lists!$B$4,$D$3,1),0)))` |
| Month | `E24` | `=IF(B24="","",C24-D24)` |
| Month | `F24` | `=IF(OR(B24="",N(C24)=0),"",REPT("▮",MIN(10,ROUND(10*D24/C24,0)))&REPT("▯",MAX(0,10-ROUND(10*D24/C24,0))))` |
| Month | `B25` | `=IF(Setup!$C$39="","",Setup!$C$39)` |
| Month | `C25` | `=IF(B25="","",N(Setup!$E$39))` |
| Month | `D25` | `=IF(B25="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B25,'Money Log'!$B$8:$B$507,">="&DATE(Lists!$B$4,$D$3,1),'Money Log'!$B$8:$B$507,"<="&EOMONTH(DATE(Lists!$B$4,$D$3,1),0)))` |
| Month | `E25` | `=IF(B25="","",C25-D25)` |
| Month | `F25` | `=IF(OR(B25="",N(C25)=0),"",REPT("▮",MIN(10,ROUND(10*D25/C25,0)))&REPT("▯",MAX(0,10-ROUND(10*D25/C25,0))))` |
| Month | `B26` | `=IF(Setup!$C$40="","",Setup!$C$40)` |
| Month | `C26` | `=IF(B26="","",N(Setup!$E$40))` |
| Month | `D26` | `=IF(B26="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B26,'Money Log'!$B$8:$B$507,">="&DATE(Lists!$B$4,$D$3,1),'Money Log'!$B$8:$B$507,"<="&EOMONTH(DATE(Lists!$B$4,$D$3,1),0)))` |
| Month | `E26` | `=IF(B26="","",C26-D26)` |
| Month | `F26` | `=IF(OR(B26="",N(C26)=0),"",REPT("▮",MIN(10,ROUND(10*D26/C26,0)))&REPT("▯",MAX(0,10-ROUND(10*D26/C26,0))))` |
| Month | `B27` | `=IF(Setup!$C$41="","",Setup!$C$41)` |
| Month | `C27` | `=IF(B27="","",N(Setup!$E$41))` |
| Month | `D27` | `=IF(B27="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B27,'Money Log'!$B$8:$B$507,">="&DATE(Lists!$B$4,$D$3,1),'Money Log'!$B$8:$B$507,"<="&EOMONTH(DATE(Lists!$B$4,$D$3,1),0)))` |
| Month | `E27` | `=IF(B27="","",C27-D27)` |
| Month | `F27` | `=IF(OR(B27="",N(C27)=0),"",REPT("▮",MIN(10,ROUND(10*D27/C27,0)))&REPT("▯",MAX(0,10-ROUND(10*D27/C27,0))))` |
| Month | `B28` | `=IF(Setup!$C$42="","",Setup!$C$42)` |
| Month | `C28` | `=IF(B28="","",N(Setup!$E$42))` |
| Month | `D28` | `=IF(B28="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B28,'Money Log'!$B$8:$B$507,">="&DATE(Lists!$B$4,$D$3,1),'Money Log'!$B$8:$B$507,"<="&EOMONTH(DATE(Lists!$B$4,$D$3,1),0)))` |
| Month | `E28` | `=IF(B28="","",C28-D28)` |
| Month | `F28` | `=IF(OR(B28="",N(C28)=0),"",REPT("▮",MIN(10,ROUND(10*D28/C28,0)))&REPT("▯",MAX(0,10-ROUND(10*D28/C28,0))))` |
| Month | `B29` | `=IF(Setup!$C$43="","",Setup!$C$43)` |
| Month | `C29` | `=IF(B29="","",N(Setup!$E$43))` |
| Month | `D29` | `=IF(B29="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B29,'Money Log'!$B$8:$B$507,">="&DATE(Lists!$B$4,$D$3,1),'Money Log'!$B$8:$B$507,"<="&EOMONTH(DATE(Lists!$B$4,$D$3,1),0)))` |
| Month | `E29` | `=IF(B29="","",C29-D29)` |
| Month | `F29` | `=IF(OR(B29="",N(C29)=0),"",REPT("▮",MIN(10,ROUND(10*D29/C29,0)))&REPT("▯",MAX(0,10-ROUND(10*D29/C29,0))))` |
| Month | `B30` | `=IF(Setup!$C$44="","",Setup!$C$44)` |
| Month | `C30` | `=IF(B30="","",N(Setup!$E$44))` |
| Month | `D30` | `=IF(B30="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B30,'Money Log'!$B$8:$B$507,">="&DATE(Lists!$B$4,$D$3,1),'Money Log'!$B$8:$B$507,"<="&EOMONTH(DATE(Lists!$B$4,$D$3,1),0)))` |
| Month | `E30` | `=IF(B30="","",C30-D30)` |
| Month | `F30` | `=IF(OR(B30="",N(C30)=0),"",REPT("▮",MIN(10,ROUND(10*D30/C30,0)))&REPT("▯",MAX(0,10-ROUND(10*D30/C30,0))))` |
| Month | `B31` | `=IF(Setup!$C$45="","",Setup!$C$45)` |
| Month | `C31` | `=IF(B31="","",N(Setup!$E$45))` |
| Month | `D31` | `=IF(B31="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B31,'Money Log'!$B$8:$B$507,">="&DATE(Lists!$B$4,$D$3,1),'Money Log'!$B$8:$B$507,"<="&EOMONTH(DATE(Lists!$B$4,$D$3,1),0)))` |
| Month | `E31` | `=IF(B31="","",C31-D31)` |
| Month | `F31` | `=IF(OR(B31="",N(C31)=0),"",REPT("▮",MIN(10,ROUND(10*D31/C31,0)))&REPT("▯",MAX(0,10-ROUND(10*D31/C31,0))))` |
| Month | `B32` | `=IF(Setup!$C$46="","",Setup!$C$46)` |
| Month | `C32` | `=IF(B32="","",N(Setup!$E$46))` |
| Month | `D32` | `=IF(B32="","",SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,B32,'Money Log'!$B$8:$B$507,">="&DATE(Lists!$B$4,$D$3,1),'Money Log'!$B$8:$B$507,"<="&EOMONTH(DATE(Lists!$B$4,$D$3,1),0)))` |
| Month | `E32` | `=IF(B32="","",C32-D32)` |
| Month | `F32` | `=IF(OR(B32="",N(C32)=0),"",REPT("▮",MIN(10,ROUND(10*D32/C32,0)))&REPT("▯",MAX(0,10-ROUND(10*D32/C32,0))))` |
| Month | `C33` | `=SUM(C21:C32)` |
| Month | `D33` | `=SUM(D21:D32)` |
| Month | `E33` | `=SUM(E21:E32)` |
| 50-30-20 | `L4` | `=IF(C4="",IF(YEAR(Lists!$B$3)=Lists!$B$4,MONTH(Lists!$B$3),1),IFERROR(MATCH(C4,Lists!$F$2:$F$14,0),1))` |
| 50-30-20 | `I5` | `=IFERROR(INDEX($M$6:$M$49,MATCH(LARGE($O$6:$O$49,1),$O$6:$O$49,0)),"")` |
| 50-30-20 | `J5` | `=IFERROR(INDEX($N$6:$N$49,MATCH(LARGE($O$6:$O$49,1),$O$6:$O$49,0)),"")` |
| 50-30-20 | `D6` | `="Target ("&Setup!$D$5&")"` |
| 50-30-20 | `E6` | `="Actual ("&Setup!$D$5&")"` |
| 50-30-20 | `I6` | `=IFERROR(INDEX($M$6:$M$49,MATCH(LARGE($O$6:$O$49,2),$O$6:$O$49,0)),"")` |
| 50-30-20 | `J6` | `=IFERROR(INDEX($N$6:$N$49,MATCH(LARGE($O$6:$O$49,2),$O$6:$O$49,0)),"")` |
| 50-30-20 | `M6` | `=IF(Bills!$B$8="","",Bills!$B$8)` |
| 50-30-20 | `N6` | `=IF(Bills!$B$8="",0,IF($L$4=13,N(Bills!$C$8)*12/Bills!$W$8,IF(MOD($L$4-Bills!$X$8+12,Bills!$W$8)=0,N(Bills!$C$8),0)))` |
| 50-30-20 | `O6` | `=IF(N(N6)<=0,"",N6+ROW()/1000000)` |
| 50-30-20 | `E7` | `=INDEX(Year!$C$7:$C$19,$L$4)` |
| 50-30-20 | `I7` | `=IFERROR(INDEX($M$6:$M$49,MATCH(LARGE($O$6:$O$49,3),$O$6:$O$49,0)),"")` |
| 50-30-20 | `J7` | `=IFERROR(INDEX($N$6:$N$49,MATCH(LARGE($O$6:$O$49,3),$O$6:$O$49,0)),"")` |
| 50-30-20 | `M7` | `=IF(Bills!$B$9="","",Bills!$B$9)` |
| 50-30-20 | `N7` | `=IF(Bills!$B$9="",0,IF($L$4=13,N(Bills!$C$9)*12/Bills!$W$9,IF(MOD($L$4-Bills!$X$9+12,Bills!$W$9)=0,N(Bills!$C$9),0)))` |
| 50-30-20 | `O7` | `=IF(N(N7)<=0,"",N7+ROW()/1000000)` |
| 50-30-20 | `D8` | `=$E$7*C8` |
| 50-30-20 | `E8` | `=INDEX(Year!$O$7:$O$19,$L$4)+INDEX(Year!$T$7:$T$19,$L$4)` |
| 50-30-20 | `F8` | `=IF($E$7=0,"",E8/$E$7)` |
| 50-30-20 | `G8` | `=IF($E$7=0,"",IF(E8<=D8,"🌿 Right where you want it","A little over target"))` |
| 50-30-20 | `I8` | `=IFERROR(INDEX($M$6:$M$49,MATCH(LARGE($O$6:$O$49,4),$O$6:$O$49,0)),"")` |
| 50-30-20 | `J8` | `=IFERROR(INDEX($N$6:$N$49,MATCH(LARGE($O$6:$O$49,4),$O$6:$O$49,0)),"")` |
| 50-30-20 | `M8` | `=IF(Bills!$B$10="","",Bills!$B$10)` |
| 50-30-20 | `N8` | `=IF(Bills!$B$10="",0,IF($L$4=13,N(Bills!$C$10)*12/Bills!$W$10,IF(MOD($L$4-Bills!$X$10+12,Bills!$W$10)=0,N(Bills!$C$10),0)))` |
| 50-30-20 | `O8` | `=IF(N(N8)<=0,"",N8+ROW()/1000000)` |
| 50-30-20 | `D9` | `=$E$7*C9` |
| 50-30-20 | `E9` | `=INDEX(Year!$Y$7:$Y$19,$L$4)+INDEX(Year!$Z$7:$Z$19,$L$4)` |
| 50-30-20 | `F9` | `=IF($E$7=0,"",E9/$E$7)` |
| 50-30-20 | `G9` | `=IF($E$7=0,"",IF(E9<=D9,"🌿 Right where you want it","A little over target"))` |
| 50-30-20 | `I9` | `=IFERROR(INDEX($M$6:$M$49,MATCH(LARGE($O$6:$O$49,5),$O$6:$O$49,0)),"")` |
| 50-30-20 | `J9` | `=IFERROR(INDEX($N$6:$N$49,MATCH(LARGE($O$6:$O$49,5),$O$6:$O$49,0)),"")` |
| 50-30-20 | `M9` | `=IF(Bills!$B$11="","",Bills!$B$11)` |
| 50-30-20 | `N9` | `=IF(Bills!$B$11="",0,IF($L$4=13,N(Bills!$C$11)*12/Bills!$W$11,IF(MOD($L$4-Bills!$X$11+12,Bills!$W$11)=0,N(Bills!$C$11),0)))` |
| 50-30-20 | `O9` | `=IF(N(N9)<=0,"",N9+ROW()/1000000)` |
| 50-30-20 | `D10` | `=$E$7*C10` |
| 50-30-20 | `E10` | `=INDEX(Year!$Q$7:$Q$19,$L$4)+INDEX(Year!$R$7:$R$19,$L$4)` |
| 50-30-20 | `F10` | `=IF($E$7=0,"",E10/$E$7)` |
| 50-30-20 | `G10` | `=IF($E$7=0,"",IF(E10>=D10,"🌿 Right where you want it","A little under target"))` |
| 50-30-20 | `I10` | `=IFERROR(INDEX($M$6:$M$49,MATCH(LARGE($O$6:$O$49,6),$O$6:$O$49,0)),"")` |
| 50-30-20 | `J10` | `=IFERROR(INDEX($N$6:$N$49,MATCH(LARGE($O$6:$O$49,6),$O$6:$O$49,0)),"")` |
| 50-30-20 | `M10` | `=IF(Bills!$B$12="","",Bills!$B$12)` |
| 50-30-20 | `N10` | `=IF(Bills!$B$12="",0,IF($L$4=13,N(Bills!$C$12)*12/Bills!$W$12,IF(MOD($L$4-Bills!$X$12+12,Bills!$W$12)=0,N(Bills!$C$12),0)))` |
| 50-30-20 | `O10` | `=IF(N(N10)<=0,"",N10+ROW()/1000000)` |
| 50-30-20 | `C11` | `=IF(ROUND(SUM(C8:C10),4)<>1,"targets add to "&TEXT(SUM(C8:C10),"0%"),"")` |
| 50-30-20 | `E11` | `=E7-SUM(E8:E10)` |
| 50-30-20 | `F11` | `=IF($E$7=0,"",E11/$E$7)` |
| 50-30-20 | `I11` | `=IFERROR(INDEX($M$6:$M$49,MATCH(LARGE($O$6:$O$49,7),$O$6:$O$49,0)),"")` |
| 50-30-20 | `J11` | `=IFERROR(INDEX($N$6:$N$49,MATCH(LARGE($O$6:$O$49,7),$O$6:$O$49,0)),"")` |
| 50-30-20 | `M11` | `=IF(Bills!$B$13="","",Bills!$B$13)` |
| 50-30-20 | `N11` | `=IF(Bills!$B$13="",0,IF($L$4=13,N(Bills!$C$13)*12/Bills!$W$13,IF(MOD($L$4-Bills!$X$13+12,Bills!$W$13)=0,N(Bills!$C$13),0)))` |
| 50-30-20 | `O11` | `=IF(N(N11)<=0,"",N11+ROW()/1000000)` |
| 50-30-20 | `I12` | `=IFERROR(INDEX($M$6:$M$49,MATCH(LARGE($O$6:$O$49,8),$O$6:$O$49,0)),"")` |
| 50-30-20 | `J12` | `=IFERROR(INDEX($N$6:$N$49,MATCH(LARGE($O$6:$O$49,8),$O$6:$O$49,0)),"")` |
| 50-30-20 | `M12` | `=IF(Bills!$B$14="","",Bills!$B$14)` |
| 50-30-20 | `N12` | `=IF(Bills!$B$14="",0,IF($L$4=13,N(Bills!$C$14)*12/Bills!$W$14,IF(MOD($L$4-Bills!$X$14+12,Bills!$W$14)=0,N(Bills!$C$14),0)))` |
| 50-30-20 | `O12` | `=IF(N(N12)<=0,"",N12+ROW()/1000000)` |
| 50-30-20 | `I13` | `=IFERROR(INDEX($M$6:$M$49,MATCH(LARGE($O$6:$O$49,9),$O$6:$O$49,0)),"")` |
| 50-30-20 | `J13` | `=IFERROR(INDEX($N$6:$N$49,MATCH(LARGE($O$6:$O$49,9),$O$6:$O$49,0)),"")` |
| 50-30-20 | `M13` | `=IF(Bills!$B$15="","",Bills!$B$15)` |
| 50-30-20 | `N13` | `=IF(Bills!$B$15="",0,IF($L$4=13,N(Bills!$C$15)*12/Bills!$W$15,IF(MOD($L$4-Bills!$X$15+12,Bills!$W$15)=0,N(Bills!$C$15),0)))` |
| 50-30-20 | `O13` | `=IF(N(N13)<=0,"",N13+ROW()/1000000)` |
| 50-30-20 | `I14` | `=IFERROR(INDEX($M$6:$M$49,MATCH(LARGE($O$6:$O$49,10),$O$6:$O$49,0)),"")` |
| 50-30-20 | `J14` | `=IFERROR(INDEX($N$6:$N$49,MATCH(LARGE($O$6:$O$49,10),$O$6:$O$49,0)),"")` |
| 50-30-20 | `M14` | `=IF(Bills!$B$16="","",Bills!$B$16)` |
| 50-30-20 | `N14` | `=IF(Bills!$B$16="",0,IF($L$4=13,N(Bills!$C$16)*12/Bills!$W$16,IF(MOD($L$4-Bills!$X$16+12,Bills!$W$16)=0,N(Bills!$C$16),0)))` |
| 50-30-20 | `O14` | `=IF(N(N14)<=0,"",N14+ROW()/1000000)` |
| 50-30-20 | `M15` | `=IF(Bills!$B$17="","",Bills!$B$17)` |
| 50-30-20 | `N15` | `=IF(Bills!$B$17="",0,IF($L$4=13,N(Bills!$C$17)*12/Bills!$W$17,IF(MOD($L$4-Bills!$X$17+12,Bills!$W$17)=0,N(Bills!$C$17),0)))` |
| 50-30-20 | `O15` | `=IF(N(N15)<=0,"",N15+ROW()/1000000)` |
| 50-30-20 | `M16` | `=IF(Bills!$B$18="","",Bills!$B$18)` |
| 50-30-20 | `N16` | `=IF(Bills!$B$18="",0,IF($L$4=13,N(Bills!$C$18)*12/Bills!$W$18,IF(MOD($L$4-Bills!$X$18+12,Bills!$W$18)=0,N(Bills!$C$18),0)))` |
| 50-30-20 | `O16` | `=IF(N(N16)<=0,"",N16+ROW()/1000000)` |
| 50-30-20 | `M17` | `=IF(Bills!$B$19="","",Bills!$B$19)` |
| 50-30-20 | `N17` | `=IF(Bills!$B$19="",0,IF($L$4=13,N(Bills!$C$19)*12/Bills!$W$19,IF(MOD($L$4-Bills!$X$19+12,Bills!$W$19)=0,N(Bills!$C$19),0)))` |
| 50-30-20 | `O17` | `=IF(N(N17)<=0,"",N17+ROW()/1000000)` |
| 50-30-20 | `M18` | `=IF(Bills!$B$20="","",Bills!$B$20)` |
| 50-30-20 | `N18` | `=IF(Bills!$B$20="",0,IF($L$4=13,N(Bills!$C$20)*12/Bills!$W$20,IF(MOD($L$4-Bills!$X$20+12,Bills!$W$20)=0,N(Bills!$C$20),0)))` |
| 50-30-20 | `O18` | `=IF(N(N18)<=0,"",N18+ROW()/1000000)` |
| 50-30-20 | `M19` | `=IF(Bills!$B$21="","",Bills!$B$21)` |
| 50-30-20 | `N19` | `=IF(Bills!$B$21="",0,IF($L$4=13,N(Bills!$C$21)*12/Bills!$W$21,IF(MOD($L$4-Bills!$X$21+12,Bills!$W$21)=0,N(Bills!$C$21),0)))` |
| 50-30-20 | `O19` | `=IF(N(N19)<=0,"",N19+ROW()/1000000)` |
| 50-30-20 | `M20` | `=IF(Bills!$B$22="","",Bills!$B$22)` |
| 50-30-20 | `N20` | `=IF(Bills!$B$22="",0,IF($L$4=13,N(Bills!$C$22)*12/Bills!$W$22,IF(MOD($L$4-Bills!$X$22+12,Bills!$W$22)=0,N(Bills!$C$22),0)))` |
| 50-30-20 | `O20` | `=IF(N(N20)<=0,"",N20+ROW()/1000000)` |
| 50-30-20 | `M21` | `=IF(Bills!$B$23="","",Bills!$B$23)` |
| 50-30-20 | `N21` | `=IF(Bills!$B$23="",0,IF($L$4=13,N(Bills!$C$23)*12/Bills!$W$23,IF(MOD($L$4-Bills!$X$23+12,Bills!$W$23)=0,N(Bills!$C$23),0)))` |
| 50-30-20 | `O21` | `=IF(N(N21)<=0,"",N21+ROW()/1000000)` |
| 50-30-20 | `M22` | `=IF(Bills!$B$24="","",Bills!$B$24)` |
| 50-30-20 | `N22` | `=IF(Bills!$B$24="",0,IF($L$4=13,N(Bills!$C$24)*12/Bills!$W$24,IF(MOD($L$4-Bills!$X$24+12,Bills!$W$24)=0,N(Bills!$C$24),0)))` |
| 50-30-20 | `O22` | `=IF(N(N22)<=0,"",N22+ROW()/1000000)` |
| 50-30-20 | `M23` | `=IF(Bills!$B$25="","",Bills!$B$25)` |
| 50-30-20 | `N23` | `=IF(Bills!$B$25="",0,IF($L$4=13,N(Bills!$C$25)*12/Bills!$W$25,IF(MOD($L$4-Bills!$X$25+12,Bills!$W$25)=0,N(Bills!$C$25),0)))` |
| 50-30-20 | `O23` | `=IF(N(N23)<=0,"",N23+ROW()/1000000)` |
| 50-30-20 | `M24` | `=IF(Bills!$B$26="","",Bills!$B$26)` |
| 50-30-20 | `N24` | `=IF(Bills!$B$26="",0,IF($L$4=13,N(Bills!$C$26)*12/Bills!$W$26,IF(MOD($L$4-Bills!$X$26+12,Bills!$W$26)=0,N(Bills!$C$26),0)))` |
| 50-30-20 | `O24` | `=IF(N(N24)<=0,"",N24+ROW()/1000000)` |
| 50-30-20 | `M25` | `=IF(Bills!$B$27="","",Bills!$B$27)` |
| 50-30-20 | `N25` | `=IF(Bills!$B$27="",0,IF($L$4=13,N(Bills!$C$27)*12/Bills!$W$27,IF(MOD($L$4-Bills!$X$27+12,Bills!$W$27)=0,N(Bills!$C$27),0)))` |
| 50-30-20 | `O25` | `=IF(N(N25)<=0,"",N25+ROW()/1000000)` |
| 50-30-20 | `M26` | `=IF(Bills!$B$28="","",Bills!$B$28)` |
| 50-30-20 | `N26` | `=IF(Bills!$B$28="",0,IF($L$4=13,N(Bills!$C$28)*12/Bills!$W$28,IF(MOD($L$4-Bills!$X$28+12,Bills!$W$28)=0,N(Bills!$C$28),0)))` |
| 50-30-20 | `O26` | `=IF(N(N26)<=0,"",N26+ROW()/1000000)` |
| 50-30-20 | `M27` | `=IF(Bills!$B$29="","",Bills!$B$29)` |
| 50-30-20 | `N27` | `=IF(Bills!$B$29="",0,IF($L$4=13,N(Bills!$C$29)*12/Bills!$W$29,IF(MOD($L$4-Bills!$X$29+12,Bills!$W$29)=0,N(Bills!$C$29),0)))` |
| 50-30-20 | `O27` | `=IF(N(N27)<=0,"",N27+ROW()/1000000)` |
| 50-30-20 | `M28` | `=IF(Bills!$B$30="","",Bills!$B$30)` |
| 50-30-20 | `N28` | `=IF(Bills!$B$30="",0,IF($L$4=13,N(Bills!$C$30)*12/Bills!$W$30,IF(MOD($L$4-Bills!$X$30+12,Bills!$W$30)=0,N(Bills!$C$30),0)))` |
| 50-30-20 | `O28` | `=IF(N(N28)<=0,"",N28+ROW()/1000000)` |
| 50-30-20 | `M29` | `=IF(Bills!$B$31="","",Bills!$B$31)` |
| 50-30-20 | `N29` | `=IF(Bills!$B$31="",0,IF($L$4=13,N(Bills!$C$31)*12/Bills!$W$31,IF(MOD($L$4-Bills!$X$31+12,Bills!$W$31)=0,N(Bills!$C$31),0)))` |
| 50-30-20 | `O29` | `=IF(N(N29)<=0,"",N29+ROW()/1000000)` |
| 50-30-20 | `M30` | `=IF(Bills!$B$32="","",Bills!$B$32)` |
| 50-30-20 | `N30` | `=IF(Bills!$B$32="",0,IF($L$4=13,N(Bills!$C$32)*12/Bills!$W$32,IF(MOD($L$4-Bills!$X$32+12,Bills!$W$32)=0,N(Bills!$C$32),0)))` |
| 50-30-20 | `O30` | `=IF(N(N30)<=0,"",N30+ROW()/1000000)` |
| 50-30-20 | `M31` | `=IF(Bills!$B$33="","",Bills!$B$33)` |
| 50-30-20 | `N31` | `=IF(Bills!$B$33="",0,IF($L$4=13,N(Bills!$C$33)*12/Bills!$W$33,IF(MOD($L$4-Bills!$X$33+12,Bills!$W$33)=0,N(Bills!$C$33),0)))` |
| 50-30-20 | `O31` | `=IF(N(N31)<=0,"",N31+ROW()/1000000)` |
| 50-30-20 | `M32` | `=IF(Bills!$B$34="","",Bills!$B$34)` |
| 50-30-20 | `N32` | `=IF(Bills!$B$34="",0,IF($L$4=13,N(Bills!$C$34)*12/Bills!$W$34,IF(MOD($L$4-Bills!$X$34+12,Bills!$W$34)=0,N(Bills!$C$34),0)))` |
| 50-30-20 | `O32` | `=IF(N(N32)<=0,"",N32+ROW()/1000000)` |
| 50-30-20 | `M33` | `=IF(Bills!$B$35="","",Bills!$B$35)` |
| 50-30-20 | `N33` | `=IF(Bills!$B$35="",0,IF($L$4=13,N(Bills!$C$35)*12/Bills!$W$35,IF(MOD($L$4-Bills!$X$35+12,Bills!$W$35)=0,N(Bills!$C$35),0)))` |
| 50-30-20 | `O33` | `=IF(N(N33)<=0,"",N33+ROW()/1000000)` |
| 50-30-20 | `M34` | `=IF(Bills!$B$36="","",Bills!$B$36)` |
| 50-30-20 | `N34` | `=IF(Bills!$B$36="",0,IF($L$4=13,N(Bills!$C$36)*12/Bills!$W$36,IF(MOD($L$4-Bills!$X$36+12,Bills!$W$36)=0,N(Bills!$C$36),0)))` |
| 50-30-20 | `O34` | `=IF(N(N34)<=0,"",N34+ROW()/1000000)` |
| 50-30-20 | `M35` | `=IF(Bills!$B$37="","",Bills!$B$37)` |
| 50-30-20 | `N35` | `=IF(Bills!$B$37="",0,IF($L$4=13,N(Bills!$C$37)*12/Bills!$W$37,IF(MOD($L$4-Bills!$X$37+12,Bills!$W$37)=0,N(Bills!$C$37),0)))` |
| 50-30-20 | `O35` | `=IF(N(N35)<=0,"",N35+ROW()/1000000)` |
| Savings Jars | `B4` | `="Paychecks received so far: "&COUNTIF(Paychecks!$C$8:$C$60,"<="&Lists!$B$3)&" · Jars get "&Setup!$D$5&TEXT(E21,"#,##0")&" from every paycheck"` |
| Savings Jars | `C7` | `="Goal ("&Setup!$D$5&")"` |
| Savings Jars | `D7` | `="Already saved ("&Setup!$D$5&")"` |
| Savings Jars | `E7` | `="Per paycheck ("&Setup!$D$5&")"` |
| Savings Jars | `F7` | `="Saved so far ("&Setup!$D$5&")"` |
| Savings Jars | `F8` | `=IF(B8="","",N(D8)+N(E8)*COUNTIF(Paychecks!$C$8:$C$60,"<="&Lists!$B$3))` |
| Savings Jars | `G8` | `=IF(OR(B8="",N(C8)=0),"",MIN(1,F8/C8))` |
| Savings Jars | `H8` | `=IF(G8="","",REPT("●",ROUND(G8*10,0))&REPT("○",10-ROUND(G8*10,0)))` |
| Savings Jars | `I8` | `=IF(OR(B8="",N(C8)=0),"",IF(F8>=C8,"Done 🎉",IF(N(E8)=0,"add per paycheck",ROUNDUP((C8-F8)/E8,0))))` |
| Savings Jars | `J8` | `=IF(NOT(ISNUMBER(I8)),"",IFERROR(INDEX(Paychecks!$C$8:$C$60,COUNTIF(Paychecks!$C$8:$C$60,"<="&Lists!$B$3)+I8),"next year"))` |
| Debt Payoff | `B4` | `=IF(COUNT(C11:C20)=0,"No debts here. 🌿 Lovely.","Debt-free by "&TEXT(D25,"mmmm yyyy")&" · "&D26&" months to go · "&Setup!$D$5&TEXT(D27,"#,##0")&" interest on the way")` |
| Debt Payoff | `M6` | `=IFERROR(MATCH(D6,Lists!$M$2:$M$4,0),1)` |
| Debt Payoff | `D8` | `=N(D7)*MAX(1,COUNT(Paychecks!$C$8:$C$60))/12` |
| Debt Payoff | `C10` | `="Balance now ("&Setup!$D$5&")"` |
| Debt Payoff | `E10` | `="Minimum a month ("&Setup!$D$5&")"` |
| Debt Payoff | `L10` | `="Balance today (plan) ("&Setup!$D$5&")"` |
| Debt Payoff | `H11` | `=IF(AND(B11<>"",N(C11)>0),N11,"")` |
| Debt Payoff | `I11` | `=IF(AND(B11<>"",N(C11)>0),IF(INDEX(DebtCalc!$G$6:$P$6,N11)>300,"25+ years",EDATE(Setup!$D$21,INDEX(DebtCalc!$G$6:$P$6,N11))),"")` |
| Debt Payoff | `J11` | `=IF(AND(B11<>"",N(C11)>0),IF(INDEX(DebtCalc!$G$6:$P$6,N11)>300,"",INDEX(DebtCalc!$G$6:$P$6,N11)),"")` |
| Debt Payoff | `K11` | `=IF(AND(B11<>"",N(C11)>0),IF(R11>=9999,"never at this payment",EDATE(Setup!$D$21,R11)),"")` |
| Debt Payoff | `L11` | `=IF(AND(B11<>"",N(C11)>0),INDEX(DebtCalc!$G$8:$P$308,MIN(MAX(0,(YEAR(Lists!$B$3)-YEAR(Setup!$D$21))*12+MONTH(Lists!$B$3)-MONTH(Setup!$D$21)),300)+1,N11),"")` |
| Debt Payoff | `M11` | `=IF(AND(B11<>"",N(C11)>0),CHOOSE($M$6,N(C11),-N(D11),IF(ISNUMBER(G11),G11,1000+ROW())),1E+12+ROW())` |
| Debt Payoff | `N11` | `=COUNTIF($M$11:$M$20,"<"&M11)+1` |
| Debt Payoff | `O11` | `=IF(OR(NOT(AND(B11<>"",N(C11)>0)),N(F11)=0,'Paycheck Plan'!$N$2>$D$25),"",IF(AND(DATE(YEAR('Paycheck Plan'!$N$2),MONTH('Paycheck Plan'!$N$2),(F11-(F11>DAY(EOMONTH('Paycheck Plan'!$N$2,0)))*(F11-DAY(EOMONTH('Paycheck Plan'!$N$2,0)))))>='Paycheck Plan'!$N$2,DATE(YEAR('Paycheck Plan'!$N$2),MONTH('Paycheck Plan'!$N$2),(F11-(F11>DAY(EOMONTH('Paycheck Plan'!$N$2,0)))*(F11-DAY(EOMONTH('Paycheck Plan'!$N$2,0)))))<='Paycheck Plan'!$N$3),DATE(YEAR('Paycheck Plan'!$N$2),MONTH('Paycheck Plan'!$N$2),(F11-(F11>DAY(EOMONTH('Paycheck Plan'!$N$2,0)))*(F11-DAY(EOMONTH('Paycheck Plan'!$N$2,0)))))+ROW()/10000,IF(AND(MONTH('Paycheck Plan'!$N$3)<>MONTH('Paycheck Plan'!$N$2),DATE(YEAR('Paycheck Plan'!$N$3),MONTH(' …` |
| Debt Payoff | `P11` | `=IF(OR(NOT(AND(B11<>"",N(C11)>0)),N(F11)=0),"",IF(DATE(YEAR(Lists!$B$3),MONTH(Lists!$B$3),(F11-(F11>DAY(EOMONTH(Lists!$B$3,0)))*(F11-DAY(EOMONTH(Lists!$B$3,0)))))>=Lists!$B$3,DATE(YEAR(Lists!$B$3),MONTH(Lists!$B$3),(F11-(F11>DAY(EOMONTH(Lists!$B$3,0)))*(F11-DAY(EOMONTH(Lists!$B$3,0))))),DATE(YEAR(EDATE(DATE(YEAR(Lists!$B$3),MONTH(Lists!$B$3),1),1)),MONTH(EDATE(DATE(YEAR(Lists!$B$3),MONTH(Lists!$B$3),1),1)),(F11-(F11>DAY(EOMONTH(EDATE(DATE(YEAR(Lists!$B$3),MONTH(Lists!$B$3),1),1),0)))*(F11-DAY(EOMONTH(EDATE(DATE(YEAR(Lists!$B$3),MONTH(Lists!$B$3),1),1),0)))))))` |
| Debt Payoff | `Q11` | `=IF(OR(NOT(AND(B11<>"",N(C11)>0)),N(F11)=0,DATE(Lists!$B$4,Calendar!$J$3,1)>$D$25),"",(F11-(F11>DAY(EOMONTH(DATE(Lists!$B$4,Calendar!$J$3,1),0)))*(F11-DAY(EOMONTH(DATE(Lists!$B$4,Calendar!$J$3,1),0)))))` |
| Debt Payoff | `R11` | `=IF(AND(B11<>"",N(C11)>0),IFERROR(ROUNDUP(IF(N(D11)=0,N(C11)/E11,NPER(D11/12,-E11,C11)),0),9999),"")` |
| Debt Payoff | `S11` | `=IF(AND(B11<>"",N(C11)>0),IF(R11>=9999,0,MAX(0,R11*E11-C11)),0)` |
| Net Worth | `B4` | `=IF(COUNT(C27:N27)=0,"Type this month's numbers to see your net worth.","Net worth now: "&IF((LOOKUP(2,1/(C27:N27<>""),C27:N27))<0,"-","")&Setup!$D$5&TEXT(ABS(LOOKUP(2,1/(C27:N27<>""),C27:N27)),"#,##0"))` |
| Net Worth | `C17` | `=IF(COUNT(C7:C16)>0,SUM(C7:C16),"")` |
| Net Worth | `D17` | `=IF(COUNT(D7:D16)>0,SUM(D7:D16),"")` |
| Net Worth | `E17` | `=IF(COUNT(E7:E16)>0,SUM(E7:E16),"")` |
| Net Worth | `F17` | `=IF(COUNT(F7:F16)>0,SUM(F7:F16),"")` |
| Net Worth | `G17` | `=IF(COUNT(G7:G16)>0,SUM(G7:G16),"")` |
| Net Worth | `H17` | `=IF(COUNT(H7:H16)>0,SUM(H7:H16),"")` |
| Net Worth | `I17` | `=IF(COUNT(I7:I16)>0,SUM(I7:I16),"")` |
| Net Worth | `J17` | `=IF(COUNT(J7:J16)>0,SUM(J7:J16),"")` |
| Net Worth | `K17` | `=IF(COUNT(K7:K16)>0,SUM(K7:K16),"")` |
| Net Worth | `L17` | `=IF(COUNT(L7:L16)>0,SUM(L7:L16),"")` |
| Net Worth | `M17` | `=IF(COUNT(M7:M16)>0,SUM(M7:M16),"")` |
| Net Worth | `N17` | `=IF(COUNT(N7:N16)>0,SUM(N7:N16),"")` |
| Net Worth | `C20` | `=INDEX(DebtCalc!$D$8:$D$308,MAX(0,MIN(300,((YEAR(EOMONTH(DATE(Lists!$B$4,1,1),0))-YEAR(Setup!$D$21))*12+1-MONTH(Setup!$D$21))+1))+1)` |
| Net Worth | `D20` | `=INDEX(DebtCalc!$D$8:$D$308,MAX(0,MIN(300,((YEAR(EOMONTH(DATE(Lists!$B$4,2,1),0))-YEAR(Setup!$D$21))*12+2-MONTH(Setup!$D$21))+1))+1)` |
| Net Worth | `E20` | `=INDEX(DebtCalc!$D$8:$D$308,MAX(0,MIN(300,((YEAR(EOMONTH(DATE(Lists!$B$4,3,1),0))-YEAR(Setup!$D$21))*12+3-MONTH(Setup!$D$21))+1))+1)` |
| Net Worth | `F20` | `=INDEX(DebtCalc!$D$8:$D$308,MAX(0,MIN(300,((YEAR(EOMONTH(DATE(Lists!$B$4,4,1),0))-YEAR(Setup!$D$21))*12+4-MONTH(Setup!$D$21))+1))+1)` |
| Net Worth | `G20` | `=INDEX(DebtCalc!$D$8:$D$308,MAX(0,MIN(300,((YEAR(EOMONTH(DATE(Lists!$B$4,5,1),0))-YEAR(Setup!$D$21))*12+5-MONTH(Setup!$D$21))+1))+1)` |
| Net Worth | `H20` | `=INDEX(DebtCalc!$D$8:$D$308,MAX(0,MIN(300,((YEAR(EOMONTH(DATE(Lists!$B$4,6,1),0))-YEAR(Setup!$D$21))*12+6-MONTH(Setup!$D$21))+1))+1)` |
| Net Worth | `I20` | `=INDEX(DebtCalc!$D$8:$D$308,MAX(0,MIN(300,((YEAR(EOMONTH(DATE(Lists!$B$4,7,1),0))-YEAR(Setup!$D$21))*12+7-MONTH(Setup!$D$21))+1))+1)` |
| Net Worth | `J20` | `=INDEX(DebtCalc!$D$8:$D$308,MAX(0,MIN(300,((YEAR(EOMONTH(DATE(Lists!$B$4,8,1),0))-YEAR(Setup!$D$21))*12+8-MONTH(Setup!$D$21))+1))+1)` |
| Net Worth | `K20` | `=INDEX(DebtCalc!$D$8:$D$308,MAX(0,MIN(300,((YEAR(EOMONTH(DATE(Lists!$B$4,9,1),0))-YEAR(Setup!$D$21))*12+9-MONTH(Setup!$D$21))+1))+1)` |
| Net Worth | `L20` | `=INDEX(DebtCalc!$D$8:$D$308,MAX(0,MIN(300,((YEAR(EOMONTH(DATE(Lists!$B$4,10,1),0))-YEAR(Setup!$D$21))*12+10-MONTH(Setup!$D$21))+1))+1)` |
| Net Worth | `M20` | `=INDEX(DebtCalc!$D$8:$D$308,MAX(0,MIN(300,((YEAR(EOMONTH(DATE(Lists!$B$4,11,1),0))-YEAR(Setup!$D$21))*12+11-MONTH(Setup!$D$21))+1))+1)` |
| Net Worth | `N20` | `=INDEX(DebtCalc!$D$8:$D$308,MAX(0,MIN(300,((YEAR(EOMONTH(DATE(Lists!$B$4,12,1),0))-YEAR(Setup!$D$21))*12+12-MONTH(Setup!$D$21))+1))+1)` |
| Net Worth | `C25` | `=SUM(C20:C24)` |
| Net Worth | `D25` | `=SUM(D20:D24)` |
| Net Worth | `E25` | `=SUM(E20:E24)` |
| Net Worth | `F25` | `=SUM(F20:F24)` |
| Net Worth | `G25` | `=SUM(G20:G24)` |
| Net Worth | `H25` | `=SUM(H20:H24)` |
| Net Worth | `I25` | `=SUM(I20:I24)` |
| Net Worth | `J25` | `=SUM(J20:J24)` |
| Net Worth | `K25` | `=SUM(K20:K24)` |
| Net Worth | `L25` | `=SUM(L20:L24)` |
| Net Worth | `M25` | `=SUM(M20:M24)` |
| Net Worth | `N25` | `=SUM(N20:N24)` |
| Net Worth | `C27` | `=IF(COUNT(C7:C16)>0,C17-C25,"")` |
| Net Worth | `D27` | `=IF(COUNT(D7:D16)>0,D17-D25,"")` |
| Net Worth | `E27` | `=IF(COUNT(E7:E16)>0,E17-E25,"")` |
| Net Worth | `F27` | `=IF(COUNT(F7:F16)>0,F17-F25,"")` |
| Net Worth | `G27` | `=IF(COUNT(G7:G16)>0,G17-G25,"")` |
| Net Worth | `H27` | `=IF(COUNT(H7:H16)>0,H17-H25,"")` |
| Net Worth | `I27` | `=IF(COUNT(I7:I16)>0,I17-I25,"")` |
| Net Worth | `J27` | `=IF(COUNT(J7:J16)>0,J17-J25,"")` |
| Net Worth | `K27` | `=IF(COUNT(K7:K16)>0,K17-K25,"")` |
| Net Worth | `L27` | `=IF(COUNT(L7:L16)>0,L17-L25,"")` |
| Net Worth | `M27` | `=IF(COUNT(M7:M16)>0,M17-M25,"")` |
| Net Worth | `N27` | `=IF(COUNT(N7:N16)>0,N17-N25,"")` |
| Net Worth | `D28` | `=IF(OR(D27="",C27=""),"",D27-C27)` |
| Net Worth | `E28` | `=IF(OR(E27="",D27=""),"",E27-D27)` |
| Net Worth | `F28` | `=IF(OR(F27="",E27=""),"",F27-E27)` |
| Net Worth | `G28` | `=IF(OR(G27="",F27=""),"",G27-F27)` |
| Net Worth | `H28` | `=IF(OR(H27="",G27=""),"",H27-G27)` |
| Net Worth | `I28` | `=IF(OR(I27="",H27=""),"",I27-H27)` |
| Net Worth | `J28` | `=IF(OR(J27="",I27=""),"",J27-I27)` |
| Net Worth | `K28` | `=IF(OR(K27="",J27=""),"",K27-J27)` |
| Net Worth | `L28` | `=IF(OR(L27="",K27=""),"",L27-K27)` |
| Net Worth | `M28` | `=IF(OR(M27="",L27=""),"",M27-L27)` |
| Net Worth | `N28` | `=IF(OR(N27="",M27=""),"",N27-M27)` |
| Subscriptions | `B4` | `=COUNT(Bills!$AB$8:$AB$37)&" subscriptions · "&Setup!$D$5&TEXT(SUMPRODUCT((Bills!$G$8:$G$37="Subscriptions")*Bills!$AC$8:$AC$37),"#,##0.00")&" a month · "&Setup!$D$5&TEXT(12*SUMPRODUCT((Bills!$G$8:$G$37="Subscriptions")*Bills!$AC$8:$AC$37),"#,##0")&" a year"` |
| Subscriptions | `B5` | `="That is about "&Setup!$D$5&TEXT(12*SUMPRODUCT((Bills!$G$8:$G$37="Subscriptions")*Bills!$AC$8:$AC$37)/365,"#,##0.00")&" a day. Which one would you not miss?"` |
| Subscriptions | `C7` | `="Amount ("&Setup!$D$5&")"` |
| Subscriptions | `E7` | `="A month ("&Setup!$D$5&")"` |
| Subscriptions | `F7` | `="A year ("&Setup!$D$5&")"` |
| Subscriptions | `B8` | `=IFERROR(INDEX(Bills!$B$1:$B$37,SMALL(Bills!$AB$8:$AB$37,1)),"")` |
| Subscriptions | `C8` | `=IFERROR(INDEX(Bills!$C$1:$C$37,SMALL(Bills!$AB$8:$AB$37,1)),"")` |
| Subscriptions | `D8` | `=IF(B8="","",IF(IFERROR(INDEX(Bills!$E$1:$E$37,SMALL(Bills!$AB$8:$AB$37,1)),"")="","Monthly",IFERROR(INDEX(Bills!$E$1:$E$37,SMALL(Bills!$AB$8:$AB$37,1)),"")))` |
| Subscriptions | `E8` | `=IFERROR(INDEX(Bills!$AC$1:$AC$37,SMALL(Bills!$AB$8:$AB$37,1)),"")` |
| Subscriptions | `F8` | `=IF(B8="","",E8*12)` |
| Subscriptions | `G8` | `=IFERROR(INDEX(Bills!$V$1:$V$37,SMALL(Bills!$AB$8:$AB$37,1)),"")` |
| Subscriptions | `H8` | `=IFERROR(INDEX(Bills!$I$1:$I$37,SMALL(Bills!$AB$8:$AB$37,1)),"")` |
| Year | `C6` | `="Money in ("&Setup!$D$5&")"` |
| Year | `D6` | `="Bills & subs ("&Setup!$D$5&")"` |
| Year | `E6` | `="Debt payments ("&Setup!$D$5&")"` |
| Year | `F6` | `="Saved to jars ("&Setup!$D$5&")"` |
| Year | `G6` | `="Spent ("&Setup!$D$5&")"` |
| Year | `H6` | `="Left over ("&Setup!$D$5&")"` |
| Year | `C7` | `=K7+L7+M7` |
| Year | `D7` | `=N7` |
| Year | `E7` | `=Q7` |
| Year | `F7` | `=R7` |
| Year | `G7` | `=IF(DATE(Lists!$B$4,1,1)>Lists!$B$3,"",S7)` |
| Year | `H7` | `=IF(DATE(Lists!$B$4,1,1)>Lists!$B$3,"",C7-D7-E7-F7-S7)` |
| Year | `I7` | `=IF(EOMONTH(DATE(Lists!$B$4,1,1),0)>=Lists!$B$3,IF(DATE(Lists!$B$4,1,1)>Lists!$B$3,"Coming up","In progress"),IF(H7>=0,"🌱 In the green","💗 Over"))` |
| Year | `K7` | `=SUMIFS(Paychecks!$F$8:$F$60,Paychecks!$C$8:$C$60,">="&DATE(Lists!$B$4,1,1),Paychecks!$C$8:$C$60,"<="&EOMONTH(DATE(Lists!$B$4,1,1),0))` |
| Year | `L7` | `=SUM(AB7:AF7)` |
| Year | `M7` | `=SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"Income",'Money Log'!$B$8:$B$507,">="&DATE(Lists!$B$4,1,1),'Money Log'!$B$8:$B$507,"<="&EOMONTH(DATE(Lists!$B$4,1,1),0))` |
| Year | `N7` | `=SUMPRODUCT(Bills!$C$8:$C$37*(Bills!$B$8:$B$37<>"")*(MOD(1-Bills!$X$8:$X$37+12,Bills!$W$8:$W$37)=0))` |
| Year | `O7` | `=SUMPRODUCT(Bills!$C$8:$C$37*(Bills!$B$8:$B$37<>"")*(MOD(1-Bills!$X$8:$X$37+12,Bills!$W$8:$W$37)=0)*(Bills!$H$8:$H$37="Needs"))` |
| Year | `P7` | `=SUMPRODUCT(Bills!$C$8:$C$37*(Bills!$B$8:$B$37<>"")*(MOD(1-Bills!$X$8:$X$37+12,Bills!$W$8:$W$37)=0)*(Bills!$G$8:$G$37="Subscriptions"))` |
| Year | `Q7` | `=IF(DATE(Lists!$B$4,1,1)>'Debt Payoff'!$D$25,0,SUMPRODUCT(('Debt Payoff'!$B$11:$B$20<>"")*('Debt Payoff'!$C$11:$C$20>0)*'Debt Payoff'!$E$11:$E$20)+N('Debt Payoff'!$D$7)*U7)` |
| Year | `R7` | `='Savings Jars'!$E$21*U7` |
| Year | `S7` | `=SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$B$8:$B$507,">="&DATE(Lists!$B$4,1,1),'Money Log'!$B$8:$B$507,"<="&EOMONTH(DATE(Lists!$B$4,1,1),0))` |
| Year | `T7` | `=SUMPRODUCT(SUMIFS('Money Log'!$C$8:$C$507,'Money Log'!$D$8:$D$507,"<>Income",'Money Log'!$E$8:$E$507,Setup!$C$35:$C$46,'Money Log'!$B$8:$B$507,">="&DATE(Lists!$B$4,1,1),'Money Log'!$B$8:$B$507,"<="&EOMONTH(DATE(Lists!$B$4,1,1),0))*(Setup!$D$35:$D$46="Needs"))` |
| Year | `U7` | `=COUNTIFS(Paychecks!$C$8:$C$60,">="&DATE(Lists!$B$4,1,1),Paychecks!$C$8:$C$60,"<="&EOMONTH(DATE(Lists!$B$4,1,1),0))` |
| Year | `V7` | `=SUMPRODUCT((Bills!$B$8:$B$37<>"")*(MOD(1-Bills!$X$8:$X$37+12,Bills!$W$8:$W$37)=0))` |
| Year | `W7` | `=SUMPRODUCT((Bills!$B$8:$B$37<>"")*(MOD(1-Bills!$X$8:$X$37+12,Bills!$W$8:$W$37)=0)*(INDEX(Bills!$J$8:$U$37,0,1)="✓"))` |
| Year | `X7` | `=SUMPRODUCT(Bills!$C$8:$C$37*(Bills!$B$8:$B$37<>"")*(MOD(1-Bills!$X$8:$X$37+12,Bills!$W$8:$W$37)=0)*(INDEX(Bills!$J$8:$U$37,0,1)<>"✓"))` |
| Year | `Y7` | `=N7-O7` |
| Year | `Z7` | `=S7-T7` |
| Year | `AB7` | `=IF(OR(N(Setup!$D$14)=0,NOT(ISNUMBER(Setup!$F$14))),0,IF(IF(ISNUMBER(Setup!$G$14),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$14),EOMONTH(DATE(Lists!$B$4,1,1),0))<MAX(DATE(Lists!$B$4,1,1),Setup!$F$14),0,CHOOSE(Setup!$I$14,IF(IF(ISNUMBER(Setup!$G$14),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$14),EOMONTH(DATE(Lists!$B$4,1,1),0))<Setup!$F$14,0,INT((IF(ISNUMBER(Setup!$G$14),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$14),EOMONTH(DATE(Lists!$B$4,1,1),0))-Setup!$F$14)/7)+1)-IF((MAX(DATE(Lists!$B$4,1,1),Setup!$F$14)-1)<Setup!$F$14,0,INT(((MAX(DATE(Lists!$B$4,1,1),Setup!$F$14)-1)-Setup!$F$14)/7)+1),IF(IF(ISNUMBER(Setup!$G$14),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$14),EOMONTH(DATE(Lists!$ …` |
| Year | `AC7` | `=IF(OR(N(Setup!$D$15)=0,NOT(ISNUMBER(Setup!$F$15))),0,IF(IF(ISNUMBER(Setup!$G$15),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$15),EOMONTH(DATE(Lists!$B$4,1,1),0))<MAX(DATE(Lists!$B$4,1,1),Setup!$F$15),0,CHOOSE(Setup!$I$15,IF(IF(ISNUMBER(Setup!$G$15),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$15),EOMONTH(DATE(Lists!$B$4,1,1),0))<Setup!$F$15,0,INT((IF(ISNUMBER(Setup!$G$15),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$15),EOMONTH(DATE(Lists!$B$4,1,1),0))-Setup!$F$15)/7)+1)-IF((MAX(DATE(Lists!$B$4,1,1),Setup!$F$15)-1)<Setup!$F$15,0,INT(((MAX(DATE(Lists!$B$4,1,1),Setup!$F$15)-1)-Setup!$F$15)/7)+1),IF(IF(ISNUMBER(Setup!$G$15),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$15),EOMONTH(DATE(Lists!$ …` |
| Year | `AD7` | `=IF(OR(N(Setup!$D$16)=0,NOT(ISNUMBER(Setup!$F$16))),0,IF(IF(ISNUMBER(Setup!$G$16),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$16),EOMONTH(DATE(Lists!$B$4,1,1),0))<MAX(DATE(Lists!$B$4,1,1),Setup!$F$16),0,CHOOSE(Setup!$I$16,IF(IF(ISNUMBER(Setup!$G$16),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$16),EOMONTH(DATE(Lists!$B$4,1,1),0))<Setup!$F$16,0,INT((IF(ISNUMBER(Setup!$G$16),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$16),EOMONTH(DATE(Lists!$B$4,1,1),0))-Setup!$F$16)/7)+1)-IF((MAX(DATE(Lists!$B$4,1,1),Setup!$F$16)-1)<Setup!$F$16,0,INT(((MAX(DATE(Lists!$B$4,1,1),Setup!$F$16)-1)-Setup!$F$16)/7)+1),IF(IF(ISNUMBER(Setup!$G$16),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$16),EOMONTH(DATE(Lists!$ …` |
| Year | `AE7` | `=IF(OR(N(Setup!$D$17)=0,NOT(ISNUMBER(Setup!$F$17))),0,IF(IF(ISNUMBER(Setup!$G$17),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$17),EOMONTH(DATE(Lists!$B$4,1,1),0))<MAX(DATE(Lists!$B$4,1,1),Setup!$F$17),0,CHOOSE(Setup!$I$17,IF(IF(ISNUMBER(Setup!$G$17),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$17),EOMONTH(DATE(Lists!$B$4,1,1),0))<Setup!$F$17,0,INT((IF(ISNUMBER(Setup!$G$17),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$17),EOMONTH(DATE(Lists!$B$4,1,1),0))-Setup!$F$17)/7)+1)-IF((MAX(DATE(Lists!$B$4,1,1),Setup!$F$17)-1)<Setup!$F$17,0,INT(((MAX(DATE(Lists!$B$4,1,1),Setup!$F$17)-1)-Setup!$F$17)/7)+1),IF(IF(ISNUMBER(Setup!$G$17),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$17),EOMONTH(DATE(Lists!$ …` |
| Year | `AF7` | `=IF(OR(N(Setup!$D$18)=0,NOT(ISNUMBER(Setup!$F$18))),0,IF(IF(ISNUMBER(Setup!$G$18),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$18),EOMONTH(DATE(Lists!$B$4,1,1),0))<MAX(DATE(Lists!$B$4,1,1),Setup!$F$18),0,CHOOSE(Setup!$I$18,IF(IF(ISNUMBER(Setup!$G$18),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$18),EOMONTH(DATE(Lists!$B$4,1,1),0))<Setup!$F$18,0,INT((IF(ISNUMBER(Setup!$G$18),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$18),EOMONTH(DATE(Lists!$B$4,1,1),0))-Setup!$F$18)/7)+1)-IF((MAX(DATE(Lists!$B$4,1,1),Setup!$F$18)-1)<Setup!$F$18,0,INT(((MAX(DATE(Lists!$B$4,1,1),Setup!$F$18)-1)-Setup!$F$18)/7)+1),IF(IF(ISNUMBER(Setup!$G$18),MIN(EOMONTH(DATE(Lists!$B$4,1,1),0),Setup!$G$18),EOMONTH(DATE(Lists!$ …` |
| Lists | `B3` | `=IF(B2="",TODAY(),B2)` |
| Lists | `B4` | `=IF(ISNUMBER(Setup!$D$7),YEAR(Setup!$D$7),2027)` |
| Lists | `B5` | `=IFERROR(MATCH(Setup!$D$6,$D$2:$D$5,0),2)` |
| DebtCalc | `C2` | `='Debt Payoff'!$D$8` |
| DebtCalc | `G2` | `=IFERROR(MATCH(1,'Debt Payoff'!$N$11:$N$20,0),0)` |
| DebtCalc | `H2` | `=IFERROR(MATCH(2,'Debt Payoff'!$N$11:$N$20,0),0)` |
| DebtCalc | `I2` | `=IFERROR(MATCH(3,'Debt Payoff'!$N$11:$N$20,0),0)` |
| DebtCalc | `J2` | `=IFERROR(MATCH(4,'Debt Payoff'!$N$11:$N$20,0),0)` |
| DebtCalc | `K2` | `=IFERROR(MATCH(5,'Debt Payoff'!$N$11:$N$20,0),0)` |
| DebtCalc | `L2` | `=IFERROR(MATCH(6,'Debt Payoff'!$N$11:$N$20,0),0)` |
| DebtCalc | `M2` | `=IFERROR(MATCH(7,'Debt Payoff'!$N$11:$N$20,0),0)` |
| DebtCalc | `N2` | `=IFERROR(MATCH(8,'Debt Payoff'!$N$11:$N$20,0),0)` |
| DebtCalc | `O2` | `=IFERROR(MATCH(9,'Debt Payoff'!$N$11:$N$20,0),0)` |
| DebtCalc | `P2` | `=IFERROR(MATCH(10,'Debt Payoff'!$N$11:$N$20,0),0)` |
| DebtCalc | `C3` | `=SUMPRODUCT(('Debt Payoff'!$B$11:$B$20<>"")*('Debt Payoff'!$C$11:$C$20>0)*'Debt Payoff'!$E$11:$E$20)+C2` |
| DebtCalc | `G3` | `=IF(AND(G2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,G2))<>""),N(INDEX('Debt Payoff'!$D$11:$D$20,G2))/12,0)` |
| DebtCalc | `H3` | `=IF(AND(H2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,H2))<>""),N(INDEX('Debt Payoff'!$D$11:$D$20,H2))/12,0)` |
| DebtCalc | `I3` | `=IF(AND(I2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,I2))<>""),N(INDEX('Debt Payoff'!$D$11:$D$20,I2))/12,0)` |
| DebtCalc | `J3` | `=IF(AND(J2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,J2))<>""),N(INDEX('Debt Payoff'!$D$11:$D$20,J2))/12,0)` |
| DebtCalc | `K3` | `=IF(AND(K2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,K2))<>""),N(INDEX('Debt Payoff'!$D$11:$D$20,K2))/12,0)` |
| DebtCalc | `L3` | `=IF(AND(L2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,L2))<>""),N(INDEX('Debt Payoff'!$D$11:$D$20,L2))/12,0)` |
| DebtCalc | `M3` | `=IF(AND(M2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,M2))<>""),N(INDEX('Debt Payoff'!$D$11:$D$20,M2))/12,0)` |
| DebtCalc | `N3` | `=IF(AND(N2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,N2))<>""),N(INDEX('Debt Payoff'!$D$11:$D$20,N2))/12,0)` |
| DebtCalc | `O3` | `=IF(AND(O2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,O2))<>""),N(INDEX('Debt Payoff'!$D$11:$D$20,O2))/12,0)` |
| DebtCalc | `P3` | `=IF(AND(P2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,P2))<>""),N(INDEX('Debt Payoff'!$D$11:$D$20,P2))/12,0)` |
| DebtCalc | `G4` | `=IF(AND(G2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,G2))<>""),N(INDEX('Debt Payoff'!$E$11:$E$20,G2)),0)` |
| DebtCalc | `H4` | `=IF(AND(H2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,H2))<>""),N(INDEX('Debt Payoff'!$E$11:$E$20,H2)),0)` |
| DebtCalc | `I4` | `=IF(AND(I2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,I2))<>""),N(INDEX('Debt Payoff'!$E$11:$E$20,I2)),0)` |
| DebtCalc | `J4` | `=IF(AND(J2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,J2))<>""),N(INDEX('Debt Payoff'!$E$11:$E$20,J2)),0)` |
| DebtCalc | `K4` | `=IF(AND(K2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,K2))<>""),N(INDEX('Debt Payoff'!$E$11:$E$20,K2)),0)` |
| DebtCalc | `L4` | `=IF(AND(L2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,L2))<>""),N(INDEX('Debt Payoff'!$E$11:$E$20,L2)),0)` |
| DebtCalc | `M4` | `=IF(AND(M2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,M2))<>""),N(INDEX('Debt Payoff'!$E$11:$E$20,M2)),0)` |
| DebtCalc | `N4` | `=IF(AND(N2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,N2))<>""),N(INDEX('Debt Payoff'!$E$11:$E$20,N2)),0)` |
| DebtCalc | `O4` | `=IF(AND(O2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,O2))<>""),N(INDEX('Debt Payoff'!$E$11:$E$20,O2)),0)` |
| DebtCalc | `P4` | `=IF(AND(P2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,P2))<>""),N(INDEX('Debt Payoff'!$E$11:$E$20,P2)),0)` |
| DebtCalc | `C5` | `=COUNTIF($D$9:$D$308,">0.005")+1` |
| DebtCalc | `G5` | `=IF(AND(G2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,G2))<>""),MAX(0,N(INDEX('Debt Payoff'!$C$11:$C$20,G2))),0)` |
| DebtCalc | `H5` | `=IF(AND(H2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,H2))<>""),MAX(0,N(INDEX('Debt Payoff'!$C$11:$C$20,H2))),0)` |
| DebtCalc | `I5` | `=IF(AND(I2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,I2))<>""),MAX(0,N(INDEX('Debt Payoff'!$C$11:$C$20,I2))),0)` |
| DebtCalc | `J5` | `=IF(AND(J2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,J2))<>""),MAX(0,N(INDEX('Debt Payoff'!$C$11:$C$20,J2))),0)` |
| DebtCalc | `K5` | `=IF(AND(K2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,K2))<>""),MAX(0,N(INDEX('Debt Payoff'!$C$11:$C$20,K2))),0)` |
| DebtCalc | `L5` | `=IF(AND(L2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,L2))<>""),MAX(0,N(INDEX('Debt Payoff'!$C$11:$C$20,L2))),0)` |
| DebtCalc | `M5` | `=IF(AND(M2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,M2))<>""),MAX(0,N(INDEX('Debt Payoff'!$C$11:$C$20,M2))),0)` |
| DebtCalc | `N5` | `=IF(AND(N2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,N2))<>""),MAX(0,N(INDEX('Debt Payoff'!$C$11:$C$20,N2))),0)` |
| DebtCalc | `O5` | `=IF(AND(O2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,O2))<>""),MAX(0,N(INDEX('Debt Payoff'!$C$11:$C$20,O2))),0)` |
| DebtCalc | `P5` | `=IF(AND(P2>0,INDEX('Debt Payoff'!$B$11:$B$20,MAX(1,P2))<>""),MAX(0,N(INDEX('Debt Payoff'!$C$11:$C$20,P2))),0)` |
| DebtCalc | `C6` | `=SUM($E$9:$E$308)` |
| DebtCalc | `G6` | `=IF(G5<=0,0,COUNTIF(G9:G308,">0.005")+1)` |
| DebtCalc | `H6` | `=IF(H5<=0,0,COUNTIF(H9:H308,">0.005")+1)` |
| DebtCalc | `I6` | `=IF(I5<=0,0,COUNTIF(I9:I308,">0.005")+1)` |
| DebtCalc | `J6` | `=IF(J5<=0,0,COUNTIF(J9:J308,">0.005")+1)` |
| DebtCalc | `K6` | `=IF(K5<=0,0,COUNTIF(K9:K308,">0.005")+1)` |
| DebtCalc | `L6` | `=IF(L5<=0,0,COUNTIF(L9:L308,">0.005")+1)` |
| DebtCalc | `M6` | `=IF(M5<=0,0,COUNTIF(M9:M308,">0.005")+1)` |
| DebtCalc | `N6` | `=IF(N5<=0,0,COUNTIF(N9:N308,">0.005")+1)` |
| DebtCalc | `O6` | `=IF(O5<=0,0,COUNTIF(O9:O308,">0.005")+1)` |
| DebtCalc | `P6` | `=IF(P5<=0,0,COUNTIF(P9:P308,">0.005")+1)` |
| DebtCalc | `B8` | `=EDATE(Setup!$D$21,A8)` |
| DebtCalc | `D8` | `=SUM(G8:P8)` |
| DebtCalc | `G8` | `=G5` |
| DebtCalc | `H8` | `=H5` |
| DebtCalc | `I8` | `=I5` |
| DebtCalc | `J8` | `=J5` |
| DebtCalc | `K8` | `=K5` |
| DebtCalc | `L8` | `=L5` |
| DebtCalc | `M8` | `=M5` |
| DebtCalc | `N8` | `=N5` |
| DebtCalc | `O8` | `=O5` |
| DebtCalc | `P8` | `=P5` |
| DebtCalc | `B9` | `=EDATE(Setup!$D$21,A9)` |
| DebtCalc | `C9` | `=MAX(0,$C$3-SUM(Q9:Z9))` |
| DebtCalc | `D9` | `=SUM(G9:P9)` |
| DebtCalc | `E9` | `=SUMPRODUCT(G8:P8,$G$3:$P$3)` |
| DebtCalc | `G9` | `=ROUND(MAX(0,G8*(1+G$3)-Q9-AA9),2)` |
| DebtCalc | `H9` | `=ROUND(MAX(0,H8*(1+H$3)-R9-AB9),2)` |
| DebtCalc | `I9` | `=ROUND(MAX(0,I8*(1+I$3)-S9-AC9),2)` |
| DebtCalc | `J9` | `=ROUND(MAX(0,J8*(1+J$3)-T9-AD9),2)` |
| DebtCalc | `K9` | `=ROUND(MAX(0,K8*(1+K$3)-U9-AE9),2)` |
| DebtCalc | `L9` | `=ROUND(MAX(0,L8*(1+L$3)-V9-AF9),2)` |
| DebtCalc | `M9` | `=ROUND(MAX(0,M8*(1+M$3)-W9-AG9),2)` |
| DebtCalc | `N9` | `=ROUND(MAX(0,N8*(1+N$3)-X9-AH9),2)` |
| DebtCalc | `O9` | `=ROUND(MAX(0,O8*(1+O$3)-Y9-AI9),2)` |
| DebtCalc | `P9` | `=ROUND(MAX(0,P8*(1+P$3)-Z9-AJ9),2)` |
| DebtCalc | `Q9` | `=MIN(G8*(1+G$3),G$4)` |
| DebtCalc | `R9` | `=MIN(H8*(1+H$3),H$4)` |
| DebtCalc | `S9` | `=MIN(I8*(1+I$3),I$4)` |
| DebtCalc | `T9` | `=MIN(J8*(1+J$3),J$4)` |
| DebtCalc | `U9` | `=MIN(K8*(1+K$3),K$4)` |
| DebtCalc | `V9` | `=MIN(L8*(1+L$3),L$4)` |
| DebtCalc | `W9` | `=MIN(M8*(1+M$3),M$4)` |
| DebtCalc | `X9` | `=MIN(N8*(1+N$3),N$4)` |
| DebtCalc | `Y9` | `=MIN(O8*(1+O$3),O$4)` |
| DebtCalc | `Z9` | `=MIN(P8*(1+P$3),P$4)` |
| DebtCalc | `AA9` | `=MAX(0,MIN(G8*(1+G$3)-Q9,$C9))` |
| DebtCalc | `AB9` | `=MAX(0,MIN(H8*(1+H$3)-R9,$C9-SUM(AA9:AA9)))` |
| DebtCalc | `AC9` | `=MAX(0,MIN(I8*(1+I$3)-S9,$C9-SUM(AA9:AB9)))` |
| DebtCalc | `AD9` | `=MAX(0,MIN(J8*(1+J$3)-T9,$C9-SUM(AA9:AC9)))` |
| DebtCalc | `AE9` | `=MAX(0,MIN(K8*(1+K$3)-U9,$C9-SUM(AA9:AD9)))` |
| DebtCalc | `AF9` | `=MAX(0,MIN(L8*(1+L$3)-V9,$C9-SUM(AA9:AE9)))` |
| DebtCalc | `AG9` | `=MAX(0,MIN(M8*(1+M$3)-W9,$C9-SUM(AA9:AF9)))` |
| DebtCalc | `AH9` | `=MAX(0,MIN(N8*(1+N$3)-X9,$C9-SUM(AA9:AG9)))` |
| DebtCalc | `AI9` | `=MAX(0,MIN(O8*(1+O$3)-Y9,$C9-SUM(AA9:AH9)))` |
| DebtCalc | `AJ9` | `=MAX(0,MIN(P8*(1+P$3)-Z9,$C9-SUM(AA9:AI9)))` |

_717 formulas listed here; the rest of the 17,688 formulas repeat these patterns row by row._
