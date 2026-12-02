# Milestone

Web app for Advance Iowa's engagement tracker. Talks to the Milestone API (`Engagement-Tracker-master`).

```bash
npm install
cp .env.example .env.local   # set NEXT_PUBLIC_API_URL to the API
npm run dev                  # http://localhost:3000
```

`NEXT_PUBLIC_*` variables are read at startup — restart `npm run dev` after changing them.
The API must be running (see its README: `docker compose up -d`, then `npm run start:dev`).

Testing from a phone: use your computer's LAN IP in `NEXT_PUBLIC_API_URL` and add that IP to `allowedDevOrigins` in `next.config.ts`.
