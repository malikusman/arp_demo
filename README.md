# Autonomous Resolution Planner (ARP)

React + TypeScript + Vite implementation of the ARP mission-control incident response UI.

## Local Development

```bash
npm install
npm run dev
```

## Docker Compose (One Command)

Create `.env` first (or copy from `.env.example`):

```bash
cp .env.example .env
```

### Development profile (hot reload)

```bash
docker compose --profile dev up --build arp-dev
```

App URL: [http://localhost:5173](http://localhost:5173)

Equivalent npm scripts:

```bash
npm run docker:dev:up
npm run docker:dev:down
```

### Production profile (optimized build + Nginx)

```bash
docker compose --profile prod up --build arp-prod
```

App URL: [http://localhost:8080](http://localhost:8080)

Equivalent npm scripts:

```bash
npm run docker:prod:up
npm run docker:prod:down
```

## Environment Variables

Defined in `.env.example`:

- `VITE_ARP_MODE` (`mock` or `live`)
- `VITE_ARP_API_URL` (required for live mode backend integration)
- `VITE_APP_VERSION` (display/version metadata)

## Useful Commands

```bash
npm run typecheck
npm run lint
npm run build
npm run docker:logs
```
