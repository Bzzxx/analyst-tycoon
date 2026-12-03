# Analyst Tycoon

Interview trainer for product analysts in iGaming, inspired by RollerCoaster Tycoon. Every ride is one interview topic: you watch a simulation or solve a task, make a decision and get feedback, as in a real product analytics interview.

It is meant for people preparing for a product analyst interview in iGaming (casino, sportsbook, social casino), and for anyone who wants to practise product thinking on iGaming metrics. The interface is in Ukrainian and English. All data in the simulations is made up.

Live: https://bzzxx.github.io/analyst-tycoon/

![Ride 1: conversion funnel with carts](img/screen-funnel.png)

## Rides

1. **Conversion funnel from reg to FTD.** Each cart is a player. At every station (registration, KYC, deposit attempt, FTD) it either rides on or falls off the track. Find the cause of the drop from where the carts fall.
2. **Retention cohorts.** A row is a cohort (registration week), a column is the player's week of life. The key question: did rows drop (new cohorts) or a diagonal (one calendar date for everyone)?
3. **GGR = players × bets per player × hold.** GGR dropped. Break it into three factors and find which one fell. In the low-hold scenario the drop is volatility (a jackpot), not a product problem.
4. **A/B test: peeking and SRM.** Players join groups A and B every day. Watch how often the p-value dips below 0.05 even with no effect, and why you decide on the planned day by a rule fixed before the start.
5. **Small sample.** Before launching a test, work out what you can detect at all with the traffic you have.
6. **A case from the manager.** The manager brings a metric drop (five cases: reg to FTD conversion, conversion with no releases, D7 retention, a social casino soft launch, casino GGR). The right step unlocks new data. Flow: clarify, data, segments, when, funnel, hypothesis, money, What / So What / Now What. Interview mode: answer out loud on a timer, then check yourself against a checklist.
7. **Formula booth.** Retention, Conversion, ARPU, ARPPU, LTV, GGR, NGR, hold. Keep answering to build a streak.
8. **Find the bug in SQL.** PostgreSQL. Every query looks like it works, but counts the wrong thing.

![Ride 6: case finished, stack of chips](img/screen-case.png)

## What it shows

Product thinking for an analyst role: going from a metric drop to a cause and a decision, instead of reciting definitions. It covers the core iGaming metrics (FTD, KYC, retention, GGR, NGR, hold, ARPU, ARPPU, LTV), experiment pitfalls (peeking, SRM, small samples) and SQL mistakes that give plausible but wrong numbers.

## Run locally

No build step and no dependencies: open `index.html` in a browser (it also works from `file://`).

## Tests

Tests need Node 20+, Google Chrome (Playwright uses `channel: 'chrome'`) and Python 3 available as `python` for the local server.

```
npm ci
npm run serve        # serves the folder at http://127.0.0.1:8765/
npm test             # in a second terminal; set LANGS=uk,en to test both languages
npm run test:cases
npm run test:sql
npm run test:hold    # no server needed
```

## Tech

One `index.html`, vanilla JavaScript, SVG graphics, no runtime dependencies. Font: Nunito (SIL Open Font License, see `fonts/OFL.txt`).

## Author

Anastasiia Bzhelenko, [LinkedIn](https://www.linkedin.com/in/anastasiia-bzhelenko/)

## Українською

Analyst Tycoon: тренажер до співбесіди продуктового аналітика в iGaming, натхненний RollerCoaster Tycoon. Вісім атракціонів: воронка до FTD, когорти retention, декомпозиція GGR, A/B-тест і SRM, мала вибірка, кейси від менеджера, каса формул і баги в SQL. На кожному атракціоні ти дивишся симуляцію або розв'язуєш задачу, ухвалюєш рішення й отримуєш розбір, як на співбесіді. Інтерфейс українською та англійською, дані в симуляціях вигадані.
