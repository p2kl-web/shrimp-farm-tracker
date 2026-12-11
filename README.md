# Weekly Shrimp Farming System

A web app for shrimp farms. Pond keepers record weekly sampling and daily feed on their phones. The farm
office sees every pond at once, gets shrimp size, ADG, FCR and feed rate calculated automatically,
sends feed amounts back to each pond, and gets a LINE alert when a pond stops growing.

| | |
|---|---|
| **Role** | Developer (school team project) |
| **Period** | 2024 – 2025 |
| **Users** | Pond keepers (daily records) and the farm office (monitoring, feed planning) |
| **Stack** | Node.js · Express · MySQL (mysql2) · express-session · bcryptjs · HTML/CSS/JavaScript · SheetJS · LINE Messaging API |
| **Awards** | 🥈 Silver Medal, AEII 2024 (Hong Kong) · 🥈 Silver Medal, Thailand New Gen Inventors Award 2025 (NRCT) · 🥈 Silver Medal, PCSHS Science Symposium 2025 · 🥉 Bronze Medal, IID 2024 (Bali) |

---

## Presentation

- [Project slides (Thai, PDF)](readme/สไลด์.pdf)

---

## Features

### Pond keeper (`/`)
- Log in and record **weekly sampling** (sample count, sample weight, pH) and **daily feed**.
- See a table of age (days), size (shrimp/kg), cumulative feed and pH for the pond, plus the feed amount the office sent.

### Farm office (`/admin/`)
- Map of every pond on every farm (one farm at a time or all at once).
- Add farms and ponds, **stock a pond** (hatchery, number released, species, feed), clear a pond, delete a pond.
- Filter ponds by size range, growth trend, hatchery, feed and species.
- **Pond detail page:** a calculated table (ADG, FCR, %feed, survival rate and more), search,
  **download as Excel (.xlsx)**, print, send feed amounts to the keeper, and assign/move/remove keepers.
- Manage master data: farms, hatcheries, species, feeds, keepers and admins (add, rename, change password).
- **LINE alert** when a weekly record shows the shrimp have stopped growing. It is sent once and resets when they grow again.

### How the numbers work
- **Size** = sample count ÷ sample weight (shrimp per kg). A *smaller* number means *bigger* shrimp,
  so "growing normally" means the size went **down** since last week.
- **Age** is counted from the stocking date.
- **%feed** is looked up from the average shrimp weight (g/shrimp) in the `perfeed` table.
  Cells that can't be calculated show `-`.

---

## Architecture

```mermaid
flowchart LR
    K[Pond keeper phone] --> E[Express server<br/>static pages + 21 REST endpoints]
    O[Office browser] --> E
    E -- session auth --> E
    E --> M[(MySQL<br/>10 tables)]
    E -- growth stalled --> L[LINE Messaging API] --> G[Farm LINE group]
```

- `server/routes.js` holds the REST API and session checks (keeper vs. office), and `server/kung.js` holds
  the farm logic and calculations. Pages call the API through `public/database/api.js`.
- **Passwords are checked on the server** and stored as bcrypt hashes.

### Data model

| Table | Purpose |
|---|---|
| `farm`, `sump` | farms and their ponds (area, stocking date, hatchery, count released, species, feed, feed amount sent, alert flag) |
| `weeklytable` | weekly sampling records per pond |
| `fooday` | daily feed records per pond |
| `perfeed` | feed-rate table by shrimp weight |
| `farmp`, `spc`, `food` | hatcheries, species, feeds |
| `user`, `admin` | pond keepers (each linked to one pond) and office accounts |

---

## Engineering highlights

### 1. Firestore → MySQL migration
The first version wrote straight to **Firebase Firestore from the browser**, and passwords were checked
on the client. I moved all data behind an **Express REST API with MySQL** and server-side sessions, and
wrote `scripts/migrate-from-firestore.js` to move the existing farm data across:
- `--dry-run` mode only counts documents and prints one sample per collection (passwords and images hidden).
- It uses `INSERT IGNORE`, so it can be run again without creating duplicates.
- It migrated 26 ponds, 4 keepers, 5 farms, the weekly and daily records and the 192-row feed table.
  Existing users kept their passwords, which are now stored as bcrypt.

### 2. Growth alerts that fire once
After every weekly record, `checkTrend()` rebuilds the pond's weekly table and checks the size trend.
If the shrimp stayed the same size or got smaller, it sends one LINE message naming the farm, the pond and
the size change, and marks the pond as alerted. The flag resets when the shrimp grow again, so the office
gets one clear alert per problem instead of a message every week.

### 3. Replacing LINE Notify
LINE Notify was shut down, so alerts now go through the **LINE Messaging API** (channel access token plus a
user or group ID). Alerts are optional: without the token, the app works normally.

---

## Run locally

```bash
cp .env.example .env          # DB_*, SESSION_SECRET (and LINE_* for alerts)
npm install
mysql -u root < db/schema.sql
mysql -u root < db/seed.sql   # sample data (office login: admin / demo1234, change it after installing)
npm start                     # http://localhost:3000   (office: /admin/)
```

Migrating from an old Firestore project instead:
```bash
npm install --no-save firebase
npm run migrate -- --dry-run   # read-only check
npm run migrate
```

### Project structure
```
app.js                  Express server (static files + /api)
server/db.js            MySQL pool (reads .env)
server/kung.js          farm logic: ponds, weekly records, feed, calculations, growth trend
server/routes.js        REST API + sessions (keeper / office)
server/notify.js        LINE Messaging API
db/schema.sql, seed.sql tables and sample data
scripts/                Firestore → MySQL migration
public/                 pond keeper pages
public/admin/           office pages (pond map, pond detail, master data)
readme/                 project slides
```

---

## Known limitations
- Profile pictures are stored as data URLs in the database, so keep them under about 3 MB.
- Replace the `perfeed` table with the farm's own feed chart before real use.

## What I learned
- Domain rules matter more than code. In shrimp farming, size is counted in shrimp per kg, so the number
  goes *down* as shrimp grow. Getting that backwards would make every growth alert wrong.
- Moving logic from the browser to a server made the app both safer (passwords, permissions) and simpler
  (one place for the calculations).
- A migration you can dry-run and safely re-run is much less stressful to use on real data.
