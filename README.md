# Autonomous Resolution Planner (ARP)

Production-style incident response dashboard built with React, TypeScript, Vite, Zustand, and Framer Motion.

## Prerequisites

- Node.js 20+ (recommended: latest LTS)
- npm 10+
- Docker Desktop (for Compose workflow)

## 1-Minute Setup (Local)

```bash
git clone <your-repo-url>
cd arp
cp .env.example .env
npm install
npm run dev
```

Open: [http://localhost:5180](http://localhost:5180)

## 1-Minute Setup (Docker Compose)

```bash
git clone <your-repo-url>
cd arp
cp .env.example .env
docker compose up --build
```

Open: [http://localhost:5180](http://localhost:5180)

Stop:

```bash
docker compose down
```

## Environment Variables

Defined in `.env.example`:

- `VITE_ARP_MODE` - `mock` or `live`
- `VITE_ARP_API_URL` - backend URL for live mode
- `VITE_APP_VERSION` - app version label

## Run Modes

### Development (default)

Starts Vite with hot reload:

```bash
docker compose up --build
```

### Production (Nginx static serving)

```bash
docker compose --profile prod up --build arp-prod
```

Open: [http://localhost:8080](http://localhost:8080)

## NPM Scripts

```bash
npm run dev
npm run build
npm run typecheck
npm run lint
npm run preview
npm run docker:dev:up
npm run docker:dev:down
npm run docker:prod:up
npm run docker:prod:down
npm run docker:logs
```

## Theme

- Default: `light`
- Toggle between light/dark from the header button

## Troubleshooting

- `docker compose up` says no services selected:
  - Ensure you are on latest code where `arp-dev` is default (no `dev` profile required).
- Port conflict on `5180`:
  - Stop existing process using that port, or change port mappings in `docker-compose.yml`.
- App not using env changes:
  - Restart dev server or re-run Compose after editing `.env`.

## Validation

Run before opening a PR:

```bash
npm run typecheck
npm run lint
npm run build
```
