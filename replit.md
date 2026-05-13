# FlyWise AI

An AI-powered flight discovery and comparison mobile app for Android/iOS with real-time deal alerts.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied via /api)
- `pnpm --filter @workspace/flywise run dev` — run the Expo app (port 24110)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` — Clerk auth keys (auto-set by Replit Auth)
- Required env: `AI_INTEGRATIONS_OPENAI_BASE_URL`, `AI_INTEGRATIONS_OPENAI_API_KEY` — OpenAI via Replit AI integrations

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo (React Native), Expo Router, `@clerk/expo`
- API: Express 5, `@clerk/express`
- DB: PostgreSQL + Drizzle ORM
- AI: OpenAI via Replit AI Integrations (`@workspace/integrations-openai-ai-server`)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec → hooks in `lib/api-client-react`)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/flywise/` — Expo mobile app
  - `app/_layout.tsx` — root layout, Clerk + QueryClient + AuthProvider
  - `app/(auth)/sign-in.tsx` — Google OAuth sign-in screen
  - `app/(tabs)/` — main tab screens: Search, Deals, Alerts, Airlines, Profile
  - `app/airline/[code].tsx` — airline AI detail screen
  - `components/` — FlightCard, DealCard, AirlineScoreCard, AlertCard, AiInsightCard, ScoreBar
  - `contexts/AuthContext.tsx` — Clerk auth wrapper
  - `constants/colors.ts` — dark theme palette
- `artifacts/api-server/` — Express backend
  - `src/routes/` — auth, flights, deals, alerts, airlines, ai
  - `src/services/aiService.ts` — OpenAI flight analysis & airline intelligence
  - `src/services/flightService.ts` — mock flight data (replace with Amadeus/Kiwi)
  - `src/middlewares/clerkProxyMiddleware.ts` — Clerk proxy for custom domains
- `lib/db/src/schema/` — Drizzle DB schema (users, flight_searches, flight_alerts, airline_scores, deals_cache, ai_analysis_cache)
- `lib/api-spec/openapi.yaml` — OpenAPI 3.0 spec (source of truth for API contract)
- `lib/api-client-react/src/generated/` — generated React Query hooks + Zod schemas

## Architecture decisions

- **Contract-first API**: OpenAPI spec → Orval codegen → typed React Query hooks in `lib/api-client-react`. All backend routes validated with Zod schemas.
- **Mock flight data**: `flightService.ts` generates realistic mock flights. In production, swap with Amadeus/Kiwi API calls (same return type contract).
- **AI scores cached per-route**: `ai_analysis_cache` table stores OpenAI flight analysis results with TTL to avoid repeated API calls for the same search.
- **Clerk proxy**: All Clerk Frontend API calls route through `/api/__clerk` so the app works on `.replit.app` domains without CNAME DNS setup.
- **Dark-first UI**: App uses dark theme by default (`constants/colors.ts` has both `light` and `dark` keys). `useColors()` hook auto-switches based on device preference.

## Product

- **Search tab**: Search flights by origin/destination/date with cabin class and passenger count. Results show real-time AI scoring.
- **Deals tab**: Curated deals feed with cheapest, trending, and error fare categories. Filter by type.
- **Alerts tab**: Create price alerts with origin, destination, and target price. Get notified when prices drop below your threshold.
- **Airlines tab**: AI-powered airline rankings with comfort, safety, value, and reliability scores. Tap any airline for a full AI intelligence report.
- **Profile tab**: User account, preferences, and sign-out.

## User preferences

- Dark theme preferred throughout
- No emojis in the UI
- Prefer icon buttons over text buttons

## Gotchas

- The Expo dev script must include `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=$CLERK_PUBLISHABLE_KEY` — already set in `flywise/package.json`.
- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml` before editing frontend code.
- API routes are mounted at `/api/*` — the proxy strips nothing, services must handle the full path.
- `publishableKeyFromHost` in `app.ts` resolves the correct Clerk key for the current domain.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See `.local/skills/clerk-auth` for Clerk configuration and customization
