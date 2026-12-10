# Cozy Paycheck Budget 2027: spreadsheet spec

The real file is `Cozy-Paycheck-Budget-2027.xlsx` (and the Cozy Night copy). The fastest way into Google Sheets is to **upload the .xlsx** and save it as a Google Sheet (steps in `delivery-pdf-text.md`). This page documents every tab, column, formula, rule and drop-down, so you can check or rebuild anything.

**Colour key:** pink cells = buyer types here. Everything else is a formula.
**Functions used:** only Excel-2007-era ones (SUMIFS, SUMPRODUCT, INDEX, MATCH, COUNTIF(S), EDATE, EOMONTH, CHOOSE, REPT, TEXT), so it works the same in Google Sheets, Excel and LibreOffice.

## Tabs

| # | Tab | What it does | Buyer types |
|---|---|---|---|
| 1 | Start Here | 3-step setup, tab guide, categories, tips | D8 currency, D9 pay frequency, D10 first payday, D11 usual paycheck, C31:C40 categories |
| 2 | Today | Phone-friendly home screen | nothing |
| 3 | Paychecks | One row per payday of the year (up to 53) | E (paycheck) and G (savings) can be typed over |
| 4 | Bills | Up to 30 monthly bills + ✓ paid grid | B name, C amount, D due day, E type, F autopay, G:R ✓ |
| 5 | Bill Calendar | Month grid with bills and paydays | C3 month |
| 6 | Spending | Up to 400 spends | B date, C amount, D category, E note |
| 7 | Savings Jars | Up to 12 sinking funds / goals | B jar, C goal, D already saved, E per paycheck |
| 8 | Year | Month-by-month totals + chart | nothing |
| – | Lists (hidden) | Today's date, year, pay-frequency code, list values | B2 only for testing ("pretend today is") |

## Columns

**Paychecks** (header row 7, data rows 8 to 60): `#` · `Payday` · `Covers until` · `Paycheck` · `Bills due` · `Savings jars` · `Ready to spend` · `Spent` · `Left` · `How it went`. Hidden helpers: L next payday, M "current paycheck" flag, N "finished in the green" flag, O raw payday.

**Bills** (header row 7, data rows 8 to 37): `Bill` · `Amount` · `Due day` · `Type` · `Autopay?` · `Jan`…`Dec` (✓) · `Next due`. Hidden T: due day clamped to the calendar month (31 → 28 in February).

**Spending** (header row 7, data rows 8 to 407): `Date` · `Amount` · `Category` · `Note` · `Paycheck #`.

**Savings Jars** (header row 7, data rows 8 to 19, total row 21): `Jar` · `Goal` · `Already saved` · `Per paycheck` · `Saved so far` · `Progress` · dots · `Paychecks to go` · `Ready by`.

**Year** (header row 6, months rows 7 to 18, year total row 19): `Month` · `Income` · `Bills` · `Saved to jars` · `Spent` · `Left over` · `How it went`. Chart: clustered columns of Income, Bills and Spent.

## The math in plain words

- **Paydays:** Weekly = first payday + 7 days each time. Every 2 weeks = + 14 days. Monthly = same date each month (31st becomes the last day in short months). Twice a month = the 15th and the last day of each month, starting from the first one on or after the first payday. Only paydays in the year of the first payday are listed.
- **Covers until** = the day before the next payday.
- **Bills due** = every bill whose due day (clamped to the month length) falls between the payday and "covers until". A pay window spans at most two months, so the formula checks both.
- **Ready to spend** = paycheck − bills due − savings jars. **Left** = ready to spend − spending logged with a date in that window.
- **Today:** current paycheck = number of paydays on or before today (at least 1). Safe per day = left ÷ days remaining in the paycheck (today included).
- **Next due** (Bills) = this month's due date if it is today or later and not ticked ✓ this month; otherwise next month's due date. "Bills still due before payday" adds bills whose next due date is on or before the end of the current paycheck.
- **Savings jars:** saved so far = already saved + per paycheck × paychecks received so far. Paychecks to go = ROUNDUP((goal − saved) ÷ per paycheck). Ready by = the payday that many paychecks ahead.

## Conditional formatting (all rules look only at their own tab, which Google Sheets needs)

| Tab | Range | Rule | Look |
|---|---|---|---|
| Today | B7 | `$H$4<0` | big number turns rose |
| Paychecks | B8:K60 | `$M8=1` | current paycheck: sand fill, bold |
| Paychecks | J8:J60 | `AND(ISNUMBER(J8),J8<0)` | rose text |
| Paychecks | H8:H60 | `AND(ISNUMBER(H8),H8<0)` | soft pink fill, rose text |
| Paychecks | B8:K60 | `$C8=""` | unused rows fade into the background |
| Bills | G8:R37 | `G8="✓"` | mint fill |
| Bill Calendar | each day block | date not in month / date = today / day text contains "payday" | background / sand / mint |
| Savings Jars | B8:J19 | `AND(ISNUMBER(G8),G8>=1)` | mint fill when a jar is full |
| Year | G7:G19 | `AND(ISNUMBER(G7),G7<0)` | rose text |

## Drop-downs and checks

| Where | List / rule |
|---|---|
| Start Here D8 | $, €, £, A$, C$, ¥, ₹, MAD, CHF, R, kr, zł |
| Start Here D9 | Weekly, Every 2 weeks, Twice a month (15th + last day), Monthly |
| Bills E8:E37 | Home, Utilities, Phone & internet, Transport, Insurance, Subscriptions, Debt, Kids & family, Health, Other |
| Bills F8:F37 | Yes, No |
| Bills G8:R37 | ✓ |
| Bills D8:D37 | whole number 1 to 31 |
| Bill Calendar C3 | January … December |
| Spending B8:B407 | a date |
| Spending D8:D407 | the 10 categories on Start Here C31:C40 |

## Setup tab (Start Here): the 3 steps

1. **Your pay:** currency, how often you're paid, first payday of the year, usual paycheck.
2. **Your monthly bills:** type over the example bills on the Bills tab (name, amount, due day).
3. **Each payday, open Today:** add one line on Spending for each spend.

## Every formula (first data row of each tab; the other rows are the same pattern)

| Tab | Cell | Formula |
|---|---|---|
| Lists | `B3` | `=IF(B2="",TODAY(),B2)` |
| Lists | `B4` | `=IF(ISNUMBER('Start Here'!$D$10),YEAR('Start Here'!$D$10),2027)` |
| Lists | `B5` | `=IFERROR(MATCH('Start Here'!$D$9,$D$2:$D$5,0),2)` |
| Today | `H1` | `=MAX(1,COUNTIF(Paychecks!$C$8:$C$60,"<="&Lists!$B$3))` |
| Today | `B2` | `=TEXT(Lists!$B$3,"dddd, mmmm d")` |
| Today | `H2` | `=INDEX(Paychecks!$C$8:$C$60,$H$1)` |
| Today | `H3` | `=INDEX(Paychecks!$D$8:$D$60,$H$1)` |
| Today | `B4` | `=IF($H$6=1,"Your first paycheck: ","Paycheck "&$H$1&" of "&$H$5&" · ")&TEXT($H$2,"mmm d")&" – "&TEXT($H$3,"mmm d")` |
| Today | `H4` | `=INDEX(Paychecks!$J$8:$J$60,$H$1)` |
| Today | `H6` | `=IF(Lists!$B$3<$H$2,1,0)` |
| Today | `B7` | `='Start Here'!$D$8&TEXT($H$4,"#,##0.00")` |
| Today | `B8` | `=IF($H$4<0,"A little over this time. That is OK: look at the next paycheck together.","You are doing fine. Keep going, one spend at a time.")` |
| Today | `C10` | `=IF($H$4<=0,'Start Here'!$D$8&"0",'Start Here'!$D$8&TEXT($H$4/MAX(1,$H$3-MAX(Lists!$B$3,$H$2)+1),"#,##0.00"))` |
| Today | `B11` | `=IF($H$6=1,"Days until your first payday","Days until next payday")` |
| Today | `C11` | `=IF($H$6=1,$H$2-Lists!$B$3,$H$3+1-Lists!$B$3)` |
| Today | `C12` | `='Start Here'!$D$8&TEXT(SUMIFS(Bills!$C$8:$C$37,Bills!$S$8:$S$37,"<="&$H$3),"#,##0.00")` |
| Today | `C13` | `=IF(COUNT(Bills!$S$8:$S$37)=0,"No bills yet",INDEX(Bills!$B$8:$B$37,MATCH(MIN(Bills!$S$8:$S$37),Bills!$S$8:$S$37,0))&" · "&TEXT(MIN(Bills!$S$8:$S$37),"mmm d")&" · "&'Start Here'!$D$8&TEXT(INDEX(Bills!$C$8:$C$37,MATCH(MIN(Bills!$S$8:$S$37),Bills!$S$8:$S$37,0)),"#,##0"))` |
| Today | `C16` | `=SUM(Paychecks!$N$8:$N$60)&" 🌱"` |
| Today | `C17` | `='Start Here'!$D$8&TEXT(SUM('Savings Jars'!$F$8:$F$19),"#,##0")` |
| Today | `C18` | `=COUNTIF(Bills!$G$8:$R$37,"✓")&" ✓"` |
| Today | `C19` | `=COUNTIFS(Spending!$B$8:$B$407,">="&$H$2,Spending!$B$8:$B$407,"<="&$H$3)` |
| Today | `B22` | `=IF('Start Here'!$C$31="","",'Start Here'!$C$31)` |
| Today | `C22` | `=IF(B22="","",SUMIFS(Spending!$C$8:$C$407,Spending!$D$8:$D$407,B22,Spending!$B$8:$B$407,">="&$H$2,Spending!$B$8:$B$407,"<="&$H$3))` |
| Today | `D22` | `=IF(OR(B22="",N(C22)=0),"",REPT("▮",MAX(1,ROUND(10*C22/MAX($C$22:$C$31),0))))` |
| Paychecks | `B4` | `="This year: "&COUNT(C8:C60)&" paychecks · "&'Start Here'!$D$8&TEXT(SUM(E8:E60),"#,##0")&" coming in · "&SUM(N8:N60)&" finished in the green so far 🌱"` |
| Paychecks | `E7` | `="Paycheck ("&'Start Here'!$D$8&")"` |
| Paychecks | `F7` | `="Bills due ("&'Start Here'!$D$8&")"` |
| Paychecks | `G7` | `="Savings jars ("&'Start Here'!$D$8&")"` |
| Paychecks | `H7` | `="Ready to spend ("&'Start Here'!$D$8&")"` |
| Paychecks | `I7` | `="Spent ("&'Start Here'!$D$8&")"` |
| Paychecks | `J7` | `="Left ("&'Start Here'!$D$8&")"` |
| Paychecks | `B8` | `=IF(C8="","",1)` |
| Paychecks | `C8` | `=IF(O8="","",IF(YEAR(O8)=Lists!$B$4,O8,""))` |
| Paychecks | `D8` | `=IF(C8="","",L8-1)` |
| Paychecks | `E8` | `=IF(C8="","",'Start Here'!$D$11)` |
| Paychecks | `F8` | `=IF(C8="","",SUMPRODUCT(Bills!$C$8:$C$37,(Bills!$D$8:$D$37>0)*(((DATE(YEAR(C8),MONTH(C8),Bills!$D$8:$D$37-(Bills!$D$8:$D$37>DAY(EOMONTH(C8,0)))*(Bills!$D$8:$D$37-DAY(EOMONTH(C8,0))))>=C8)*(DATE(YEAR(C8),MONTH(C8),Bills!$D$8:$D$37-(Bills!$D$8:$D$37>DAY(EOMONTH(C8,0)))*(Bills!$D$8:$D$37-DAY(EOMONTH(C8,0))))<=D8))+(MONTH(D8)<>MONTH(C8))*((DATE(YEAR(D8),MONTH(D8),Bills!$D$8:$D$37-(Bills!$D$8:$D$37>DAY(EOMONTH(D8,0)))*(Bills!$D$8:$D$37-DAY(EOMONTH(D8,0))))>=C8)*(DATE(YEAR(D8),MONTH(D8),Bills!$D$8:$D$37-(Bills!$D$8:$D$37>DAY(EOMONTH(D8,0)))*(Bills!$D$8:$D$37-DAY(EOMONTH(D8,0))))<=D8)))))` |
| Paychecks | `G8` | `=IF(C8="","",'Savings Jars'!$E$21)` |
| Paychecks | `H8` | `=IF(C8="","",E8-F8-G8)` |
| Paychecks | `I8` | `=IF(C8="","",SUMIFS(Spending!$C$8:$C$407,Spending!$B$8:$B$407,">="&C8,Spending!$B$8:$B$407,"<="&D8))` |
| Paychecks | `J8` | `=IF(C8="","",H8-I8)` |
| Paychecks | `K8` | `=IF(C8="","",IF(Lists!$B$3<C8,IF(H8<0,"💗 Tight one: plan ahead","Coming up"),IF(J8>=0,IF(Lists!$B$3>D8,"🌱 Finished in the green","🌿 On track"),"💗 Over by "&'Start Here'!$D$8&TEXT(-J8,"#,##0"))))` |
| Paychecks | `L8` | `=IFERROR(CHOOSE(Lists!$B$5,'Start Here'!$D$10+7*((2)-1),'Start Here'!$D$10+14*((2)-1),IF(MOD(((2)-1+IF(DAY('Start Here'!$D$10)>15,1,0)),2)=0,DATE(YEAR('Start Here'!$D$10),MONTH('Start Here'!$D$10)+INT(((2)-1+IF(DAY('Start Here'!$D$10)>15,1,0))/2),15),EOMONTH(DATE(YEAR('Start Here'!$D$10),MONTH('Start Here'!$D$10)+INT(((2)-1+IF(DAY('Start Here'!$D$10)>15,1,0))/2),1),0)),EDATE('Start Here'!$D$10,(2)-1)),"")` |
| Paychecks | `M8` | `=IF(C8="",0,IF(AND(Lists!$B$3>=C8,Lists!$B$3<=D8),1,0))` |
| Paychecks | `N8` | `=IF(C8="",0,IF(AND(Lists!$B$3>D8,J8>=0),1,0))` |
| Paychecks | `O8` | `=IFERROR(CHOOSE(Lists!$B$5,'Start Here'!$D$10+7*((1)-1),'Start Here'!$D$10+14*((1)-1),IF(MOD(((1)-1+IF(DAY('Start Here'!$D$10)>15,1,0)),2)=0,DATE(YEAR('Start Here'!$D$10),MONTH('Start Here'!$D$10)+INT(((1)-1+IF(DAY('Start Here'!$D$10)>15,1,0))/2),15),EOMONTH(DATE(YEAR('Start Here'!$D$10),MONTH('Start Here'!$D$10)+INT(((1)-1+IF(DAY('Start Here'!$D$10)>15,1,0))/2),1),0)),EDATE('Start Here'!$D$10,(1)-1)),"")` |
| Bills | `B4` | `="Monthly bills: "&'Start Here'!$D$8&TEXT(SUM(C8:C37),"#,##0.00")&" · "&COUNT(C8:C37)&" bills"` |
| Bills | `G4` | `=COUNTIF(G8:R37,"✓")&" ticked off this year ✓"` |
| Bills | `S8` | `=IF(OR(B8="",N(D8)=0),"",IF(AND(NOT(AND(YEAR(Lists!$B$3)=Lists!$B$4,INDEX($G8:$R8,MONTH(Lists!$B$3))="✓")),DATE(YEAR(Lists!$B$3),MONTH(Lists!$B$3),MIN(D8,DAY(EOMONTH(Lists!$B$3,0))))>=Lists!$B$3),DATE(YEAR(Lists!$B$3),MONTH(Lists!$B$3),MIN(D8,DAY(EOMONTH(Lists!$B$3,0)))),DATE(YEAR(EDATE(Lists!$B$3,1)),MONTH(EDATE(Lists!$B$3,1)),MIN(D8,DAY(EOMONTH(Lists!$B$3,1))))))` |
| Bills | `T8` | `=IF(OR(B8="",N(D8)=0),"",MIN(D8,DAY(EOMONTH(DATE(Lists!$B$4,'Bill Calendar'!$J$3,1),0))))` |
| Bill Calendar | `E3` | `="Bills this month: "&'Start Here'!$D$8&TEXT(SUM(Bills!$C$8:$C$37),"#,##0")&" · Paydays: "&COUNTIFS(Paychecks!$C$8:$C$60,">="&DATE(Lists!$B$4,$J$3,1),Paychecks!$C$8:$C$60,"<="&EOMONTH(DATE(Lists!$B$4,$J$3,1),0))` |
| Bill Calendar | `J3` | `=IFERROR(MATCH(C3,Lists!$F$2:$F$13,0),1)` |
| Bill Calendar | `J4` | `=Lists!$B$3` |
| Bill Calendar | `J5` | `=DATE(Lists!$B$4,$J$3,1)-WEEKDAY(DATE(Lists!$B$4,$J$3,1),1)+1` |
| Bill Calendar | `B6` | `=IF(MONTH($K$6)=$J$3,DAY($K$6)&IF(COUNTIF(Paychecks!$C$8:$C$60,$K$6)>0,"   💰 payday",""),"")` |
| Bill Calendar | `C6` | `=IF(MONTH($L$6)=$J$3,DAY($L$6)&IF(COUNTIF(Paychecks!$C$8:$C$60,$L$6)>0,"   💰 payday",""),"")` |
| Bill Calendar | `E6` | `=IF(MONTH($N$6)=$J$3,DAY($N$6)&IF(COUNTIF(Paychecks!$C$8:$C$60,$N$6)>0,"   💰 payday",""),"")` |
| Bill Calendar | `K6` | `=$J$5+0` |
| Bill Calendar | `B7` | `=IF(OR(NOT(MONTH($K$6)=$J$3),COUNTIF(Bills!$T$8:$T$37,DAY($K$6))=0),"",INDEX(Bills!$B$8:$B$37,MATCH(DAY($K$6),Bills!$T$8:$T$37,0))&IF(COUNTIF(Bills!$T$8:$T$37,DAY($K$6))>1," +"&(COUNTIF(Bills!$T$8:$T$37,DAY($K$6))-1),""))` |
| Bill Calendar | `C7` | `=IF(OR(NOT(MONTH($L$6)=$J$3),COUNTIF(Bills!$T$8:$T$37,DAY($L$6))=0),"",INDEX(Bills!$B$8:$B$37,MATCH(DAY($L$6),Bills!$T$8:$T$37,0))&IF(COUNTIF(Bills!$T$8:$T$37,DAY($L$6))>1," +"&(COUNTIF(Bills!$T$8:$T$37,DAY($L$6))-1),""))` |
| Bill Calendar | `E7` | `=IF(OR(NOT(MONTH($N$6)=$J$3),COUNTIF(Bills!$T$8:$T$37,DAY($N$6))=0),"",INDEX(Bills!$B$8:$B$37,MATCH(DAY($N$6),Bills!$T$8:$T$37,0))&IF(COUNTIF(Bills!$T$8:$T$37,DAY($N$6))>1," +"&(COUNTIF(Bills!$T$8:$T$37,DAY($N$6))-1),""))` |
| Bill Calendar | `B8` | `=IF(OR(NOT(MONTH($K$6)=$J$3),COUNTIF(Bills!$T$8:$T$37,DAY($K$6))=0),"",'Start Here'!$D$8&TEXT(SUMIF(Bills!$T$8:$T$37,DAY($K$6),Bills!$C$8:$C$37),"#,##0"))` |
| Bill Calendar | `C8` | `=IF(OR(NOT(MONTH($L$6)=$J$3),COUNTIF(Bills!$T$8:$T$37,DAY($L$6))=0),"",'Start Here'!$D$8&TEXT(SUMIF(Bills!$T$8:$T$37,DAY($L$6),Bills!$C$8:$C$37),"#,##0"))` |
| Bill Calendar | `E8` | `=IF(OR(NOT(MONTH($N$6)=$J$3),COUNTIF(Bills!$T$8:$T$37,DAY($N$6))=0),"",'Start Here'!$D$8&TEXT(SUMIF(Bills!$T$8:$T$37,DAY($N$6),Bills!$C$8:$C$37),"#,##0"))` |
| Spending | `B4` | `="This paycheck: "&Today!$C$19&" spends · "&'Start Here'!$D$8&TEXT(SUMIFS(C8:C407,B8:B407,">="&Today!$H$2,B8:B407,"<="&Today!$H$3),"#,##0.00")&" spent so far"` |
| Spending | `F8` | `=IF(B8="","",IF(COUNTIF(Paychecks!$C$8:$C$60,"<="&B8)=0,"before #1",COUNTIF(Paychecks!$C$8:$C$60,"<="&B8)))` |
| Savings Jars | `B4` | `="Paychecks received so far: "&COUNTIF(Paychecks!$C$8:$C$60,"<="&Lists!$B$3)&" · Jars get "&'Start Here'!$D$8&TEXT(E21,"#,##0")&" from every paycheck"` |
| Savings Jars | `F8` | `=IF(B8="","",N(D8)+N(E8)*COUNTIF(Paychecks!$C$8:$C$60,"<="&Lists!$B$3))` |
| Savings Jars | `G8` | `=IF(OR(B8="",N(C8)=0),"",MIN(1,F8/C8))` |
| Savings Jars | `H8` | `=IF(G8="","",REPT("●",ROUND(G8*10,0))&REPT("○",10-ROUND(G8*10,0)))` |
| Savings Jars | `I8` | `=IF(OR(B8="",N(C8)=0),"",IF(F8>=C8,"Done 🎉",IF(N(E8)=0,"add per paycheck",ROUNDUP((C8-F8)/E8,0))))` |
| Savings Jars | `J8` | `=IF(NOT(ISNUMBER(I8)),"",IFERROR(INDEX(Paychecks!$C$8:$C$60,COUNTIF(Paychecks!$C$8:$C$60,"<="&Lists!$B$3)+I8),"next year"))` |
| Savings Jars | `E21` | `=SUM(E8:E19)` |
| Savings Jars | `F21` | `=SUM(F8:F19)` |
| Year | `C7` | `=SUMIFS(Paychecks!$E$8:$E$60,Paychecks!$C$8:$C$60,">="&DATE(Lists!$B$4,1,1),Paychecks!$C$8:$C$60,"<="&EOMONTH(DATE(Lists!$B$4,1,1),0))` |
| Year | `D7` | `=SUM(Bills!$C$8:$C$37)` |
| Year | `E7` | `=SUMIFS(Paychecks!$G$8:$G$60,Paychecks!$C$8:$C$60,">="&DATE(Lists!$B$4,1,1),Paychecks!$C$8:$C$60,"<="&EOMONTH(DATE(Lists!$B$4,1,1),0))` |
| Year | `F7` | `=IF(DATE(Lists!$B$4,1,1)>Lists!$B$3,"",SUMIFS(Spending!$C$8:$C$407,Spending!$B$8:$B$407,">="&DATE(Lists!$B$4,1,1),Spending!$B$8:$B$407,"<="&EOMONTH(DATE(Lists!$B$4,1,1),0)))` |
| Year | `G7` | `=IF(DATE(Lists!$B$4,1,1)>Lists!$B$3,"",C7-D7-E7-N(F7))` |
| Year | `H7` | `=IF(EOMONTH(DATE(Lists!$B$4,1,1),0)>=Lists!$B$3,IF(DATE(Lists!$B$4,1,1)>Lists!$B$3,"Coming up","In progress"),IF(G7>=0,"🌱 In the green","💗 Over"))` |
| Year | `C19` | `=SUM(C7:C18)` |
| Year | `D19` | `=SUM(D7:D18)` |
| Year | `E19` | `=SUM(E7:E18)` |
| Year | `F19` | `=SUM(F7:F18)` |
| Year | `G19` | `=SUM(G7:G18)` |