# Harsh Jha: portfolio

My personal site. It shows five projects as small scenes you can play with, where I have worked, how I ship, and the tools I use.

The site has two sides. Move over the headline, or press the half circle in the header, to see the other one.

**Live:** https://harsh-jha-theta.vercel.app

![The first screen of the site, with a crimson circle showing the hidden side of the headline](docs/screenshot.png)

## Stack

- Next.js 16 (App Router) and React 19
- TypeScript
- Tailwind CSS 4
- Motion for some of the animation

## Run it

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm run build` | Makes the production build |
| `npm run start` | Serves the production build |
| `npm run lint` | Runs ESLint |
| `npm test` | Tests the money rules with Node's own test runner. Needs Node.js 22.18 or newer |
| `node scripts/check-contrast.mjs` | Checks the text contrast of both sides |

## Where things are

- `lib/profile.ts`, `lib/projects.ts`, `lib/experience.ts`: all the text
- `lib/ledger.ts`, `lib/money.ts`: the rules of the transfer simulation
- `tests/`: the tests of those rules
- `app/components/work/`: the project section
- `lib/motion.ts`: every duration and curve

## How the transfer simulation stays correct

The Nivora Ledger scene runs only in your browser. It is a simulation, not the real API. Each press is decided at once by plain functions in `lib/ledger.ts`, and the animation only shows the result, so fast presses can't lose or repeat a transfer. All money is counted in whole paise, never in decimals. Every transfer adds one debit and one credit of the same amount, and the balances are worked out from the starting amounts and those entries. Each new transfer gets its own key. "Send same again", or a second press while a transfer runs, sends the last key again. The key is already known, so nothing is written.
